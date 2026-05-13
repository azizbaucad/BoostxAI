import { createParamDecorator, ExecutionContext } from "@nestjs/common";

const extractOrgId = (_: unknown, ctx: ExecutionContext): string => {
  const request = ctx.switchToHttp().getRequest();
  return request.headers["x-organization-id"] as string;
};

export const OrgId = createParamDecorator(extractOrgId);

// Alias used by controllers that import `Organization` instead of `OrgId`
export const Organization = createParamDecorator(extractOrgId);
