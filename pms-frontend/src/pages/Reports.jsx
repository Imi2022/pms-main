// src/pages/Reports.jsx
import React, { useContext, useState } from "react";
import { DataContext } from "../context/DataContext";
import jsPDF from "jspdf";

function Reports() {
    const { projects, tasks, users } = useContext(DataContext);

    // Filter states
    const [selectedProject, setSelectedProject] = useState("");
    const [selectedTaskStatus, setSelectedTaskStatus] = useState("");
    const [selectedUser, setSelectedUser] = useState("");

    // Filtered data
    const filteredTasks = tasks.filter(
        (t) =>
            (selectedProject === "" || t.project === selectedProject) &&
            (selectedTaskStatus === "" || t.status === selectedTaskStatus)
    );

    const filteredUsers = users.filter(
        (u) => selectedUser === "" || u.name === selectedUser
    );

    // Generate PDF report
    const handleDownloadPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text("Project Management Reports", 20, 20);

        // Project Summary
        doc.setFontSize(14);
        doc.text("Project Summary Report", 20, 40);
        projects
            .filter((p) => selectedProject === "" || p.name === selectedProject)
            .forEach((p, i) => {
                doc.text(`${i + 1}. ${p.name}`, 25, 50 + i * 10);
            });

        // Task Completion
        doc.text("Task Completion Report", 20, 60 + projects.length * 10);
        filteredTasks.forEach((t, i) => {
            doc.text(
                `${i + 1}. ${t.name} - ${t.status || "Pending"} - Project: ${t.project || "N/A"}`,
                25,
                70 + projects.length * 10 + i * 10
            );
        });

        // User Performance
        doc.text("User Performance Report", 20, 80 + (projects.length + filteredTasks.length) * 10);
        filteredUsers.forEach((u, i) => {
            doc.text(`${i + 1}. ${u.name} - Role: ${u.role}`, 25, 90 + (projects.length + filteredTasks.length) * 10 + i * 10);
        });

        doc.save("Filtered_Project_Reports.pdf");
    };

    return (
        <div style={styles.container}>
            <h2>Reports</h2>
            <p>Filter and generate project performance, task completion, and user activity reports.</p>

            <div style={styles.filters}>
                <select value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)} style={styles.select}>
                    <option value="">All Projects</option>
                    {projects.map((p) => (
                        <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                </select>

                <select value={selectedTaskStatus} onChange={(e) => setSelectedTaskStatus(e.target.value)} style={styles.select}>
                    <option value="">All Task Status</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>

                <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)} style={styles.select}>
                    <option value="">All Users</option>
                    {users.map((u) => (
                        <option key={u.id} value={u.name}>{u.name}</option>
                    ))}
                </select>
            </div>

            <div style={styles.reportBox}>
                <h3>Project Summary Report</h3>
                <ul>
                    {projects
                        .filter((p) => selectedProject === "" || p.name === selectedProject)
                        .map((p) => (
                            <li key={p.id}>{p.name}</li>
                        ))}
                </ul>
            </div>

            <div style={styles.reportBox}>
                <h3>Task Completion Report</h3>
                <ul>
                    {filteredTasks.map((t) => (
                        <li key={t.id}>{t.name} - {t.status || "Pending"} - Project: {t.project || "N/A"}</li>
                    ))}
                </ul>
            </div>

            <div style={styles.reportBox}>
                <h3>User Performance Report</h3>
                <ul>
                    {filteredUsers.map((u) => (
                        <li key={u.id}>{u.name} - Role: {u.role}</li>
                    ))}
                </ul>
            </div>

            <button style={styles.button} onClick={handleDownloadPDF}>Download Report (PDF)</button>
        </div>
    );
}

const styles = {
    container: { padding: "20px" },
    filters: { display: "flex", gap: "10px", marginBottom: "20px" },
    select: { padding: "8px", borderRadius: "6px", border: "1px solid #ccc" },
    reportBox: { marginBottom: "20px", padding: "15px", border: "1px solid #ccc", borderRadius: "6px", backgroundColor: "#f9f9f9" },
    button: { padding: "10px 20px", backgroundColor: "#007bff", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" },
};

export default Reports;
