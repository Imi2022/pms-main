const pool = require("../config/db");

// ==============================
// GET all activities
// ==============================
const getActivities = async(req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM activities ORDER BY id ASC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching activities:", err.message);
        res.status(500).json({ error: "Server error while fetching activities" });
    }
};

// ==============================
// GET activities by project_id
// ==============================
const getActivitiesByProject = async(req, res) => {
    const { project_id } = req.params;
    try {
        const result = await pool.query(
            `SELECT * FROM activities WHERE project_id = $1 ORDER BY id ASC`, [project_id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching activities by project:", err.message);
        res.status(500).json({ error: "Server error while fetching project activities" });
    }
};

// ==============================
// CREATE a new activity
// ==============================
const createActivity = async(req, res) => {
    try {
        const { project_id, activity_name, start_date, end_date } = req.body;

        if (!project_id || !activity_name) {
            return res.status(400).json({ error: "Project ID and activity name are required" });
        }

        const result = await pool.query(
            `INSERT INTO activities (project_id, activity_name, start_date, end_date)
             VALUES ($1, $2, $3, $4)
             RETURNING *`, [project_id, activity_name, start_date, end_date]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("Error creating activity:", err.message);
        res.status(500).json({ error: "Server error while creating activity" });
    }
};

// ==============================
// UPDATE an activity
// ==============================
const updateActivity = async(req, res) => {
    const { id } = req.params;
    const { activity_name, start_date, end_date } = req.body;
    try {
        const result = await pool.query(
            `UPDATE activities
             SET activity_name=$1, start_date=$2, end_date=$3, updated_at=NOW()
             WHERE id=$4 RETURNING *`, [activity_name, start_date, end_date, id]
        );
        if (!result.rows.length)
            return res.status(404).json({ error: "Activity not found" });
        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error updating activity:", err.message);
        res.status(500).json({ error: "Server error while updating activity" });
    }
};

// ==============================
// DELETE an activity
// ==============================
const deleteActivity = async(req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(`DELETE FROM activities WHERE id=$1 RETURNING *`, [id]);
        if (!result.rows.length)
            return res.status(404).json({ error: "Activity not found" });
        res.json({ message: "Activity deleted successfully", activity: result.rows[0] });
    } catch (err) {
        console.error("Error deleting activity:", err.message);
        res.status(500).json({ error: "Server error while deleting activity" });
    }
};

module.exports = {
    getActivities,
    getActivitiesByProject,
    createActivity,
    updateActivity,
    deleteActivity,
};