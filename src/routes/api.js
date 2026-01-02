import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { authRequired } from '../middleware/auth.js';
import { Contact } from '../models/Contact.js';

const router = Router();

const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 60 });
router.use(apiLimiter);

const contactValidators = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
];

router.get('/users', authRequired, async (req, res) => {
  const items = await Contact.find({ userId: req.user.id }).sort({ createdAt: -1 });
  return res.json({ data: items.map((c) => c.toJSON()) });
});

router.get('/users/:id', authRequired, [param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid id')], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const item = await Contact.findOne({ _id: req.params.id, userId: req.user.id });
  if (!item) return res.status(404).json({ error: 'Not found' });
  return res.json({ data: item.toJSON() });
});

router.post('/users', authRequired, contactValidators, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { name, email } = req.body;
  const item = await Contact.create({ userId: req.user.id, name, email });
  return res.status(201).json({ data: item.toJSON() });
});

router.put('/users/:id', authRequired, [param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid id'), ...contactValidators], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const item = await Contact.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { name: req.body.name, email: req.body.email },
    { new: true }
  );
  if (!item) return res.status(404).json({ error: 'Not found' });
  return res.json({ data: item.toJSON() });
});

router.delete('/users/:id', authRequired, [param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid id')], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const result = await Contact.deleteOne({ _id: req.params.id, userId: req.user.id });
  if (!result.deletedCount) return res.status(404).json({ error: 'Not found' });
  return res.status(204).send();
});

export default router;
