import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import { RbacService } from "../auth/rbac.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateUserDto } from "./dtos/create-user.dto";
import { UpdateUserDto } from "./dtos/update-user.dto";
import { UserResponseDto } from "./dtos/user.response.dto";

type UserRow = {
  id: number;
  name: string;
  email: string;
  group_id: number | null;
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

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    this.assertNotRootEmail(dto.email);
    await this.assertEmailAvailable(dto.email);
    await this.assertGroupExists(dto.groupId);

    const password = await argon2.hash(dto.password);
    const user = await this.prisma.users.create({
      data: {
        name: dto.name,
        email: dto.email,
        password,
        group_id: dto.groupId ?? null,
      },
    });

    return this.toResponse(user);
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.prisma.users.findMany({ orderBy: { id: "asc" } });
    return users.map((user) => this.toResponse(user));
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = await this.getUserOrThrow(id);
    return this.toResponse(user);
  }

  async update(id: number, dto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.getUserOrThrow(id);

    // The seeded root user must never be locked out via this endpoint.
    if (this.isRootEmail(user.email)) {
      throw new ForbiddenException("O usuário root não pode ser alterado");
    }
    if (dto.email !== undefined) {
      this.assertNotRootEmail(dto.email);
      if (dto.email !== user.email) {
        await this.assertEmailAvailable(dto.email);
      }
    }
    if (dto.groupId !== undefined && dto.groupId !== null) {
      await this.assertGroupExists(dto.groupId);
    }

    const updated = await this.prisma.users.update({
      where: { id },
      data: {
        name: dto.name,
        email: dto.email,
        password: dto.password ? await argon2.hash(dto.password) : undefined,
        group_id: dto.groupId === undefined ? undefined : dto.groupId,
      },
    });

    // Group/permission surface may have changed: drop the cached permission set.
    await this.rbacService.invalidateUser(id);

    return this.toResponse(updated);
  }

  async remove(id: number): Promise<UserResponseDto> {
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

  private async assertGroupExists(groupId?: number | null): Promise<void> {
    if (groupId === undefined || groupId === null) {
      return;
    }
    const group = await this.prisma.groups.findUnique({ where: { id: groupId } });
    if (!group) {
      throw new BadRequestException(`Grupo ${groupId} não encontrado`);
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

  private toResponse(user: UserRow): UserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      groupId: user.group_id,
      createdAt: user.created_at.toISOString(),
      updatedAt: user.updated_at.toISOString(),
    };
  }
}
