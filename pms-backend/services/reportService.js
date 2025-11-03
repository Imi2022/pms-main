import db from "../config/db.js";

const reportService = {
    async projectReport() {
        const { rows } = await db.query(`
      SELECT p.id, p.name, p.status,
        COUNT(t.id) AS total_tasks,
        SUM(CASE WHEN t.status = 'Completed' THEN 1 ELSE 0 END) AS completed_tasks
      FROM projects p
      LEFT JOIN tasks t ON p.id = t.project_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `);
        return rows;
    },

    async taskReport() {
        const { rows } = await db.query(`
      SELECT id, title, status, assigned_to, due_date
      FROM tasks
      ORDER BY due_date ASC
    `);
        return rows;
    },

    async financialReport() {
        const { rows } = await db.query(`
      SELECT p.name AS project, f.budget, f.spent, (f.budget - f.spent) AS remaining
      FROM finances f
      JOIN projects p ON f.project_id = p.id
    `);
        return rows;
    },

    async getDataByType(type) {
        switch (type) {
            case "projects":
                return this.projectReport();
            case "tasks":
                return this.taskReport();
            case "financial":
                return this.financialReport();
            default:
                return [];
        }
    }
};

export default reportService;