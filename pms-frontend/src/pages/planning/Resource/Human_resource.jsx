import React, { useState, useEffect, useContext } from "react";
import { DataContext } from "../../../context/DataContext";

function HumanResource() {
    const { currentUser } = useContext(DataContext);

    const [resources, setResources] = useState([]);
    const [activities, setActivities] = useState([]); // <-- new state for activities
    const [formData, setFormData] = useState({
        activity_id: "",
        gender: "",
        amount: "",
        experience: "",
    });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    // ---------------------------
    // Fetch resources and activities
    // ---------------------------
    useEffect(() => {
        fetch("http://localhost:5000/api/human_resources")
            .then((res) => res.json())
            .then((data) => setResources(data))
            .catch((err) => console.error(err));

        fetch("http://localhost:5000/api/activities")
            .then((res) => res.json())
            .then((data) => setActivities(data))
            .catch((err) => console.error(err));
    }, []);

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const resetForm = () => {
        setFormData({ activity_id: "", gender: "", amount: "", experience: "" });
        setEditId(null);
        setShowForm(false);
    };

    const addResource = async () => {
        if (!formData.activity_id || !formData.gender || !formData.amount)
            return alert("Activity, Gender, and Amount are required!");
        try {
            const res = await fetch("http://localhost:5000/api/human_resources", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (data.error) return alert(data.error);
            setResources([...resources, data]);
            resetForm();
        } catch (err) {
            console.error(err);
        }
    };

    const updateResource = async () => {
        try {
            const res = await fetch(
                `http://localhost:5000/api/human_resources/${editId}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData),
                }
            );
            const data = await res.json();
            if (data.error) return alert(data.error);
            setResources(resources.map((r) => (r.id === editId ? data : r)));
            resetForm();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteResource = async (id) => {
        if (!window.confirm("Delete this record?")) return;
        try {
            await fetch(`http://localhost:5000/api/human_resources/${id}`, { method: "DELETE" });
            setResources(resources.filter((r) => r.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const editResource = (r) => {
        setFormData({
            activity_id: r.activity_id,
            gender: r.gender,
            amount: r.amount,
            experience: r.experience,
        });
        setEditId(r.id);
        setShowForm(true);
    };

    // ---------------------------
    // Styles
    // ---------------------------
    const styles = {
        overlay: { position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
        sidebar: { width: "380px", backgroundColor: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 12px 30px rgba(0,0,0,0.25)", display: "flex", flexDirection: "column", gap: "15px" },
        input: { padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px" },
        select: { padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px", backgroundColor: "#fff" },
        buttonPrimary: { padding: "10px 18px", borderRadius: "6px", border: "none", backgroundColor: "#007bff", color: "#fff", cursor: "pointer", fontWeight: "bold" },
        buttonDanger: { padding: "10px 18px", borderRadius: "6px", border: "none", backgroundColor: "#dc3545", color: "#fff", cursor: "pointer", fontWeight: "bold" },
        buttonAdd: { backgroundColor: "#28a745", color: "#fff", padding: "10px 18px", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" },
        table: { width: "100%", borderCollapse: "collapse", marginTop: "20px" },
        th: { padding: "12px", backgroundColor: "#f2f2f2", textAlign: "left", borderBottom: "2px solid #ddd" },
        td: { padding: "10px", borderBottom: "1px solid #ddd" },
        actionButtons: { display: "flex", gap: "8px" },
    };

    return (
        <div style={{ padding: "20px" }}>
            <span style={{ fontWeight: "bold", fontSize: "16px", padding: "0 8px", color: "black" }}>Human Resource Management</span>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button style={styles.buttonAdd} onClick={() => setShowForm(true)}>+ Add Resource</button>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div style={styles.overlay}>
                    <div style={styles.sidebar}>
                        <h3>{editId ? "Edit Human Resource" : "Add New Human Resource"}</h3>

                        {/* Activity dropdown */}
                        <select name="activity_id" value={formData.activity_id} onChange={handleChange} style={styles.select}>
                            <option value="">Select Activity</option>
                            {activities.map((a) => (
                                <option key={a.id} value={a.id}>{a.activity_name}</option>
                            ))}
                        </select>

                        <select name="gender" value={formData.gender} onChange={handleChange} style={styles.select}>
                            <option value="">Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>

                        <input style={styles.input} type="number" name="amount" placeholder="Amount" value={formData.amount} onChange={handleChange} />
                        <input style={styles.input} name="experience" placeholder="Experience" value={formData.experience} onChange={handleChange} />

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                            {editId ? (
                                <button style={styles.buttonPrimary} onClick={updateResource}>Update</button>
                            ) : (
                                <button style={styles.buttonPrimary} onClick={addResource}>Save</button>
                            )}
                            <button style={styles.buttonDanger} onClick={resetForm}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Table */}
            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>Activity</th>
                        <th style={styles.th}>Gender</th>
                        <th style={styles.th}>Amount</th>
                        <th style={styles.th}>Experience</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {resources.length > 0 ? (
                        resources.map((r) => (
                            <tr key={r.id}>
                                <td style={styles.td}>{activities.find(a => a.id === r.activity_id)?.activity_name || "Unknown"}</td>
                                <td style={styles.td}>{r.gender}</td>
                                <td style={styles.td}>{r.amount}</td>
                                <td style={styles.td}>{r.experience}</td>
                                <td style={styles.td}>
                                    <div style={styles.actionButtons}>
                                        <button style={styles.buttonPrimary} onClick={() => editResource(r)}>Edit</button>
                                        <button style={styles.buttonDanger} onClick={() => deleteResource(r.id)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5" style={styles.td} align="left">No human resources found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default HumanResource;
