import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { RbacService } from "../auth/rbac.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateGroupDto } from "./dtos/create-group.dto";
import { GroupResponseDto } from "./dtos/group.response.dto";
import { SetGroupPermissionsDto } from "./dtos/set-group-permissions.dto";
import { UpdateGroupDto } from "./dtos/update-group.dto";

type GroupWithPermissions = {
  id: number;
  name: string;
  description: string | null;
  is_system: boolean;
  created_at: Date;
  updated_at: Date;
  groups_permissions: { permission_key: string }[];
};

@Injectable()
export class GroupsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rbacService: RbacService,
  ) {}

  async create(data: CreateGroupDto): Promise<GroupResponseDto> {
    await this.assertNameAvailable(data.name);

    const group = await this.prisma.groups.create({
      data: { name: data.name, description: data.description ?? null },
      include: { groups_permissions: true },
    });

    return this.toResponse(group);
  }

  async findAll(): Promise<GroupResponseDto[]> {
    const groups = await this.prisma.groups.findMany({
      orderBy: { id: "asc" },
      include: { groups_permissions: true },
    });
    return groups.map((group) => this.toResponse(group));
  }

  async findOne(id: number): Promise<GroupResponseDto> {
    const group = await this.getGroupOrThrow(id);
    return this.toResponse(group);
  }

  async update(id: number, data: UpdateGroupDto): Promise<GroupResponseDto> {
    const group = await this.getGroupOrThrow(id);

    if (group.is_system && data.name !== undefined && data.name !== group.name) {
      throw new ForbiddenException("O grupo do sistema não pode ser renomeado");
    }
    if (data.name !== undefined && data.name !== group.name) {
      await this.assertNameAvailable(data.name);
    }

    const updated = await this.prisma.groups.update({
      where: { id },
      data: { name: data.name, description: data.description },
      include: { groups_permissions: true },
    });

    return this.toResponse(updated);
  }

  async setPermissions(id: number, data: SetGroupPermissionsDto): Promise<GroupResponseDto> {
    const group = await this.getGroupOrThrow(id);

    if (group.is_system) {
      throw new ForbiddenException("As permissões do grupo do sistema não podem ser alteradas");
    }

    const keys = Array.from(new Set(data.permissionKeys));

    await this.prisma.$transaction([
      this.prisma.groups_permissions.deleteMany({ where: { group_id: id } }),
      this.prisma.groups_permissions.createMany({
        data: keys.map((permission_key) => ({ group_id: id, permission_key })),
        skipDuplicates: true,
      }),
    ]);

    // Every member's effective permissions just changed.
    await this.rbacService.invalidateGroup(id);

    const refreshed = await this.getGroupOrThrow(id);
    return this.toResponse(refreshed);
  }

  async remove(id: number): Promise<GroupResponseDto> {
    const group = await this.getGroupOrThrow(id);

    if (group.is_system) {
      throw new ForbiddenException("O grupo do sistema não pode ser removido");
    }

    // Invalidate members before deletion (their group_id becomes NULL via FK ON DELETE SET NULL).
    await this.rbacService.invalidateGroup(id);
    await this.prisma.groups.delete({ where: { id } });

    return this.toResponse(group);
  }

  private async getGroupOrThrow(id: number): Promise<GroupWithPermissions> {
    const group = await this.prisma.groups.findUnique({
      where: { id },
      include: { groups_permissions: true },
    });
    if (!group) {
      throw new NotFoundException(`Grupo ${id} não encontrado`);
    }
    return group;
  }

  private async assertNameAvailable(name: string): Promise<void> {
    const existing = await this.prisma.groups.findUnique({ where: { name } });
    if (existing) {
      throw new ConflictException("Já existe um grupo com esse nome");
    }
  }

  private toResponse(group: GroupWithPermissions): GroupResponseDto {
    return {
      id: group.id,
      name: group.name,
      description: group.description,
      isSystem: group.is_system,
      permissions: group.groups_permissions.map((p) => p.permission_key),
      createdAt: group.created_at.toISOString(),
      updatedAt: group.updated_at.toISOString(),
    };
  }
}
