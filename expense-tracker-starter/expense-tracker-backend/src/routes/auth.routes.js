import { Router } from 'express';
import { body } from 'express-validator';
import { signup, login, me } from '../services/auth.service.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.post('/signup', 
  body('name').isLength({ min: 2 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  signup
);

router.post('/login',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  login
);

router.get('/me', auth, me);

export default router;
