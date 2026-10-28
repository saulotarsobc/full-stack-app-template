import { RbacService } from "@/auth/rbac.service";
import { PrismaService } from "@/prisma/prisma.service";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import { CreateUserDto } from "./dtos/create-user.dto";
import { UpdateUserDto } from "./dtos/update-user.dto";
import { UserCreateResponseDto } from "./dtos/user-create.response.dto";
import { UserFindResponseDto } from "./dtos/user-find.response.dto";
import { UserListResponseDto } from "./dtos/user-list.response.dto";
import { UserRemoveResponseDto } from "./dtos/user-remove.response.dto";
import { UserUpdateResponseDto } from "./dtos/user-update.response.dto";

type UserRow = {
  id: number;
  name: string;
  email: string;
  group_id: number;
  created_at: Date;
  updated_at: Date;
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly rbacService: RbacService,
  ) {}

  async create(data: CreateUserDto): Promise<UserCreateResponseDto> {
    this.assertNotRootEmail(data.email);
    await this.assertEmailAvailable(data.email);
    await this.assertGroupExists(data.group_id);

    const password = await argon2.hash(data.password);
    const user = await this.prisma.users.create({
      data: {
        name: data.name,
        email: data.email,
        password,
        group_id: data.group_id,
      },
    });

    return this.toResponse(user);
  }

  async findAll(): Promise<UserListResponseDto[]> {
    const users = await this.prisma.users.findMany({ orderBy: { id: "asc" } });
    return users.map((user) => this.toResponse(user));
  }

  async findOne(id: number): Promise<UserFindResponseDto> {
    const user = await this.getUserOrThrow(id);
    return this.toResponse(user);
  }

  async update(id: number, data: UpdateUserDto): Promise<UserUpdateResponseDto> {
    const user = await this.getUserOrThrow(id);

    // The seeded root user must never be locked out via this endpoint.
    if (this.isRootEmail(user.email)) {
      throw new ForbiddenException("O usuário root não pode ser alterado");
    }
    if (data.email !== undefined) {
      this.assertNotRootEmail(data.email);
      if (data.email !== user.email) {
        await this.assertEmailAvailable(data.email);
      }
    }
    if (data.group_id !== undefined) {
      await this.assertGroupExists(data.group_id);
    }

    const updated = await this.prisma.users.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
        password: data.password ? await argon2.hash(data.password) : undefined,
        group_id: data.group_id,
      },
    });

    // Group/permission surface may have changed: drop the cached permission set.
    await this.rbacService.invalidateUser(id);

    return this.toResponse(updated);
  }

  async remove(id: number): Promise<UserRemoveResponseDto> {
    const user = await this.getUserOrThrow(id);

    if (this.isRootEmail(user.email)) {
      throw new ForbiddenException("O usuário root não pode ser removido");
    }

    const deleted = await this.prisma.users.delete({ where: { id } });

    await this.rbacService.invalidateUser(id);
    await this.rbacService.revokeAllSessions(id);

    return this.toResponse(deleted);
  }

  private async getUserOrThrow(id: number): Promise<UserRow> {
    const user = await this.prisma.users.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`Usuário ${id} não encontrado`);
    }
    return user;
  }

  private async assertEmailAvailable(email: string): Promise<void> {
    const existing = await this.prisma.users.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException("E-mail já cadastrado");
    }
  }

  private async assertGroupExists(group_id?: number | null): Promise<void> {
    if (group_id === undefined || group_id === null) {
      return;
    }
    const group = await this.prisma.groups.findUnique({ where: { id: group_id } });
    if (!group) {
      throw new BadRequestException(`Grupo ${group_id} não encontrado`);
    }
  }

  private assertNotRootEmail(email: string): void {
    if (this.isRootEmail(email)) {
      throw new ConflictException("Não é permitido criar um usuário com o e-mail root");
    }
  }

  private isRootEmail(email: string): boolean {
    const rootEmail = this.configService.getOrThrow<string>("ROOT_EMAIL");
    return email.trim().toLowerCase() === rootEmail.trim().toLowerCase();
  }

  private toResponse(user: UserRow): UserFindResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      group_id: user.group_id,
      createdAt: user.created_at.toISOString(),
      updatedAt: user.updated_at.toISOString(),
    };
  }
}
