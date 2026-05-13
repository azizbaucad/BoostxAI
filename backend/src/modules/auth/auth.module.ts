import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { ConfigService } from "@nestjs/config";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { XOAuthStrategy } from "./strategies/x-oauth.strategy";
import { XTokenRefreshService } from "./x-token-refresh.service";
import { XApiModule } from "../../common/x-api/x-api.module";

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get("JWT_SECRET"),
        signOptions: { expiresIn: config.get("JWT_EXPIRES_IN", "7d") },
      }),
    }),
    XApiModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, XOAuthStrategy, XTokenRefreshService],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
