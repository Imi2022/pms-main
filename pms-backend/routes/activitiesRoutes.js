const express = require("express");
const router = express.Router();
const {
    getActivities,
    getActivitiesByProject,
    createActivity,
    updateActivity,
    deleteActivity,
} = require("../controllers/activitiesController");

router.get("/", getActivities);
router.get("/project/:project_id", getActivitiesByProject);
router.post("/", createActivity);
router.put("/:id", updateActivity);
router.delete("/:id", deleteActivity);

module.exports = router;