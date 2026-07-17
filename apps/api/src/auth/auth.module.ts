import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { PermissionsGuard } from "./guards/permissions.guard";
import { RbacService } from "./rbac.service";
import { RootSeederService } from "./root-seeder.service";

@Module({
  // Secrets/expiries are passed per sign/verify call (access vs refresh), so the
  // module is registered without a fixed secret.
  imports: [JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, RbacService, RootSeederService, JwtAuthGuard, PermissionsGuard],
  exports: [JwtModule, RbacService, JwtAuthGuard, PermissionsGuard],
})
export class AuthModule {}
