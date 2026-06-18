const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/summary', verifyToken, requireRole(['Admin', 'Project Manager', 'Music Composer/Producer']), reportController.getReportsSummary);
router.get('/export/csv', verifyToken, reportController.exportProjectsCSV);

module.exports = router;
