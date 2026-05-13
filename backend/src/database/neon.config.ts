import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'warn', 'error']
        : ['warn', 'error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

  // Neon connection keep-alive — prevents cold-start latency after idle
  if (process.env.NODE_ENV === 'production') {
    setInterval(
      () => client.$queryRaw`SELECT 1`.catch(() => {}),
      4 * 60 * 1000, // ping every 4 min (Neon idles at 5 min)
    );
  }

  return client;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Set the current organization context for Row-Level Security policies.
 * Wraps a callback in a transaction with SET LOCAL so RLS policies can
 * reference current_setting('app.current_org_id').
 */
export async function withOrgContext<T>(
  organizationId: string,
  fn: (tx: Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(
      `SET LOCAL app.current_org_id = '${organizationId.replace(/'/g, "''")}'`,
    );
    return fn(tx);
  });
}
