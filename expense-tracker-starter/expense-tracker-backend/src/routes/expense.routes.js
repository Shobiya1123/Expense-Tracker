import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { body, param, query } from 'express-validator';
import { listExpenses, createExpense, updateExpense, deleteExpense } from '../services/expense.service.js';

const router = Router();
router.use(auth);

router.get('/',
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  listExpenses
);

router.post('/',
  body('amount').isFloat({ gt: 0 }),
  body('category').isString(),
  body('date').isISO8601(),
  body('description').optional().isString(),
  createExpense
);

router.put('/:id',
  param('id').isInt(),
  body('amount').isFloat({ gt: 0 }),
  body('category').isString(),
  body('date').isISO8601(),
  body('description').optional().isString(),
  updateExpense
);

router.delete('/:id',
  param('id').isInt(),
  deleteExpense
);

export default router;
