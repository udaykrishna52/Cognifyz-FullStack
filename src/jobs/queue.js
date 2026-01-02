import { Queue } from 'bullmq';
import IORedis from 'ioredis';

let queue;
let redis;

export function getQueue() {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  if (!redis) {
    redis = new IORedis(url);
  }
  if (!queue) {
    queue = new Queue('app-jobs', { connection: redis });
  }
  return queue;
}
