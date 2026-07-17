import { SetMetadata } from "@nestjs/common";
import { PERMISSION_KEY } from "../../shared/enums/permission-key.enum";
import { PERMISSIONS_METADATA_KEY } from "../auth.constants";

export const Permissions = (...permissions: PERMISSION_KEY[]) => SetMetadata(PERMISSIONS_METADATA_KEY, permissions);
