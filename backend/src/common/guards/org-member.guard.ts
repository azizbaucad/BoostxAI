import { Injectable, CanActivate, ExecutionContext, ForbiddenException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

/**
 * Verifies that the authenticated user is a member of the organization
 * declared in the x-organization-id header. Prevents org-ID spoofing.
 *
 * Apply after JwtAuthGuard on any route that uses @OrgId().
 */
@Injectable()
export class OrgMemberGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<{ user: { sub: string }; headers: Record<string, string> }>();
    const userId = req.user?.sub;
    const orgId = req.headers["x-organization-id"];

    if (!orgId) {
      throw new BadRequestException("x-organization-id header is required");
    }
    if (!userId) {
      throw new ForbiddenException("Authentication required");
    }

    const membership = await this.prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId: orgId, userId } },
      select: { role: true },
    });

    if (!membership) {
      throw new ForbiddenException("You are not a member of this organization");
    }

    // Attach role to request for downstream use
    (req as Record<string, unknown>)["orgRole"] = membership.role;
    return true;
  }
}
