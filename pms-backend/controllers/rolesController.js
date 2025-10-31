import * as RoleModel from "../models/roleModel.js";

export const getRoles = async(req, res) => {
    try {
        const roles = await RoleModel.getAllRoles();
        res.json(roles);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const addRole = async(req, res) => {
    try {
        const role = await RoleModel.createRole(req.body.name);
        res.json(role);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteRole = async(req, res) => {
    try {
        await RoleModel.deleteRole(req.params.id);
        res.json({ message: "Role deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};