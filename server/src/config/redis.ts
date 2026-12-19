import { Redis } from 'ioredis';
import { env } from './env.js';

let redisClient: Redis | null = null;

if (env.REDIS_URL) {
  redisClient = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 2,
    lazyConnect: true,
    retryStrategy(times: number) {
      if (times > 3) return null;
      return Math.min(times * 200, 1000);
    },
  });

  redisClient.on('error', (err: Error) => {
    if (env.NODE_ENV !== 'test') {
      console.warn('[Redis] connection warning:', err.message);
    }
  });
}

const memoryFallbackStore = new Map<string, { value: string; expiresAt: number }>();

export async function cacheGet(key: string): Promise<string | null> {
  if (redisClient && redisClient.status === 'ready') {
    return redisClient.get(key);
  }
  const hit = memoryFallbackStore.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    memoryFallbackStore.delete(key);
    return null;
  }
  return hit.value;
}

export async function cacheSet(key: string, value: string, ttlSeconds: number): Promise<void> {
  if (redisClient && redisClient.status === 'ready') {
    await redisClient.set(key, value, 'EX', ttlSeconds);
    return;
  }
  memoryFallbackStore.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

export { redisClient };
