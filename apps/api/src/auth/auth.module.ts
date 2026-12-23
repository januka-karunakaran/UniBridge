import { Module } from "@nestjs/common";

import { AuthController } from "./auth.controller";
import { AuthCryptoService } from "./auth-crypto.service";
import { AuthService } from "./auth.service";

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthCryptoService],
  exports: [AuthService, AuthCryptoService],
})
export class AuthModule {}
