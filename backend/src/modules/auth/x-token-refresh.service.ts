import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { EncryptionService } from '../../common/services/encryption.service';
import { XApiClient } from '../../common/utils/x-api.client';

@Injectable()
export class XTokenRefreshService {
  private readonly logger = new Logger(XTokenRefreshService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
    private readonly xApi: XApiClient,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async refreshExpiringTokens(): Promise<void> {
    const expiryThreshold = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2h from now

    const accounts = await this.prisma.xAccount.findMany({
      where: {
        refreshTokenEnc: { not: null },
        tokenExpiresAt: { lte: expiryThreshold },
      },
      select: { id: true, refreshTokenEnc: true, xUsername: true },
    });

    if (!accounts.length) return;

    this.logger.log(`Refreshing ${accounts.length} X OAuth tokens`);

    const results = await Promise.allSettled(
      accounts.map((account) => this.refreshSingle(account)),
    );

    const failed = results.filter((r) => r.status === 'rejected');
    if (failed.length) {
      this.logger.warn(`${failed.length}/${accounts.length} token refreshes failed`);
    }
  }

  async refreshSingle(account: { id: string; refreshTokenEnc: string | null; xUsername: string }): Promise<void> {
    if (!account.refreshTokenEnc) return;

    const refreshToken = this.encryption.decrypt(account.refreshTokenEnc);

    try {
      const tokens = await this.xApi.refreshToken(refreshToken);

      const newAccessEnc = this.encryption.encrypt(tokens.access_token);
      const newRefreshEnc = this.encryption.encrypt(tokens.refresh_token);
      const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);

      await this.prisma.xAccount.update({
        where: { id: account.id },
        data: {
          accessTokenEnc: newAccessEnc,
          refreshTokenEnc: newRefreshEnc,
          tokenExpiresAt: expiresAt,
          updatedAt: new Date(),
        },
      });

      this.logger.log(`Token refreshed for @${account.xUsername}`);
    } catch (err) {
      this.logger.error(`Failed to refresh token for @${account.xUsername}: ${(err as Error).message}`);
      throw err;
    }
  }

  async getValidAccessToken(xAccountId: string): Promise<string> {
    const account = await this.prisma.xAccount.findUniqueOrThrow({
      where: { id: xAccountId },
      select: { accessTokenEnc: true, refreshTokenEnc: true, tokenExpiresAt: true, xUsername: true },
    });

    const now = new Date();
    const buffer = 5 * 60 * 1000; // 5 min buffer

    if (account.tokenExpiresAt && account.tokenExpiresAt.getTime() - now.getTime() < buffer) {
      this.logger.log(`Token for @${account.xUsername} expires soon, refreshing proactively`);
      await this.refreshSingle({
        id: xAccountId,
        refreshTokenEnc: account.refreshTokenEnc,
        xUsername: account.xUsername,
      });

      const refreshed = await this.prisma.xAccount.findUniqueOrThrow({
        where: { id: xAccountId },
        select: { accessTokenEnc: true },
      });
      return this.encryption.decrypt(refreshed.accessTokenEnc);
    }

    return this.encryption.decrypt(account.accessTokenEnc);
  }
}
