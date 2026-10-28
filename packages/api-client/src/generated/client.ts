import type {
  AppStatusResponseDto,
  AuthLoginDto,
  AuthLoginResponseDto,
  AuthLogoutResponseDto,
  AuthMeResponseDto,
  AuthRefreshDto,
  AuthRefreshResponseDto,
  CreateGroupDto,
  CreateUserDto,
  GroupResponseDto,
  PermissionsResponseDto,
  SetGroupPermissionsDto,
  UpdateGroupDto,
  UpdateUserDto,
  UserCreateResponseDto,
  UserFindResponseDto,
  UserListResponseDto,
  UserRemoveResponseDto,
  UserUpdateResponseDto
} from './client.schemas.js';

import { axiosMutator } from '../axios.mutator.js';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];


  /**
 * Retorna o status da aplicação
 * @summary App status
 */
export const appControllerStatus = (

 options?: SecondParameter<typeof axiosMutator<AppStatusResponseDto>>,) => {
      return axiosMutator<AppStatusResponseDto>(
      {url: `/app/status`, method: 'GET'
    },
      options);
    }

/**
 * Autentica o usuário e retorna access + refresh tokens
 * @summary Login
 */
export const authControllerLogin = (
    authLoginDto: AuthLoginDto,
 options?: SecondParameter<typeof axiosMutator<AuthLoginResponseDto>>,) => {
      return axiosMutator<AuthLoginResponseDto>(
      {url: `/auth/login`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: authLoginDto
    },
      options);
    }

/**
 * Rotaciona o refresh token e emite novos tokens
 * @summary Refresh
 */
export const authControllerRefresh = (
    authRefreshDto: AuthRefreshDto,
 options?: SecondParameter<typeof axiosMutator<AuthRefreshResponseDto>>,) => {
      return axiosMutator<AuthRefreshResponseDto>(
      {url: `/auth/refresh`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: authRefreshDto
    },
      options);
    }

/**
 * Revoga todas as sessões (refresh tokens) do usuário
 * @summary Logout
 */
export const authControllerLogout = (

 options?: SecondParameter<typeof axiosMutator<AuthLogoutResponseDto>>,) => {
      return axiosMutator<AuthLogoutResponseDto>(
      {url: `/auth/logout`, method: 'POST'
    },
      options);
    }

/**
 * Retorna o usuário autenticado com grupo e permissões
 * @summary Perfil atual
 */
export const authControllerMe = (

 options?: SecondParameter<typeof axiosMutator<AuthMeResponseDto>>,) => {
      return axiosMutator<AuthMeResponseDto>(
      {url: `/auth/me`, method: 'GET'
    },
      options);
    }

/**
 * Cria um usuário (requer permissão post.users)
 * @summary Criar usuário
 */
export const usersControllerCreate = (
    createUserDto: CreateUserDto,
 options?: SecondParameter<typeof axiosMutator<UserCreateResponseDto>>,) => {
      return axiosMutator<UserCreateResponseDto>(
      {url: `/users`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: createUserDto
    },
      options);
    }

/**
 * Lista todos os usuários (requer get.users)
 * @summary Listar usuários
 */
export const usersControllerFindAll = (

 options?: SecondParameter<typeof axiosMutator<UserListResponseDto[]>>,) => {
      return axiosMutator<UserListResponseDto[]>(
      {url: `/users`, method: 'GET'
    },
      options);
    }

/**
 * Busca um usuário por id (requer get.users)
 * @summary Buscar usuário
 */
export const usersControllerFindOne = (
    id: number,
 options?: SecondParameter<typeof axiosMutator<UserFindResponseDto>>,) => {
      return axiosMutator<UserFindResponseDto>(
      {url: `/users/${id}`, method: 'GET'
    },
      options);
    }

/**
 * Atualiza um usuário (requer update.users)
 * @summary Atualizar usuário
 */
