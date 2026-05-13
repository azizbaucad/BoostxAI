import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<{
      user?: { sub: string };
      headers: Record<string, string>;
    }>();

    const userId = req.user?.sub;
    if (!userId) throw new ForbiddenException('Unauthenticated');

    // User must be OWNER of at least one organization (platform admin)
    // In production, restrict further to a hardcoded admin org or env-var user list
    const adminOrgId = process.env.ADMIN_ORG_ID;

    const membership = await this.prisma.organizationMember.findFirst({
      where: {
        userId,
        role: 'OWNER',
        ...(adminOrgId ? { organizationId: adminOrgId } : {}),
      },
    });

    if (!membership) throw new ForbiddenException('Admin access required');
    return true;
  }
}
