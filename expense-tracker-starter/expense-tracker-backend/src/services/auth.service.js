import { validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import dotenv from 'dotenv';
dotenv.config();

export async function signup(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password } = req.body;
    const [rows] = await pool.query('SELECT id FROM users WHERE email = :email', { email });
    if (rows.length) return res.status(409).json({ message: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (name, email, password_hash) VALUES (:name, :email, :hash)', {
      name, email, hash
    });

    return res.status(201).json({ message: 'User created' });
  } catch (e) { next(e); }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT id, email, password_hash, name FROM users WHERE email = :email', { email });
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (e) { next(e); }
}

export async function me(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT id, name, email, created_at FROM users WHERE id = :id', { id: req.user.id });
    res.json(rows[0]);
  } catch (e) { next(e); }
}
