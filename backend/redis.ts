import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || process.env.UPSTASH_REDIS_REST_URL;
if (!redisUrl) {
  // In production, ensure REDIS_URL or UPSTASH_REDIS_REST_URL is set
  console.warn('Warning: REDIS_URL or UPSTASH_REDIS_REST_URL is not set');
}

const redis = new Redis(redisUrl as string);

export default redis;
