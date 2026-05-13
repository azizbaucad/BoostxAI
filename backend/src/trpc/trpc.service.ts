import { Injectable } from "@nestjs/common";
import { initTRPC, TRPCError } from "@trpc/server";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import superjson from "superjson";

export type TrpcContext = {
  userId: string | null;
  organizationId: string | null;
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
};

@Injectable()
export class TrpcService {
  public readonly trpc = initTRPC.context<TrpcContext>().create({ transformer: superjson });
  public readonly procedure = this.trpc.procedure;
  public readonly router = this.trpc.router;

  // Requires JWT auth
  public readonly protectedProcedure = this.trpc.procedure.use(async ({ ctx, next }) => {
    if (!ctx.userId) {
      throw new TRPCError({ code: "UNAUTHORIZED", message: "Authentication required" });
    }
    return next({ ctx: { ...ctx, userId: ctx.userId } });
  });

  // Requires JWT auth + validated org membership
  public readonly orgProcedure = this.trpc.procedure.use(async ({ ctx, next }) => {
    if (!ctx.userId) {
      throw new TRPCError({ code: "UNAUTHORIZED", message: "Authentication required" });
    }
    if (!ctx.organizationId) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "x-organization-id header required" });
    }

    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: { organizationId: ctx.organizationId, userId: ctx.userId },
      },
      select: { role: true },
    });

    if (!membership) {
      throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organization" });
    }

    return next({ ctx: { ...ctx, userId: ctx.userId, organizationId: ctx.organizationId, orgRole: membership.role } });
  });

  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService
  ) {}

  createContext({ req, res }: CreateExpressContextOptions): TrpcContext {
    const token = req.headers.authorization?.replace("Bearer ", "");
    const organizationId = (req.headers["x-organization-id"] as string) ?? null;
    let userId: string | null = null;

    if (token) {
      try {
        const payload = this.jwt.verify(token) as { sub: string };
        userId = typeof payload.sub === "string" ? payload.sub : null;
      } catch {
        userId = null;
      }
    }

    return { userId, organizationId, req, res };
  }
}
