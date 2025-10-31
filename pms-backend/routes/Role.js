import express from "express";
import * as RolesController from "../controllers/rolesController.js";

const router = express.Router();

router.get("/", RolesController.getRoles);
router.post("/", RolesController.addRole);
router.delete("/:id", RolesController.deleteRole);

export default router;