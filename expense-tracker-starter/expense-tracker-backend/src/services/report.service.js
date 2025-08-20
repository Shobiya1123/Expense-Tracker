import { pool } from '../db.js';
import moment from 'moment';
import PDFDocument from 'pdfkit';
import { createObjectCsvStringifier } from 'csv-writer';

export async function monthlySummary(req, res, next) {
  try {
    const { month, year } = req.query;
    const m = parseInt(month || (new Date().getMonth() + 1));
    const y = parseInt(year || new Date().getFullYear());
    const from = moment({ year: y, month: m - 1, day: 1 }).format('YYYY-MM-DD');
    const to = moment({ year: y, month: m - 1 }).endOf('month').format('YYYY-MM-DD');

    const [rows] = await pool.query(
      `SELECT category, SUM(amount) as total
       FROM expenses
       WHERE user_id=:user_id AND date BETWEEN :from AND :to
       GROUP BY category`,
      { user_id: req.user.id, from, to }
    );

    const [daily] = await pool.query(
      `SELECT DATE(date) as day, SUM(amount) as total
       FROM expenses
       WHERE user_id=:user_id AND date BETWEEN :from AND :to
       GROUP BY DATE(date)
       ORDER BY day ASC`,
      { user_id: req.user.id, from, to }
    );

    res.json({ range: { from, to }, byCategory: rows, byDay: daily });
  } catch (e) { next(e); }
}

export async function exportCSV(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT date, category, amount, description FROM expenses WHERE user_id=:user_id ORDER BY date DESC',
      { user_id: req.user.id }
    );
    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'date', title: 'Date' },
        { id: 'category', title: 'Category' },
        { id: 'amount', title: 'Amount' },
        { id: 'description', title: 'Description' }
      ]
    });
    const header = csvStringifier.getHeaderString();
    const body = csvStringifier.stringifyRecords(rows);
    const csv = header + body;
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.csv');
    res.send(csv);
  } catch (e) { next(e); }
}

export async function exportPDF(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT date, category, amount, description FROM expenses WHERE user_id=:user_id ORDER BY date DESC',
      { user_id: req.user.id }
    );
    const doc = new PDFDocument({ margin: 40 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.pdf');
    doc.pipe(res);

    doc.fontSize(18).text('Expense Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12);
    rows.forEach(r => {
      doc.text(`${r.date} | ${r.category} | ₹${r.amount} | ${r.description ?? ''}`);
    });
    doc.end();
  } catch (e) { next(e); }
}
