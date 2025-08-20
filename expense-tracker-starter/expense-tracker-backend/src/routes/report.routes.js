import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { monthlySummary, exportCSV, exportPDF } from '../services/report.service.js';

const router = Router();
router.use(auth);

router.get('/monthly', monthlySummary);
router.get('/export/csv', exportCSV);
router.get('/export/pdf', exportPDF);

export default router;
