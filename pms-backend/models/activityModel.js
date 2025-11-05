const pool = require('../config/db');

// ===============================
// ACTIVITY MODEL
// ===============================

// ---------- GET all activities ----------
const getAllActivities = async() => {
    const result = await pool.query(`
        SELECT a.*, p.project_title 
        FROM activities a
        JOIN projects p ON a.project_id = p.id
        ORDER BY a.id ASC
    `);
    return result.rows;
};

// ---------- GET activity by ID ----------
const getActivityById = async(id) => {
    const result = await pool.query(`
        SELECT a.*, p.project_title 
        FROM activities a
        JOIN projects p ON a.project_id = p.id
        WHERE a.id = $1
    `, [id]);
    return result.rows[0];
};

// ---------- CREATE new activity ----------
const createActivity = async(project_id, activity_name, start_date, end_date) => {
    const result = await pool.query(`
        INSERT INTO activities (project_id, activity_name, start_date, end_date)
        VALUES ($1, $2, $3, $4)
        RETURNING *
    `, [project_id, activity_name, start_date, end_date]);
    return result.rows[0];
};

// ---------- UPDATE activity ----------
const updateActivity = async(id, activity_name, start_date, end_date) => {
    const result = await pool.query(`
        UPDATE activities
        SET activity_name = $1, start_date = $2, end_date = $3, updated_at = NOW()
        WHERE id = $4
        RETURNING *
    `, [activity_name, start_date, end_date, id]);
    return result.rows[0];
};

// ---------- DELETE activity ----------
const deleteActivity = async(id) => {
    const result = await pool.query(`
        DELETE FROM activities WHERE id = $1 RETURNING *
    `, [id]);
    return result.rows[0];
};

module.exports = {
    getAllActivities,
    getActivityById,
    createActivity,
    updateActivity,
    deleteActivity
};