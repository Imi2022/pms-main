import React, { useContext, useState } from "react";
import { DataContext } from "../../context/DataContext";
import { PERMISSIONS } from "../../constants/permissions";

function Roles() {
    const { roles, setRoles, addRole } = useContext(DataContext);
    const [formData, setFormData] = useState({ name: "", permissions: [] });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const handleChangeName = (e) => setFormData({ ...formData, name: e.target.value });

    const handlePermissionChange = (perm) => {
        const perms = formData.permissions.includes(perm)
            ? formData.permissions.filter((p) => p !== perm)
            : [...formData.permissions, perm];
        setFormData({ ...formData, permissions: perms });
    };

    const resetForm = () => {
        setFormData({ name: "", permissions: [] });
        setEditId(null);
        setShowForm(false);
    };

    const handleSave = () => {
        if (!formData.name.trim()) return alert("Role name is required!");

        if (editId) {
            const updated = roles.map((r) =>
                r.id === editId ? { ...r, name: formData.name, permissions: formData.permissions } : r
            );
            setRoles(updated);
        } else {
            addRole(formData.name, formData.permissions);
        }
        resetForm();
    };

    const handleEdit = (role) => {
        setFormData({ name: role.name, permissions: role.permissions });
        setEditId(role.id);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        if (!window.confirm("Are you sure you want to delete this role?")) return;
        setRoles(roles.filter((r) => r.id !== id));
    };

    // 🎨 Inline styles (same style as Users component)
    const styles = {
        overlay: {
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.4)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
        },
        sidebar: {
            width: "400px",
            backgroundColor: "#fff",
            padding: "30px",
            borderRadius: "12px",
            boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            animation: "slideIn 0.3s ease",
        },
        input: {
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            fontSize: "14px",
            width: "100%",
        },
        checkboxLabel: {
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "14px",
            color: "#333",
        },
        buttonPrimary: {
            padding: "10px 18px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#007bff",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "bold",
        },
        buttonDanger: {
            padding: "10px 18px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#dc3545",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "bold",
        },
        buttonAdd: {
            backgroundColor: "#28a745",
            color: "#fff",
            padding: "10px 18px",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold",
        },
        table: {
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "20px",
        },
        th: {
            padding: "12px",
            backgroundColor: "#f2f2f2",
            textAlign: "left",
            borderBottom: "2px solid #ddd",
        },
        td: {
            padding: "10px",
            borderBottom: "1px solid #ddd",
        },
        actionButtons: {
            display: "flex",
            gap: "8px",
        },
    };

    return (
        <div style={{ padding: "20px" }}>
            <h1 style={{ marginBottom: "20px" }}>Roles Management</h1>

            {/* Add Role Button */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
                <button style={styles.buttonAdd} onClick={() => setShowForm(true)}>
                    + Add Role
                </button>
            </div>

            {/* Add/Edit Role Modal */}
            {showForm && (
                <div style={styles.overlay}>
                    <div style={styles.sidebar}>
                        <h3>{editId ? "Edit Role" : "Add New Role"}</h3>
                        <input
                            style={styles.input}
                            placeholder="Role Name"
                            value={formData.name}
                            onChange={handleChangeName}
                        />
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                            {Object.values(PERMISSIONS).map((perm) => (
                                <label key={perm} style={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={formData.permissions.includes(perm)}
                                        onChange={() => handlePermissionChange(perm)}
                                    />
                                    {perm}
                                </label>
                            ))}
                        </div>

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                            <button style={styles.buttonPrimary} onClick={handleSave}>
                                {editId ? "Update" : "Save"}
                            </button>
                            <button style={styles.buttonDanger} onClick={resetForm}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Roles Table */}
            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>Role Name</th>
                        <th style={styles.th}>Permissions</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {roles.length > 0 ? (
                        roles.map((r) => (
                            <tr key={r.id}>
                                <td style={styles.td}>{r.name}</td>
                                <td style={styles.td}>{r.permissions.join(", ")}</td>
                                <td style={styles.td}>
                                    <div style={styles.actionButtons}>
                                        <button style={styles.buttonPrimary} onClick={() => handleEdit(r)}>
                                            Edit
                                        </button>
                                        <button style={styles.buttonDanger} onClick={() => handleDelete(r.id)}>
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td style={styles.td} colSpan="3" align="center">
                                No roles found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Roles;
