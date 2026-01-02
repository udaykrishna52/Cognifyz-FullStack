import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { v4 as uuidv4 } from 'uuid';
import { users, addUser } from '../store/memory.js';

const router = Router();

// GET home - render form and list
router.get('/', (req, res) => {
  res.render('pages/index', {
    title: 'User Form',
    users,
    formData: { name: '', email: '', password: '' },
    errors: [],
    success: null,
  });
});

// Server-side validation rules (Level 2)
const createUserValidators = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must include an uppercase letter')
    .matches(/[0-9]/).withMessage('Password must include a number')
    .matches(/[^A-Za-z0-9]/).withMessage('Password must include a special character'),
];

router.post('/submit', createUserValidators, (req, res) => {
  const errors = validationResult(req);
  const formData = {
    name: req.body.name || '',
    email: req.body.email || '',
    password: req.body.password || '',
  };

  if (!errors.isEmpty()) {
    return res.status(400).render('pages/index', {
      title: 'User Form',
      users,
      formData,
      errors: errors.array(),
      success: null,
    });
  }

  const newUser = { id: uuidv4(), name: formData.name, email: formData.email };
  addUser(newUser);

  return res.status(201).render('pages/response', {
    title: 'Submission Successful',
    user: newUser,
    users,
  });
});

export default router;
