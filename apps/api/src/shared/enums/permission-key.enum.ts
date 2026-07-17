export enum PERMISSION_KEY {
  // USERS
  USERS_GET = "users.get",
  USERS_POST = "users.post",
  USERS_UPDATE = "users.update",
  USERS_DELETE = "users.delete",

  // GROUPS
  GROUPS_GET = "groups.get",
  GROUPS_POST = "groups.post",
  GROUPS_UPDATE = "groups.update",
  GROUPS_DELETE = "groups.delete",
}

export const ALL_PERMISSION_KEYS: PERMISSION_KEY[] = Object.values(PERMISSION_KEY);
