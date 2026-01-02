import { Worker, QueueEvents } from 'bullmq';
import IORedis from 'ioredis';

let worker;
let events;

export function startWorker() {
  const url = process.env.REDIS_URL;
  if (!url || worker) return { worker, events };
  const connection = new IORedis(url);
  worker = new Worker(
    'app-jobs',
    async (job) => {
      if (job.name === 'welcome-email') {
        // Simulate email sending (replace with real provider later)
        console.log(`[job] sending welcome email to ${job.data.email}`);
      }
    },
    { connection }
  );
  events = new QueueEvents('app-jobs', { connection });
  events.on('completed', ({ jobId }) => console.log(`[job] completed ${jobId}`));
  events.on('failed', ({ jobId, failedReason }) => console.error(`[job] failed ${jobId}: ${failedReason}`));
  return { worker, events };
}
