import { validationResult } from 'express-validator';
import { pool } from '../db.js';

export async function listExpenses(req, res, next) {
  try {
    const { from, to } = req.query;
    const params = { user_id: req.user.id };
    let sql = 'SELECT id, amount, category, description, date, created_at FROM expenses WHERE user_id = :user_id';
    if (from) { sql += ' AND date >= :from'; params.from = from; }
    if (to) { sql += ' AND date <= :to'; params.to = to; }
    sql += ' ORDER BY date DESC, id DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (e) { next(e); }
}

export async function createExpense(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { amount, category, description, date } = req.body;
    const [result] = await pool.query(
      'INSERT INTO expenses (user_id, amount, category, description, date) VALUES (:user_id, :amount, :category, :description, :date)',
      { user_id: req.user.id, amount, category, description: description ?? '', date }
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) { next(e); }
}

export async function updateExpense(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { id } = req.params;
    const { amount, category, description, date } = req.body;
    await pool.query(
      'UPDATE expenses SET amount=:amount, category=:category, description=:description, date=:date WHERE id=:id AND user_id=:user_id',
      { id, user_id: req.user.id, amount, category, description: description ?? '', date }
    );
    res.json({ message: 'Updated' });
  } catch (e) { next(e); }
}

export async function deleteExpense(req, res, next) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM expenses WHERE id=:id AND user_id=:user_id', { id, user_id: req.user.id });
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
}
