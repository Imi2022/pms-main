import React, { useContext, useEffect, useState } from "react";
import { DataContext } from "../../context/DataContext";

function Activities() {
    const { projects } = useContext(DataContext);
    const [activities, setActivities] = useState([]);
    const [formData, setFormData] = useState({
        project_id: "",
        activity_name: "",
        start_date: "",
        end_date: "",
    });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);


    // Load activities from API
    useEffect(() => {
        fetch("http://localhost:5000/api/activities")
            .then((res) => res.json())
            .then((data) => setActivities(data))
            .catch((err) => console.error("Error fetching activities:", err));
    }, []);

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const addActivityHandler = async () => {
        if (!formData.project_id || !formData.activity_name || !formData.start_date || !formData.end_date)
            return alert("All fields are required!");

        try {
            const res = await fetch("http://localhost:5000/api/activities", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const newActivity = await res.json();
            if (newActivity.error) return alert(newActivity.error);

            setActivities([...activities, newActivity]);
            resetForm();
        } catch (err) {
            console.error("Error adding activity:", err);
        }
    };

    const editActivity = (activity) => {
        setFormData({
            project_id: activity.project_id,
            activity_name: activity.activity_name,
            start_date: activity.start_date?.split("T")[0],
            end_date: activity.end_date?.split("T")[0],
        });
        setEditId(activity.id);
        setShowForm(true);
    };

    const updateActivity = async () => {
        if (!formData.activity_name) return alert("Activity name required!");

        try {
            const res = await fetch(`http://localhost:5000/api/activities/${editId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const updated = await res.json();
            if (updated.error) return alert(updated.error);

            setActivities(activities.map((a) => (a.id === editId ? updated : a)));
            resetForm();
        } catch (err) {
            console.error("Error updating activity:", err);
        }
    };

    const deleteActivity = async (id) => {
        if (!window.confirm("Are you sure you want to delete this activity?")) return;

        try {
            const res = await fetch(`http://localhost:5000/api/activities/${id}`, { method: "DELETE" });
            const result = await res.json();
            if (result.error) return alert(result.error);

            setActivities(activities.filter((a) => a.id !== id));
        } catch (err) {
            console.error("Error deleting activity:", err);
        }
    };

    const resetForm = () => {
        setFormData({ project_id: "", activity_name: "", start_date: "", end_date: "" });
        setEditId(null);
        setShowForm(false);
    };

    // Styles
    const styles = {
        overlay: { position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
        sidebar: { width: "380px", backgroundColor: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 12px 30px rgba(0,0,0,0.25)", display: "flex", flexDirection: "column", gap: "15px", animation: "slideIn 0.3s ease" },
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

    // Helper to get project title from project_id
    const getProjectTitle = (project_id) => {
        const project = projects.find((p) => p.project_id === project_id);
        return project ? project.title : "-";
    };

    return (
        <div style={{ padding: "20px" }}>
            <span style={{ fontWeight: "bold", fontSize: "16px", padding: "0 8px", color: "black" }}>Activity Management</span>

            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
                <button style={styles.buttonAdd} onClick={() => setShowForm(true)}>+ Add Activity</button>
            </div>

            {showForm && (
                <div style={styles.overlay}>
                    <div style={styles.sidebar}>
                        <h3>{editId ? "Edit Activity" : "Add New Activity"}</h3>

                        <select
                            style={styles.select}
                            name="project_id"
                            value={formData.project_id}
                            onChange={handleChange}
                        >
                            <option value="">Select Project</option>
                            {projects.map((p) => (
                                <option key={p.project_id} value={p.project_id}>{p.title}</option>
                            ))}
                        </select>

                        <input style={styles.input} name="activity_name" placeholder="Activity Name" value={formData.activity_name} onChange={handleChange} />
                        <input style={styles.input} type="date" name="start_date" value={formData.start_date} onChange={handleChange} />
                        <input style={styles.input} type="date" name="end_date" value={formData.end_date} onChange={handleChange} />

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                            {editId ? (
                                <button style={styles.buttonPrimary} onClick={updateActivity}>Update</button>
                            ) : (
                                <button style={styles.buttonPrimary} onClick={addActivityHandler}>Save</button>
                            )}
                            <button style={styles.buttonDanger} onClick={resetForm}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>Project</th>
                        <th style={styles.th}>Activity</th>
                        <th style={styles.th}>Start Date</th>
                        <th style={styles.th}>End Date</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {activities.length > 0 ? (
                        activities.map((a) => (
                            <tr key={a.id}>
                                <td style={styles.td}>{getProjectTitle(a.project_id)}</td>
                                <td style={styles.td}>{a.activity_name}</td>
                                <td style={styles.td}>{a.start_date?.split("T")[0]}</td>
                                <td style={styles.td}>{a.end_date?.split("T")[0]}</td>
                                <td style={styles.td}>
                                    <div style={styles.actionButtons}>
                                        <button style={styles.buttonPrimary} onClick={() => editActivity(a)}>Edit</button>
                                        <button style={styles.buttonDanger} onClick={() => deleteActivity(a.id)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td style={styles.td} colSpan="5" align="left">No activities found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );


}

export default Activities;
