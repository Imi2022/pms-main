// routes/Role.js
const express = require("express");
const RolesController = require("../controllers/rolesController");

const router = express.Router();

router.get("/", RolesController.getRoles);
router.post("/", RolesController.addRole);
router.delete("/:id", RolesController.deleteRole);

module.exports = router;