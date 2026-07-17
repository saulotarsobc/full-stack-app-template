export enum PERMISSION_KEY {
  // USERS/users
  GET_USERS = "get.users",
  POST_USERS = "post.users",
  UPDATE_USERS = "update.users",
  DELETE_USERS = "delete.users",

  // GROUPS/groups
  GET_GROUPS = "get.groups",
  POST_GROUPS = "post.groups",
  UPDATE_GROUPS = "update.groups",
  DELETE_GROUPS = "delete.groups",
}

export const ALL_PERMISSION_KEYS: PERMISSION_KEY[] = Object.values(PERMISSION_KEY);
