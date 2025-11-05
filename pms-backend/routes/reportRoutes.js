const express = require('express');
const {
    getProjectReports,
    getTaskReports,
    getFinancialReports,
    exportReportPDF,
    exportReportExcel
} = require('../controllers/reportController');

const router = express.Router();

router.get('/projects', getProjectReports);
router.get('/tasks', getTaskReports);
router.get('/financial', getFinancialReports);
router.get('/export/pdf/:type', exportReportPDF);
router.get('/export/excel/:type', exportReportExcel);

module.exports = router;