import * as PermissionModel from "../models/permissionModel.js";

export const getPermissions = async(req, res) => {
    try {
        const permissions = await PermissionModel.getAllPermissions();
        res.json(permissions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const addPermission = async(req, res) => {
    try {
        const permission = await PermissionModel.createPermission(req.body.name);
        res.json(permission);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deletePermission = async(req, res) => {
    try {
        await PermissionModel.deletePermission(req.params.id);
        res.json({ message: "Permission deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};