// ============================
// DataContext.jsx
// ============================
import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

export const DataContext = createContext();

export const DataProvider = ({ children }) => {
    // ========================
    // CURRENT USER
    // ========================
    const [currentUser, setCurrentUser] = useState(() => {
        const storedUser = localStorage.getItem("currentUser");
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const logout = () => setCurrentUser(null);

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem("currentUser", JSON.stringify(currentUser));
        } else {
            localStorage.removeItem("currentUser");
        }
    }, [currentUser]);

    // ========================
    // STATES
    // ========================
    const [permissions, setPermissions] = useState([]);
    const [roles, setRoles] = useState([]);
    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [activities, setActivities] = useState([]);
    const [humanResources, setHumanResources] = useState([]);
    const [materials, setMaterials] = useState([]);
    const [theme, setTheme] = useState(() => localStorage.getItem("dashboardTheme") || "light");
    const [notifications, setNotifications] = useState(() => JSON.parse(localStorage.getItem("notifications")) || true);

    // ========================
    // BASE URL & API ROUTES
    // ========================
    const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

    const API = {
        PERMISSIONS: `${BASE_URL}/api/permissions`,
        USERS: `${BASE_URL}/api/users`,
        ROLES: `${BASE_URL}/api/roles`,
        PROJECTS: `${BASE_URL}/api/projects`,
        TASKS: `${BASE_URL}/api/tasks`,
        ACTIVITIES: `${BASE_URL}/api/activities`,
        HUMAN_RESOURCES: `${BASE_URL}/api/human_resources`,
        MATERIALS: `${BASE_URL}/api/materials`,
        REPORTS: `${BASE_URL}/api/reports`,
    };

    // ========================
    // FETCH FUNCTIONS
    // ========================
    const fetchPermissions = async () => {
        try {
            const res = await axios.get(API.PERMISSIONS);
            setPermissions(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch permissions:", err);
            setPermissions([]);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await axios.get(API.USERS);
            setUsers(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch users:", err);
            setUsers([]);
        }
    };

    const fetchProjects = async () => {
        try {
            const res = await axios.get(API.PROJECTS);
            console.log("✅ Projects loaded:", res.data);
            setProjects(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("❌ Failed to fetch projects:", err);
            setProjects([]);
        }
    };

    const fetchActivities = async () => {
        try {
            const res = await axios.get(API.ACTIVITIES);
            console.log("✅ Activities loaded:", res.data);
            setActivities(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("❌ Failed to fetch activities:", err);
            setActivities([]);
        }
    };

    const fetchTasks = async () => {
        try {
            const res = await axios.get(API.TASKS);
            setTasks(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("❌ Failed to fetch tasks:", err);
            setTasks([]);
        }
    };

    // ========================
    // INITIAL FETCH ON LOAD
    // ========================
    useEffect(() => {
        fetchPermissions();
        fetchUsers();
        fetchProjects();
        fetchActivities(); // ✅ fixed missing fetch
        fetchTasks();
    }, []);

    // ========================
    // PERMISSION ACTIONS
    // ========================
    const addPermission = async (name) => {
        try {
            const res = await axios.post(API.PERMISSIONS, { name });
            setPermissions([...permissions, res.data]);
        } catch (err) {
            console.error("Failed to add permission:", err);
            setPermissions([...permissions, { id: Date.now(), permission_name: name }]);
        }
    };

    const updatePermission = async (id, name) => {
        try {
            const res = await axios.put(`${API.PERMISSIONS}/${id}`, { name });
            setPermissions(permissions.map((p) => (p.id === id ? res.data : p)));
        } catch (err) {
            console.error("Failed to update permission:", err);
        }
    };

    const deletePermission = async (id) => {
        try {
            await axios.delete(`${API.PERMISSIONS}/${id}`);
            setPermissions(permissions.filter((p) => p.id !== id));
        } catch (err) {
            console.error("Failed to delete permission:", err);
        }
    };

    // ========================
    // THEME & NOTIFICATIONS
    // ========================
    const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));
    const toggleNotifications = () => setNotifications((prev) => !prev);

    useEffect(() => {
        localStorage.setItem("dashboardTheme", theme);
        document.body.style.backgroundColor = theme === "light" ? "#f0f2f5" : "#1a1a1a";
        document.body.style.color = theme === "light" ? "#000" : "#fff";
    }, [theme]);

    useEffect(() => {
        localStorage.setItem("notifications", JSON.stringify(notifications));
    }, [notifications]);

    // ========================
    // RETURN CONTEXT
    // ========================
    return (
        <DataContext.Provider
            value={{
                // Auth
                currentUser,
                setCurrentUser,
                logout,
                // Core Data
                permissions,
                addPermission,
                updatePermission,
                deletePermission,
                users,
                setUsers,
                roles,
                setRoles,
                projects,
                setProjects,
                tasks,
                setTasks,
                activities,
                setActivities,
                humanResources,
                setHumanResources,
                materials,
                setMaterials,
                // UI
                theme,
                toggleTheme,
                notifications,
                toggleNotifications,
                // API
                API,
                // Fetchers
                fetchUsers,
                fetchProjects,
                fetchActivities,
                fetchTasks,
            }}
        >
            {children}
        </DataContext.Provider>
    );
};
