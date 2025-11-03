import React, { createContext, useState, useEffect } from "react";
import axios from "axios";
import { ROLES } from "../constants/roles";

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
        if (currentUser) localStorage.setItem("currentUser", JSON.stringify(currentUser));
        else localStorage.removeItem("currentUser");
    }, [currentUser]);

    // ========================
    // STATE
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
    // API ENDPOINTS
    // ========================
    const API = {
        PERMISSIONS: "http://localhost:5000/api/permissions",
        USERS: "http://localhost:5000/api/users",
        ROLES: "http://localhost:5000/api/roles",
        PROJECTS: "http://localhost:5000/api/projects",
        TASKS: "http://localhost:5000/api/tasks",
        ACTIVITIES: "http://localhost:5000/api/activities",
        HUMAN_RESOURCES: "http://localhost:5000/api/human_resources",
        MATERIALS: "http://localhost:5000/api/materials",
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
            setProjects(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch projects:", err);
            setProjects([]);
        }
    };

    const fetchTasks = async () => {
        try {
            const res = await axios.get(API.TASKS);
            setTasks(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch tasks:", err);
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
            setPermissions(permissions.map(p => p.id === id ? res.data : p));
        } catch (err) {
            console.error("Failed to update permission:", err);
            setPermissions(permissions.map(p => p.id === id ? { ...p, permission_name: name } : p));
        }
    };

    const deletePermission = async (id) => {
        try {
            await axios.delete(`${API.PERMISSIONS}/${id}`);
            setPermissions(permissions.filter(p => p.id !== id));
        } catch (err) {
            console.error("Failed to delete permission:", err);
            setPermissions(permissions.filter(p => p.id !== id));
        }
    };

    // ========================
    // THEME & NOTIFICATIONS
    // ========================
    const toggleTheme = () => setTheme(prev => (prev === "light" ? "dark" : "light"));
    const toggleNotifications = () => setNotifications(prev => !prev);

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
                currentUser, setCurrentUser, logout,
                permissions, setPermissions, addPermission, updatePermission, deletePermission,
                users, setUsers,
                roles, setRoles,
                projects, setProjects,
                tasks, setTasks,
                activities, setActivities,
                humanResources, setHumanResources,
                materials, setMaterials,
                theme, toggleTheme,
                notifications, toggleNotifications,
                API,
                fetchUsers,
                fetchProjects,
                fetchTasks
            }}
        >
            {children}
        </DataContext.Provider>
    );

};
