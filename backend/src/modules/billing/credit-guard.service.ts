import {
  Injectable, CanActivate, ExecutionContext, Logger,
  ForbiddenException, SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';

export const CREDIT_COST_KEY = 'creditCost';

/** Decorator to declare how many AI credits an endpoint costs. Default: 1. */
export const CreditCost = (cost: number) => SetMetadata(CREDIT_COST_KEY, cost);

@Injectable()
export class CreditGuard implements CanActivate {
  private readonly logger = new Logger(CreditGuard.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const cost = this.reflector.getAllAndOverride<number>(CREDIT_COST_KEY, [
      context.getHandler(),
      context.getClass(),
    ]) ?? 1;

    const req = context.switchToHttp().getRequest<{
      headers: Record<string, string>;
      user?: { sub: string; organizationId?: string };
    }>();

    const orgId = req.headers['x-organization-id'] || req.user?.organizationId;
    if (!orgId) return true; // let JwtAuthGuard handle missing auth

    const org = await this.prisma.organization.findUnique({
      where: { id: orgId },
      select: { aiCreditsBalance: true, plan: true },
    });

    if (!org) throw new ForbiddenException('Organization not found');

    if (org.aiCreditsBalance < cost) {
      this.logger.warn(
        `Credit guard blocked: org=${orgId} balance=${org.aiCreditsBalance} required=${cost}`,
      );
      throw new ForbiddenException(
        `Insufficient AI credits (${org.aiCreditsBalance}/${cost}). Upgrade your plan to continue.`,
      );
    }

    return true;
  }
}
