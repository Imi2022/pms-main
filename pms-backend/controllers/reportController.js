import reportService from "../services/reportService.js";
import { generatePDF } from "../utils/exportPDF.js";
import { generateExcel } from "../utils/exportExcel.js";

export const getProjectReports = async(req, res) => {
    try {
        const data = await reportService.projectReport();
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const getTaskReports = async(req, res) => {
    try {
        const data = await reportService.taskReport();
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const getFinancialReports = async(req, res) => {
    try {
        const data = await reportService.financialReport();
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const exportReportPDF = async(req, res) => {
    const { type } = req.params;
    const data = await reportService.getDataByType(type);
    const pdfStream = await generatePDF(data, type);
    res.setHeader("Content-Type", "application/pdf");
    pdfStream.pipe(res);
};

export const exportReportExcel = async(req, res) => {
    const { type } = req.params;
    const data = await reportService.getDataByType(type);
    const filePath = await generateExcel(data, type);
    res.download(filePath);
};