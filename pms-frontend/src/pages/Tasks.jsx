import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import { DataContext } from "../context/DataContext";

const ROLES = {
    ADMIN: "Admin",
    PROJECT_MANAGER: "Project Manager",
    USER: "User",
};

function Tasks() {
    const { users, projects, currentUser } = useContext(DataContext);
    const [tasks, setTasks] = useState([]);
    const [taskData, setTaskData] = useState({
        title: "",
        project_id: "",
        assigned_to: "",
        status: "todo",
    });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [filteredProject, setFilteredProject] = useState(null);

    const location = useLocation();
    const API_URL = "http://localhost:5000/api/tasks";

    // Fetch all tasks
    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await axios.get(API_URL);
            setTasks(res.data);
        } catch (err) {
            console.error("Failed to fetch tasks:", err);
        }
    };

    // Filter tasks by project from URL query
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const projectId = params.get("project_id");

        if (projectId && projects.length > 0) {
            const selectedProject = projects.find(
                (p) => String(p.project_id) === String(projectId)
            );
            if (selectedProject) {
                setFilteredProject(selectedProject.project_id);
                setTaskData((prev) => ({
                    ...prev,
                    project_id: selectedProject.project_id,
                }));
            }
        }
    }, [location.search, projects]);

    const handleChange = (e) => {
        setTaskData({ ...taskData, [e.target.name]: e.target.value });
    };

    // Create task
    const addTask = async () => {
        if (![ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role)) {
            return alert("You are not allowed to add tasks.");
        }
        if (!taskData.title || !taskData.project_id || !taskData.assigned_to) {
            return alert("Title, Project, and Assigned To are required!");
        }
        try {
            const res = await axios.post(API_URL, taskData);
            setTasks([...tasks, res.data]);
            setTaskData({
                title: "",
                project_id: filteredProject || "",
                assigned_to: "",
                status: "todo",
            });
            setShowForm(false);
            setEditId(null);
        } catch (err) {
            console.error("Failed to add task:", err);
        }
    };

    // Edit existing task
    const editTask = (task) => {
        if (![ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role)) {
            return alert("You are not allowed to edit tasks.");
        }
        setTaskData({
            title: task.title,
            project_id: task.project_id,
            assigned_to: task.assigned_to,
            status: task.status,
        });
        setEditId(task.task_id);
        setShowForm(true);
    };

    // Update task
    const updateTask = async () => {
        try {
            const res = await axios.put(`${API_URL}/${editId}`, taskData);
            setTasks(tasks.map((t) => (t.task_id === editId ? res.data : t)));
            setTaskData({
                title: "",
                project_id: filteredProject || "",
                assigned_to: "",
                status: "todo",
            });
            setEditId(null);
            setShowForm(false);
        } catch (err) {
            console.error("Failed to update task:", err);
        }
    };

    // Delete task
    const deleteTask = async (id) => {
        if (![ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role)) {
            return alert("You are not allowed to delete tasks.");
        }
        if (!window.confirm("Delete this task?")) return;
        try {
            await axios.delete(`${API_URL}/${id}`);
            setTasks(tasks.filter((t) => t.task_id !== id));
        } catch (err) {
            console.error("Failed to delete task:", err);
        }
    };

    // Filter visible tasks
    const visibleTasks = tasks.filter((t) =>
        [ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role)
            ? filteredProject
                ? t.project_id === Number(filteredProject)
                : true
            : t.assigned_to === currentUser.id &&
            (!filteredProject || t.project_id === Number(filteredProject))
    );

    // Inline styles
    const styles = {
        buttonPrimary: {
            padding: "8px 16px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#4CAF50",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "bold",
        },
        buttonDanger: {
            padding: "8px 16px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#f44336",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "bold",
        },
        table: {
            width: "100%",
            borderCollapse: "collapse",
            backgroundColor: "#fff",
            borderRadius: "10px",
            overflow: "hidden",
        },
        th: {
            padding: "10px",
            backgroundColor: "#f4f4f4",
            textAlign: "left",
        },
        td: {
            padding: "10px",
            borderTop: "1px solid #ddd",
        },
        modal: {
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
        modalContent: {
            backgroundColor: "#fff",
            padding: "25px",
            borderRadius: "10px",
            width: "350px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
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
        actionButtons: {
            display: "flex",
            gap: "8px",
        },
    };

    return (
        <div style={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "13px" }}>
                <h1>
                    Tasks{" "}
                    {filteredProject
                        ? `for "${projects.find((p) => p.project_id === filteredProject)?.title}"`
                        : ""}
                </h1>

                {[ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(currentUser.role) && (
                    <button style={styles.buttonPrimary} onClick={() => setShowForm(true)}>
                        + Add Task
                    </button>
                )}
            </div>

            {showForm && (
                <div style={styles.modal}>
                    <div style={styles.modalContent}>
                        <h3>{editId ? "Update Task" : "Add New Task"}</h3>

                        <input
                            style={styles.input}
                            name="title"
                            placeholder="Task Title"
                            value={taskData.title}
                            onChange={handleChange}
                        />

                        <select
                            style={styles.select}
                            name="project_id"
                            value={taskData.project_id}
                            onChange={handleChange}
                            disabled={!!filteredProject}
                        >
                            <option value="">Select Project</option>
                            {projects.map((p) => (
                                <option key={p.project_id} value={p.project_id}>
                                    {p.title}
                                </option>
                            ))}
                        </select>

                        <select
                            style={styles.select}
                            name="assigned_to"
                            value={taskData.assigned_to}
                            onChange={handleChange}
                        >
                            <option value="">Assign to user</option>
                            {users.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.name} ({u.role})
                                </option>
                            ))}
                        </select>

                        <select
                            style={styles.select}
                            name="status"
                            value={taskData.status}
                            onChange={handleChange}
                        >
                            <option value="todo">Todo</option>
                            <option value="inprogress">In Progress</option>
                            <option value="done">Done</option>
                        </select>

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                            {editId ? (
                                <button style={styles.buttonPrimary} onClick={updateTask}>
                                    Update
                                </button>
                            ) : (
                                <button style={styles.buttonPrimary} onClick={addTask}>
                                    Add
                                </button>
                            )}
                            <button
                                style={styles.buttonDanger}
                                onClick={() => {
                                    setShowForm(false);
                                    setEditId(null);
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>Title</th>
                        <th style={styles.th}>Project</th>
                        <th style={styles.th}>Assigned To</th>
                        <th style={styles.th}>Status</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {visibleTasks.length > 0 ? (
                        visibleTasks.map((t) => {
                            const user = users.find((u) => u.id === Number(t.assigned_to));
                            const project = projects.find(
                                (p) => p.project_id === Number(t.project_id)
                            );
                            return (
                                <tr key={t.task_id}>
                                    <td style={styles.td}>{t.title}</td>
                                    <td style={styles.td}>{project?.title}</td>
                                    <td style={styles.td}>
                                        {user ? `${user.name} (${user.role})` : ""}
                                    </td>
                                    <td style={styles.td}>{t.status}</td>
                                    <td style={styles.td}>
                                        <div style={styles.actionButtons}>
                                            <button
                                                style={styles.buttonPrimary}
                                                onClick={() => editTask(t)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                style={styles.buttonDanger}
                                                onClick={() => deleteTask(t.task_id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan="5" style={{ textAlign: "left", padding: "15px" }}>
                                No tasks {filteredProject ? "for this project" : "available"}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Tasks;
