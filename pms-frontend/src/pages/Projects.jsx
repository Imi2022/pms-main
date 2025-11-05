import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { DataContext } from "../context/DataContext";

const ROLES = {
    ADMIN: "Admin",
    PROJECT_MANAGER: "Project Manager",
    USER: "User"
};

function Projects() {
    const { projects, setProjects, tasks, users, currentUser } = useContext(DataContext);
    const [formData, setFormData] = useState({
        title: "",
        manager: "",  // stores user ID
        start_date: "",
        end_date: "",
    });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [viewProjectData, setViewProjectData] = useState(null);
    const navigate = useNavigate();
    const API_URL = "http://localhost:5000/api/projects";

    useEffect(() => { fetchProjects(); }, []);

    const fetchProjects = async () => {
        try {
            const res = await axios.get(API_URL);
            setProjects(res.data);
        } catch (err) { console.error("Failed to fetch projects:", err); }
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const addProject = async () => {
        if (!formData.title || !formData.manager) return alert("All fields are required!");
        try {
            const res = await axios.post(API_URL, { ...formData, created_by: currentUser.id });
            setProjects([...projects, res.data]);
            setFormData({ title: "", manager: "", start_date: "", end_date: "" });
            setShowForm(false);
        } catch (err) { console.error(err); }
    };

    const editProject = (project) => {
        setFormData({
            title: project.title,
            manager: project.manager || "",
            start_date: project.start_date ? project.start_date.split("T")[0] : "",
            end_date: project.end_date ? project.end_date.split("T")[0] : "",
        });
        setEditId(project.project_id);
        setShowForm(true);
    };

    const updateProject = async () => {
        try {
            const res = await axios.put(`${API_URL}/${editId}`, formData);
            setProjects(projects.map(p => (p.project_id === editId ? res.data : p)));
            setFormData({ title: "", manager: "", start_date: "", end_date: "" });
            setEditId(null);
            setShowForm(false);
        } catch (err) { console.error(err); }
    };

    const approveProject = async (id) => {
        if (currentUser.role !== ROLES.PROJECT_MANAGER) return alert("Only Project Managers can approve projects.");
        try {
            const res = await axios.post(`${API_URL}/${id}/approve`, { approved_by: currentUser.id });
            setProjects(projects.map(p => (p.project_id === id ? res.data : p)));
        } catch (err) { console.error(err); }
    };

    const deleteProject = async (id) => {
        if (!window.confirm("Are you sure you want to delete this project?")) return;
        try {
            await axios.delete(`${API_URL}/${id}`);
            setProjects(projects.filter(p => p.project_id !== id));
        } catch (err) { console.error(err); }
    };

    const viewProject = (project) => setViewProjectData(project);

    const formatDate = (isoString) => isoString ? isoString.split("T")[0] : "-";

    const styles = {
        overlay: { position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
        modal: { backgroundColor: "#fff", padding: "25px", borderRadius: "10px", width: "500px", maxHeight: "90vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.3)" },
        input: { padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px" },
        table: { width: "100%", borderCollapse: "collapse", marginTop: "10px" },
        th: { padding: "8px", backgroundColor: "#f4f4f4", textAlign: "left", borderBottom: "1px solid #ddd" },
        td: { padding: "8px", borderBottom: "1px solid #ddd", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", maxWidth: "150px" },
        button: { backgroundColor: "#007bff", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer" },
        secondaryButton: { backgroundColor: "#6c757d", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer" }
    };

    const projectTasks = viewProjectData
        ? tasks.filter(t => t.project_id === viewProjectData.project_id)
            .map(t => ({ ...t, assigned_name: users.find(u => u.id === t.assigned_to)?.name || "-" }))
        : [];

    return (
        <div style={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
                <span style={{ fontWeight: "bold", fontSize: "16px", padding: "0 8px", color: "black" }}>Lists Of Projects</span>
                <button style={styles.button} onClick={() => setShowForm(true)}>+ Add Project</button>
            </div>

            {/* Add/Edit Form */}
            {showForm && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3>{editId ? "Update Project" : "Register New Project"}</h3>
                        <input
                            style={styles.input}
                            name="title"
                            placeholder="Project Title"
                            value={formData.title}
                            onChange={handleChange}
                        />

                        {/* Manager Dropdown */}
                        <label>Project Manager:</label>
                        <select
                            name="manager"
                            style={styles.input}
                            value={formData.manager}
                            onChange={handleChange}
                        >
                            <option value="">Select a Manager</option>
                            {users.map((u) => (
                                <option key={u.id} value={u.id}>{u.name}</option>
                            ))}
                        </select>

                        <label>Start Date:</label>
                        <input style={styles.input} type="date" name="start_date" value={formData.start_date} onChange={handleChange} />
                        <label>End Date:</label>
                        <input style={styles.input} type="date" name="end_date" value={formData.end_date} onChange={handleChange} />

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                            {editId ? (
                                <button style={styles.button} onClick={updateProject}>Update</button>
                            ) : (
                                <button style={styles.button} onClick={addProject}>Add</button>
                            )}
                            <button style={styles.secondaryButton} onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Project View Modal */}
            {viewProjectData && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3>Project Details</h3>
                        <p><strong>Title:</strong> {viewProjectData.title}</p>
                        <p><strong>Manager:</strong> {users.find(u => u.id === viewProjectData.manager)?.name || "-"}</p>
                        <p><strong>Status:</strong> {viewProjectData.status || "-"}</p>
                        <p><strong>Start Date:</strong> {formatDate(viewProjectData.start_date)}</p>
                        <p><strong>End Date:</strong> {formatDate(viewProjectData.end_date)}</p>

                        {currentUser.role === ROLES.PROJECT_MANAGER && viewProjectData.status === "pending" && (
                            <button style={{ ...styles.button, marginTop: "8px" }} onClick={() => approveProject(viewProjectData.project_id)}>Approve Project</button>
                        )}

                        <h4>Tasks for this project:</h4>
                        {projectTasks.length > 0 ? (
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>Task</th>
                                        <th style={styles.th}>Assigned To</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {projectTasks.map(t => (
                                        <tr key={t.task_id}>
                                            <td style={styles.td}>{t.title}</td>
                                            <td style={styles.td}>{t.assigned_name}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : <p>No tasks assigned to this project.</p>}

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "15px" }}>
                            <button style={styles.button} onClick={() => navigate(`/tasks?project_id=${viewProjectData.project_id}`)}>+ Add Task</button>
                            <button style={styles.button} onClick={() => navigate(`//projects/${viewProjectData.project_id}`)}>+ Details</button>
                            <button style={styles.secondaryButton} onClick={() => setViewProjectData(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Projects Table */}
            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>Title</th>
                        <th style={styles.th}>Manager</th>
                        <th style={styles.th}>Status</th>
                        <th style={styles.th}>Start Date</th>
                        <th style={styles.th}>End Date</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {projects.length > 0 ? projects.map(p => (
                        <tr key={p.project_id}>
                            <td style={styles.td}>{p.title}</td>
                            <td style={styles.td}>{users.find(u => u.id === p.manager)?.name || "-"}</td>
                            <td style={styles.td}>{p.status || "-"}</td>
                            <td style={styles.td}>{formatDate(p.start_date)}</td>
                            <td style={styles.td}>{formatDate(p.end_date)}</td>
                            <td style={styles.td}>
                                <button style={styles.button} onClick={() => editProject(p)}>Edit</button>
                                <button style={{ ...styles.button, backgroundColor: "#dc3545", marginLeft: "6px" }} onClick={() => deleteProject(p.project_id)}>Delete</button>
                                <button style={{ ...styles.button, backgroundColor: "#17a2b8", marginLeft: "6px" }} onClick={() => viewProject(p)}>View</button>
                            </td>
                        </tr>
                    )) : (
                        <tr><td colSpan="6" style={{ textAlign: "left", padding: "12px" }}>No projects available</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Projects;
