import { Injectable, Logger, NotFoundException, BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { type AxiosInstance } from "axios";
import { PrismaService } from "../../prisma/prisma.service";
import { EncryptionService } from "../../common/services/encryption.service";

const X_API_BASE = "https://api.twitter.com/2";
const TWEET_MAX_CHARS = 280;

export interface TweetResult {
  id: string;
  text: string;
  url: string;
}

@Injectable()
export class PublisherService {
  private readonly logger = new Logger(PublisherService.name);
  private readonly client: AxiosInstance;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly encryption: EncryptionService
  ) {
    this.client = axios.create({
      baseURL: X_API_BASE,
      headers: {
        Authorization: `Bearer ${config.get("X_BEARER_TOKEN")}`,
        "Content-Type": "application/json",
      },
    });
  }

  async publishTweet(contentId: string, brandId: string): Promise<TweetResult> {
    const content = await this.prisma.content.findFirst({
      where: { id: contentId, brandId, status: "READY" },
    });
    if (!content) throw new NotFoundException("Content not found or not ready");
    if (!content.finalText) throw new BadRequestException("Content has no text");

    const xAccount = await this.prisma.xAccount.findFirst({
      where: { brandId },
    });
    if (!xAccount) throw new BadRequestException("No X account connected for this brand");

    const accessToken = this.encryption.decrypt(xAccount.accessTokenEnc);
    const text = content.finalText.slice(0, TWEET_MAX_CHARS);

    try {
      const { data } = await this.client.post(
        "/tweets",
        { text },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      const tweetId: string = data.data.id;
      const xUsername = xAccount.xUsername;
      const tweetUrl = `https://twitter.com/${xUsername}/status/${tweetId}`;

      await this.prisma.content.update({
        where: { id: contentId },
        data: {
          status: "PUBLISHED",
          xPostId: tweetId,
          xPostUrl: tweetUrl,
          publishedAt: new Date(),
        },
      });

      this.logger.log(`Published tweet ${tweetId} for brand ${brandId}`);
      return { id: tweetId, text, url: tweetUrl };
    } catch (err) {
      this.logger.error(`Failed to publish tweet for content ${contentId}`, err);
      await this.prisma.content.update({
        where: { id: contentId },
        data: { status: "FAILED" },
      });
      throw err;
    }
  }

  async publishThread(contentId: string, brandId: string): Promise<TweetResult[]> {
    const content = await this.prisma.content.findFirst({
      where: { id: contentId, brandId, type: "THREAD", status: "READY" },
    });
    if (!content) throw new NotFoundException("Thread not found or not ready");

    const xAccount = await this.prisma.xAccount.findFirst({ where: { brandId } });
    if (!xAccount) throw new BadRequestException("No X account connected");

    const accessToken = this.encryption.decrypt(xAccount.accessTokenEnc);
    const tweets: string[] = Array.isArray(content.thread)
      ? (content.thread as string[])
      : content.finalText?.split(/\n---\n/) ?? [];

    const results: TweetResult[] = [];
    let replyToId: string | undefined;

    for (const tweetText of tweets) {
      const text = tweetText.trim().slice(0, TWEET_MAX_CHARS);
      const payload: Record<string, unknown> = { text };
      if (replyToId) {
        payload.reply = { in_reply_to_tweet_id: replyToId };
      }

      const { data } = await this.client.post(
        "/tweets",
        payload,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      const tweetId: string = data.data.id;
      replyToId = tweetId;
      results.push({ id: tweetId, text, url: `https://twitter.com/${xAccount.xUsername}/status/${tweetId}` });
    }

    if (results.length > 0) {
      await this.prisma.content.update({
        where: { id: contentId },
        data: {
          status: "PUBLISHED",
          xPostId: results[0]!.id,
          xPostUrl: results[0]!.url,
          publishedAt: new Date(),
        },
      });
    }

    return results;
  }

  async getTrendingTopics(region = "worldwide"): Promise<{ name: string; query: string; tweetVolume: number }[]> {
    // Returns trending topics using X API bearer token (public endpoint)
    try {
      const woeid = region === "worldwide" ? 1 : 23424819; // 23424819 = France
      const { data } = await this.client.get(`/trends/place.json?id=${woeid}`, {
        baseURL: "https://api.twitter.com/1.1",
      });
      return data[0]?.trends?.slice(0, 10) ?? [];
    } catch {
      return [];
    }
  }
}
