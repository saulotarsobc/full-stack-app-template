export interface AppStatusResponseDto {
  /** Status da aplicação */
  status: string;
}

export interface AuthLoginDto {
  /** E-mail do usuário */
  email: string;
  /** Senha do usuário */
  password: string;
}

export interface AuthTokensResponseDto {
  /** Access token JWT (curta duração) */
  accessToken: string;
  /** Refresh token JWT (longa duração) */
  refreshToken: string;
  /** Validade do access token em segundos */
  expiresIn: number;
}

export interface AuthRefreshDto {
  /** Refresh token emitido no login */
  refreshToken: string;
}

export interface AuthLogoutResponseDto {
  success: boolean;
}

export interface AuthMeGroupDto {
  id: number;
  name: string;
}

export type AuthMeResponseDtoPermissionsItem = 'users.get' | 'users.post' | 'users.update' | 'users.delete' | 'groups.get' | 'groups.post' | 'groups.update' | 'groups.delete';
export interface AuthMeResponseDto {
  id: number;
  name: string;
  email: string;
  /**
     * Grupo ao qual o usuário pertence
     * @nullable
     */
  group: AuthMeGroupDto | null;
  /** Chaves de permissão efetivas do usuário */
  permissions: AuthMeResponseDtoPermissionsItem[];
}

export interface CreateUserDto {
  /** Nome do usuário */
  name: string;
  /** E-mail do usuário */
  email: string;
  /**
     * Senha do usuário
     * @minLength 6
     */
  password: string;
  /** Id do grupo do usuário */
  group_id: number;
}

export interface UserResponseDto {
  id: number;
  name: string;
  email: string;
  group_id: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserDto {
  /** Nome do usuário */
  name?: string;
  /** E-mail do usuário */
  email?: string;
  /**
     * Nova senha do usuário
     * @minLength 6
     */
  password?: string;
  /** Id do grupo do usuário */
  group_id?: number;
}

export interface CreateGroupDto {
  /** Nome do grupo */
  name: string;
  /**
     * Descrição do grupo
     * @nullable
     */
  description?: string | null;
}

export type GroupResponseDtoPermissionsItem = 'users.get' | 'users.post' | 'users.update' | 'users.delete' | 'groups.get' | 'groups.post' | 'groups.update' | 'groups.delete';
export interface GroupResponseDto {
  id: number;
  name: string;
  /** @nullable */
  description: string | null;
  /** Grupo protegido do sistema (não pode ser removido) */
  isSystem: boolean;
  /** Permissões concedidas ao grupo */
  permissions: GroupResponseDtoPermissionsItem[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateGroupDto {
  /** Nome do grupo */
  name?: string;
  /**
     * Descrição do grupo
     * @nullable
     */
  description?: string | null;
}

export type SetGroupPermissionsDtoPermissionKeysItem = 'users.get' | 'users.post' | 'users.update' | 'users.delete' | 'groups.get' | 'groups.post' | 'groups.update' | 'groups.delete';
export interface SetGroupPermissionsDto {
  /** Conjunto de chaves de permissão concedidas ao grupo (substitui as atuais) */
  permissionKeys: SetGroupPermissionsDtoPermissionKeysItem[];
}

export type PermissionsResponseDtoPermissionsItem = 'users.get' | 'users.post' | 'users.update' | 'users.delete' | 'groups.get' | 'groups.post' | 'groups.update' | 'groups.delete';
export interface PermissionsResponseDto {
  /** Chaves de permissão disponíveis para conceder a um grupo */
  permissions: PermissionsResponseDtoPermissionsItem[];
}

