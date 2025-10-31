import express from "express";
import * as PermissionsController from "../controllers/permissionsController.js";

const router = express.Router();

router.get("/", PermissionsController.getPermissions);
router.post("/", PermissionsController.addPermission);
router.delete("/:id", PermissionsController.deletePermission);

export default router;