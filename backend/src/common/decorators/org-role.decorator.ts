import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { UserRole } from "@prisma/client";

export const OrgRole = createParamDecorator((_: unknown, ctx: ExecutionContext): UserRole => {
  return ctx.switchToHttp().getRequest<Record<string, unknown>>()["orgRole"] as UserRole;
});
