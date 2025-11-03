// controllers/rolesController.js (CommonJS-compatible)
const RoleModel = require("../models/roleModel");

const getRoles = async(req, res) => {
    try {
        const roles = await RoleModel.getAllRoles();
        res.json(roles);
    } catch (err) {
        console.error("getRoles error:", err);
        res.status(500).json({ error: "Failed to fetch roles" });
    }
};

const addRole = async(req, res) => {
    try {
        // fallback to empty object if req.body is undefined
        const body = req.body || {};
        const name = body.name;
        const permissions = Array.isArray(body.permissions) ? body.permissions : [];

        if (!name || !name.trim()) {
            return res.status(400).json({ error: "Role name is required" });
        }

        const role = await RoleModel.createRole(name.trim(), permissions);
        res.status(201).json(role);
    } catch (err) {
        console.error("addRole error:", err);
        res.status(500).json({ error: "Failed to create role" });
    }
};

const deleteRole = async(req, res) => {
    try {
        const id = req.params.id;
        if (!id) return res.status(400).json({ error: "Role id is required" });

        await RoleModel.deleteRole(id);
        res.json({ message: "Role deleted successfully" });
    } catch (err) {
        console.error("deleteRole error:", err);
        res.status(500).json({ error: "Failed to delete role" });
    }
};

module.exports = { getRoles, addRole, deleteRole };