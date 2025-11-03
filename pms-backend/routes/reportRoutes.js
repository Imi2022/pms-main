import express from "express";
import {
    getProjectReports,
    getTaskReports,
    getFinancialReports,
    exportReportPDF,
    exportReportExcel
} from "../controllers/reportController.js";

const router = express.Router();

router.get("/projects", getProjectReports);
router.get("/tasks", getTaskReports);
router.get("/financial", getFinancialReports);
router.get("/export/pdf/:type", exportReportPDF);
router.get("/export/excel/:type", exportReportExcel);

export default router;