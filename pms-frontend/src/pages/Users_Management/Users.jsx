import React, { useContext, useEffect, useState } from "react";
import { DataContext } from "../../context/DataContext";


function Users() {
    const { users, setUsers, roles } = useContext(DataContext);
    const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "" });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    // Load users from backend
    useEffect(() => {
        fetch("http://localhost:5000/api/users")
            .then((res) => res.json())
            .then((data) => setUsers(data))
            .catch((err) => console.error("Error fetching users:", err));
    }, [setUsers]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    // ✅ Add new user
    const addUser = async () => {
        if (!formData.name || !formData.email || !formData.password || !formData.role)
            return alert("All fields are required!");

        try {
            const res = await fetch("http://localhost:5000/api/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const newUser = await res.json();

            if (newUser.error) return alert(newUser.error);

            setUsers([...users, newUser]);
            resetForm();
        } catch (err) {
            console.error("Error adding user:", err);
        }
    };

    // ✅ Delete user
    const deleteUser = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;

        try {
            const res = await fetch(`http://localhost:5000/api/users/${id}`, { method: "DELETE" });
            const result = await res.json();

            if (result.error) return alert(result.error);

            setUsers(users.filter((u) => u.id !== id));
        } catch (err) {
            console.error("Error deleting user:", err);
        }
    };

    // ✅ Edit user
    const editUser = (user) => {
        setFormData({
            name: user.name,
            email: user.email,
            password: "",
            role: user.role,
        });
        setEditId(user.id);
        setShowForm(true);
    };

    // ✅ Update user
    const updateUser = async () => {
        if (!formData.name || !formData.email || !formData.role)
            return alert("Name, email, and role are required!");

        try {
            const res = await fetch(`http://localhost:5000/api/users/${editId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const updated = await res.json();

            if (updated.error) return alert(updated.error);

            setUsers(users.map((u) => (u.id === editId ? updated : u)));
            resetForm();
        } catch (err) {
            console.error("Error updating user:", err);
        }
    };

    // ✅ Reset form
    const resetForm = () => {
        setFormData({ name: "", email: "", password: "", role: "" });
        setEditId(null);
        setShowForm(false);
    };

    // 🎨 Styles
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
        },
        select: {
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            fontSize: "14px",
            backgroundColor: "#fff",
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
            <h1 style={{ marginBottom: "20px" }}>User Management</h1>

            {/* Add User Button */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
                <button style={styles.buttonAdd} onClick={() => setShowForm(true)}>
                    + Add User
                </button>
            </div>

            {/* Add/Edit User Modal */}
            {showForm && (
                <div style={styles.overlay}>
                    <div style={styles.sidebar}>
                        <h3>{editId ? "Edit User" : "Add New User"}</h3>
                        <input
                            style={styles.input}
                            name="name"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={handleChange}
                        />
                        <input
                            style={styles.input}
                            name="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={handleChange}
                        />
                        <input
                            style={styles.input}
                            type="password"
                            name="password"
                            placeholder={editId ? "New Password (optional)" : "Password"}
                            value={formData.password}
                            onChange={handleChange}
                        />
                        <select
                            style={styles.select}
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                        >
                            <option value="">Select Role</option>
                            {roles.map((r) => (
                                <option key={r.id} value={r.name}>
                                    {r.name}
                                </option>
                            ))}
                        </select>

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                            {editId ? (
                                <button style={styles.buttonPrimary} onClick={updateUser}>
                                    Update
                                </button>
                            ) : (
                                <button style={styles.buttonPrimary} onClick={addUser}>
                                    Save
                                </button>
                            )}
                            <button style={styles.buttonDanger} onClick={resetForm}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Users Table */}
            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>Name</th>
                        <th style={styles.th}>Email</th>
                        <th style={styles.th}>Role</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.length > 0 ? (
                        users.map((u) => (
                            <tr key={u.id}>
                                <td style={styles.td}>{u.name}</td>
                                <td style={styles.td}>{u.email}</td>
                                <td style={styles.td}>{u.role}</td>
                                <td style={styles.td}>
                                    <div style={styles.actionButtons}>
                                        <button
                                            style={styles.buttonPrimary}
                                            onClick={() => editUser(u)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            style={styles.buttonDanger}
                                            onClick={() => deleteUser(u.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td style={styles.td} colSpan="4" align="center">
                                No users found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Users;