export const usersControllerUpdate = (
    id: number,
    updateUserDto: UpdateUserDto,
 options?: SecondParameter<typeof axiosMutator<UserUpdateResponseDto>>,) => {
      return axiosMutator<UserUpdateResponseDto>(
      {url: `/users/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: updateUserDto
    },
      options);
    }

/**
 * Remove um usuário (requer delete.users)
 * @summary Remover usuário
 */
export const usersControllerRemove = (
    id: number,
 options?: SecondParameter<typeof axiosMutator<UserRemoveResponseDto>>,) => {
      return axiosMutator<UserRemoveResponseDto>(
      {url: `/users/${id}`, method: 'DELETE'
    },
      options);
    }

/**
 * Cria um grupo (requer post.groups)
 * @summary Criar grupo
 */
export const groupsControllerCreate = (
    createGroupDto: CreateGroupDto,
 options?: SecondParameter<typeof axiosMutator<GroupResponseDto>>,) => {
      return axiosMutator<GroupResponseDto>(
      {url: `/groups`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: createGroupDto
    },
      options);
    }

/**
 * Lista os grupos e suas permissões (requer get.groups)
 * @summary Listar grupos
 */
export const groupsControllerFindAll = (

 options?: SecondParameter<typeof axiosMutator<GroupResponseDto[]>>,) => {
      return axiosMutator<GroupResponseDto[]>(
      {url: `/groups`, method: 'GET'
    },
      options);
    }

/**
 * Busca um grupo por id (requer get.groups)
 * @summary Buscar grupo
 */
export const groupsControllerFindOne = (
    id: number,
 options?: SecondParameter<typeof axiosMutator<GroupResponseDto>>,) => {
      return axiosMutator<GroupResponseDto>(
      {url: `/groups/${id}`, method: 'GET'
    },
      options);
    }

/**
 * Atualiza nome/descrição do grupo (requer update.groups)
 * @summary Atualizar grupo
 */
export const groupsControllerUpdate = (
    id: number,
    updateGroupDto: UpdateGroupDto,
 options?: SecondParameter<typeof axiosMutator<GroupResponseDto>>,) => {
      return axiosMutator<GroupResponseDto>(
      {url: `/groups/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: updateGroupDto
    },
      options);
    }

/**
 * Remove um grupo (requer delete.groups)
 * @summary Remover grupo
 */
export const groupsControllerRemove = (
    id: number,
 options?: SecondParameter<typeof axiosMutator<GroupResponseDto>>,) => {
      return axiosMutator<GroupResponseDto>(
      {url: `/groups/${id}`, method: 'DELETE'
    },
      options);
    }

/**
 * Substitui o conjunto de permissões do grupo (requer update.groups)
 * @summary Definir permissões do grupo
 */
export const groupsControllerSetPermissions = (
    id: number,
    setGroupPermissionsDto: SetGroupPermissionsDto,
 options?: SecondParameter<typeof axiosMutator<GroupResponseDto>>,) => {
      return axiosMutator<GroupResponseDto>(
      {url: `/groups/${id}/permissions`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: setGroupPermissionsDto
    },
      options);
    }

/**
 * Retorna as chaves de permissão que podem ser concedidas a um grupo (requer get.groups)
 * @summary Listar permissões disponíveis
 */
export const permissionsControllerFindAll = (

 options?: SecondParameter<typeof axiosMutator<PermissionsResponseDto>>,) => {
      return axiosMutator<PermissionsResponseDto>(
      {url: `/permissions`, method: 'GET'
    },
      options);
    }

export type AppControllerStatusResult = NonNullable<Awaited<ReturnType<typeof appControllerStatus>>>
export type AuthControllerLoginResult = NonNullable<Awaited<ReturnType<typeof authControllerLogin>>>
export type AuthControllerRefreshResult = NonNullable<Awaited<ReturnType<typeof authControllerRefresh>>>
export type AuthControllerLogoutResult = NonNullable<Awaited<ReturnType<typeof authControllerLogout>>>
export type AuthControllerMeResult = NonNullable<Awaited<ReturnType<typeof authControllerMe>>>
export type UsersControllerCreateResult = NonNullable<Awaited<ReturnType<typeof usersControllerCreate>>>
export type UsersControllerFindAllResult = NonNullable<Awaited<ReturnType<typeof usersControllerFindAll>>>
export type UsersControllerFindOneResult = NonNullable<Awaited<ReturnType<typeof usersControllerFindOne>>>
export type UsersControllerUpdateResult = NonNullable<Awaited<ReturnType<typeof usersControllerUpdate>>>
export type UsersControllerRemoveResult = NonNullable<Awaited<ReturnType<typeof usersControllerRemove>>>
export type GroupsControllerCreateResult = NonNullable<Awaited<ReturnType<typeof groupsControllerCreate>>>
export type GroupsControllerFindAllResult = NonNullable<Awaited<ReturnType<typeof groupsControllerFindAll>>>
export type GroupsControllerFindOneResult = NonNullable<Awaited<ReturnType<typeof groupsControllerFindOne>>>
export type GroupsControllerUpdateResult = NonNullable<Awaited<ReturnType<typeof groupsControllerUpdate>>>
export type GroupsControllerRemoveResult = NonNullable<Awaited<ReturnType<typeof groupsControllerRemove>>>
export type GroupsControllerSetPermissionsResult = NonNullable<Awaited<ReturnType<typeof groupsControllerSetPermissions>>>
export type PermissionsControllerFindAllResult = NonNullable<Awaited<ReturnType<typeof permissionsControllerFindAll>>>
