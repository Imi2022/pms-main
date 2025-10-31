import React, { useContext, useState } from "react";
import { DataContext } from "../../context/DataContext";

function Permissions() {
    const { permissions, setPermissions } = useContext(DataContext);
    const [formData, setFormData] = useState({ name: "" });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, name: e.target.value });

    const resetForm = () => {
        setFormData({ name: "" });
        setEditId(null);
        setShowForm(false);
    };

    const handleSave = () => {
        if (!formData.name.trim()) return alert("Permission name is required!");

        if (editId) {
            setPermissions(
                permissions.map((p) => (p.id === editId ? { ...p, name: formData.name } : p))
            );
        } else {
            const exists = permissions.some(
                (p) => p.name.toLowerCase() === formData.name.toLowerCase()
            );
            if (exists) return alert("Permission already exists!");
            setPermissions([...permissions, { id: Date.now(), name: formData.name }]);
        }

        resetForm();
    };

    const handleEdit = (perm) => {
        setFormData({ name: perm.name });
        setEditId(perm.id);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        if (!window.confirm("Are you sure you want to delete this permission?")) return;
        setPermissions(permissions.filter((p) => p.id !== id));
    };

    // 🎨 Inline styles like Users component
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
            width: "380px",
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
            justifyContent: "center",
        },
    };

    return (
        <div style={{ padding: "20px" }}>
            <h1 style={{ marginBottom: "20px" }}>Permissions Management</h1>

            {/* Add Permission Button */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
                <button style={styles.buttonAdd} onClick={() => setShowForm(true)}>
                    + Add Permission
                </button>
            </div>

            {/* Add/Edit Permission Modal */}
            {showForm && (
                <div style={styles.overlay}>
                    <div style={styles.sidebar}>
                        <h3>{editId ? "Edit Permission" : "Add New Permission"}</h3>
                        <input
                            style={styles.input}
                            placeholder="Permission Name"
                            value={formData.name}
                            onChange={handleChange}
                        />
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

            {/* Permissions Table */}
            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>Permission Name</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {permissions.length > 0 ? (
                        permissions.map((p) => (
                            <tr key={p.id}>
                                <td style={styles.td}>{p.name}</td>
                                <td style={styles.td}>
                                    <div style={styles.actionButtons}>
                                        <button style={styles.buttonPrimary} onClick={() => handleEdit(p)}>
                                            Edit
                                        </button>
                                        <button style={styles.buttonDanger} onClick={() => handleDelete(p.id)}>
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td style={styles.td} colSpan="2" align="center">
                                No permissions found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Permissions;
