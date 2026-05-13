import { Test } from '@nestjs/testing';
import { AdminGuard } from '../admin.guard';
import { PrismaService } from '../../../prisma/prisma.service';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';

const mockPrisma = {
  organizationMember: { findFirst: jest.fn() },
};

function makeContext(user?: { sub: string }): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ user, headers: {} }),
    }),
  } as unknown as ExecutionContext;
}

describe('AdminGuard', () => {
  let guard: AdminGuard;
  const OLD_ENV = process.env;

  beforeEach(async () => {
    jest.clearAllMocks();
    process.env = { ...OLD_ENV };
    delete process.env.ADMIN_ORG_ID;

    const module = await Test.createTestingModule({
      providers: [
        AdminGuard,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    guard = module.get(AdminGuard);
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  it('throws ForbiddenException when no user', async () => {
    await expect(guard.canActivate(makeContext(undefined))).rejects.toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when user is not OWNER', async () => {
    mockPrisma.organizationMember.findFirst.mockResolvedValue(null);
    await expect(guard.canActivate(makeContext({ sub: 'user-1' }))).rejects.toThrow(ForbiddenException);
  });

  it('returns true when user is OWNER', async () => {
    mockPrisma.organizationMember.findFirst.mockResolvedValue({ id: 'member-1', role: 'OWNER' });
    const result = await guard.canActivate(makeContext({ sub: 'user-1' }));
    expect(result).toBe(true);
  });

  it('filters by ADMIN_ORG_ID when set', async () => {
    process.env.ADMIN_ORG_ID = 'org-admin';
    mockPrisma.organizationMember.findFirst.mockResolvedValue({ id: 'member-1' });
    await guard.canActivate(makeContext({ sub: 'user-1' }));

    expect(mockPrisma.organizationMember.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ organizationId: 'org-admin' }),
      }),
    );
  });
});
