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

export type AuthMeResponseDtoPermissionsItem = 'get.users' | 'post.users' | 'update.users' | 'delete.users' | 'get.groups' | 'post.groups' | 'update.groups' | 'delete.groups';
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
  /**
     * Id do grupo do usuário
     * @nullable
     */
  groupId?: number | null;
}

export interface UserResponseDto {
  id: number;
  name: string;
  email: string;
  /** @nullable */
  groupId: number | null;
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
  /**
     * Id do grupo do usuário (null para remover do grupo)
     * @nullable
     */
  groupId?: number | null;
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

export type GroupResponseDtoPermissionsItem = 'get.users' | 'post.users' | 'update.users' | 'delete.users' | 'get.groups' | 'post.groups' | 'update.groups' | 'delete.groups';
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

export type SetGroupPermissionsDtoPermissionKeysItem = 'get.users' | 'post.users' | 'update.users' | 'delete.users' | 'get.groups' | 'post.groups' | 'update.groups' | 'delete.groups';
export interface SetGroupPermissionsDto {
  /** Conjunto de chaves de permissão concedidas ao grupo (substitui as atuais) */
  permissionKeys: SetGroupPermissionsDtoPermissionKeysItem[];
}

