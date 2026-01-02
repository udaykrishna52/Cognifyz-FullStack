import { Router } from 'express';
import { getQueue } from '../jobs/queue.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/jobs/welcome', authRequired, async (req, res) => {
  const q = getQueue();
  if (!q) return res.status(501).json({ error: 'Job queue not configured' });
  const email = (req.body.email || req.user?.email || '').toString().trim();
  if (!email) return res.status(400).json({ error: 'email is required' });
  const job = await q.add('welcome-email', { email });
  return res.status(202).json({ jobId: job.id });
});

export default router;
