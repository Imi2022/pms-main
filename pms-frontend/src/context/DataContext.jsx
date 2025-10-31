// src/context/DataContext.jsx
import React, { createContext, useState, useEffect } from "react";
import axios from "axios";
import { ROLES } from "../constants/roles";
import { PERMISSIONS } from "../constants/permissions";

export const DataContext = createContext();

export const DataProvider = ({ children }) => {
    // ========================
    // CURRENT LOGGED-IN USER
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
    // USERS STATE
    // ========================
    const [users, setUsers] = useState([
        { id: 1, name: "Abel", role: ROLES.PROJECT_MANAGER },
        { id: 2, name: "Marta", role: ROLES.TECHNICAL_MANAGER },
        { id: 3, name: "Liya", role: ROLES.USER },
        { id: 4, name: "Admin", role: ROLES.ADMIN },
    ]);

    // ========================
    // ROLES STATE
    // ========================
    const [roles, setRoles] = useState([
        { id: 1, name: ROLES.ADMIN, permissions: [PERMISSIONS.MANAGE_USERS, PERMISSIONS.VIEW_REPORTS] },
        { id: 2, name: ROLES.PROJECT_MANAGER, permissions: [PERMISSIONS.MANAGE_PROJECTS, PERMISSIONS.VIEW_TASKS] },
        { id: 3, name: ROLES.TECHNICAL_MANAGER, permissions: [PERMISSIONS.VIEW_TASKS] },
        { id: 4, name: ROLES.USER, permissions: [PERMISSIONS.VIEW_TASKS] },
    ]);

    // ========================
    // PERMISSIONS STATE
    // ========================
    const [permissions, setPermissions] = useState(Object.values(PERMISSIONS));

    // ========================
    // PROJECTS & TASKS
    // ========================
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);

    // ========================
    // SETTINGS STATE
    // ========================
    const [theme, setTheme] = useState(() => {
        const stored = localStorage.getItem("dashboardTheme");
        return stored ? stored : "light";
    });

    const [notifications, setNotifications] = useState(() => {
        const stored = localStorage.getItem("notifications");
        return stored ? JSON.parse(stored) : true;
    });

    const toggleTheme = () => setTheme(prev => (prev === "light" ? "dark" : "light"));
    const toggleNotifications = () => setNotifications(prev => !prev);

    // Sync theme & notifications with localStorage and apply theme
    useEffect(() => {
        localStorage.setItem("dashboardTheme", theme);
        document.body.style.backgroundColor = theme === "light" ? "#f0f2f5" : "#1a1a1a";
        document.body.style.color = theme === "light" ? "#000" : "#fff";
    }, [theme]);

    useEffect(() => {
        localStorage.setItem("notifications", JSON.stringify(notifications));
    }, [notifications]);

    // ========================
    // API ENDPOINTS
    // ========================
    const API = {
        PROJECTS: "http://localhost:5000/api/projects",
        TASKS: "http://localhost:5000/api/tasks",
        USERS: "http://localhost:5000/api/users",
        ROLES: "http://localhost:5000/api/roles",
        PERMISSIONS: "http://localhost:5000/api/permissions",
    };

    // ========================
    // LOAD FROM LOCAL STORAGE OR API
    // ========================
    useEffect(() => {
        const stored = {
            projects: localStorage.getItem("projects"),
            tasks: localStorage.getItem("tasks"),
            users: localStorage.getItem("users"),
            roles: localStorage.getItem("roles"),
        };

        if (stored.projects) setProjects(JSON.parse(stored.projects));
        if (stored.tasks) setTasks(JSON.parse(stored.tasks));
        if (stored.users) setUsers(JSON.parse(stored.users));
        if (stored.roles) setRoles(JSON.parse(stored.roles));

        fetchAll();
    }, []);

    // Auto-save to localStorage
    useEffect(() => { localStorage.setItem("projects", JSON.stringify(projects)); }, [projects]);
    useEffect(() => { localStorage.setItem("tasks", JSON.stringify(tasks)); }, [tasks]);
    useEffect(() => { localStorage.setItem("users", JSON.stringify(users)); }, [users]);
    useEffect(() => { localStorage.setItem("roles", JSON.stringify(roles)); }, [roles]);

    // ========================
    // API FETCH FUNCTIONS
    // ========================
    const fetchAll = async () => {
        await Promise.all([fetchProjects(), fetchTasks(), fetchUsers(), fetchRoles()]);
    };

    const fetchProjects = async () => {
        try {
            const res = await axios.get(API.PROJECTS);
            if (res.data.length) setProjects(res.data);
        } catch (err) {
            console.error("Failed to fetch projects:", err);
        }
    };

    const fetchTasks = async () => {
        try {
            const res = await axios.get(API.TASKS);
            if (res.data.length) setTasks(res.data);
        } catch (err) {
            console.error("Failed to fetch tasks:", err);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await axios.get(API.USERS);
            if (res.data.length) setUsers(res.data);
        } catch (err) {
            console.error("Failed to fetch users:", err);
        }
    };

    const fetchRoles = async () => {
        try {
            const res = await axios.get(API.ROLES);
            if (res.data.length) setRoles(res.data);
        } catch (err) {
            console.error("Failed to fetch roles:", err);
        }
    };

    // ========================
    // PROJECT ACTIONS
    // ========================
    const addProject = async (newProjectName) => {
        const newProject = { name: newProjectName };
        try {
            const res = await axios.post(API.PROJECTS, newProject);
            setProjects([...projects, res.data]);
        } catch (err) {
            console.error("Failed to add project:", err);
            setProjects([...projects, { id: Date.now(), name: newProjectName }]);
        }
    };

    // ========================
    // ROLE MANAGEMENT
    // ========================
    const addRole = (roleName, rolePermissions = []) => {
        const newRole = { id: Date.now(), name: roleName, permissions: rolePermissions };
        setRoles([...roles, newRole]);
    };

    const updateRole = (roleId, updatedData) => {
        setRoles(roles.map(r => (r.id === roleId ? { ...r, ...updatedData } : r)));
    };

    const deleteRole = (roleId) => {
        setRoles(roles.filter(r => r.id !== roleId));
    };

    // ========================
    // PERMISSION MANAGEMENT
    // ========================
    const assignPermission = (roleId, permission) => {
        setRoles(roles.map(r =>
            r.id === roleId && !r.permissions.includes(permission)
                ? { ...r, permissions: [...r.permissions, permission] }
                : r
        ));
    };

    const revokePermission = (roleId, permission) => {
        setRoles(roles.map(r =>
            r.id === roleId
                ? { ...r, permissions: r.permissions.filter(p => p !== permission) }
                : r
        ));
    };

    // ========================
    // RETURN CONTEXT
    // ========================
    return (
        <DataContext.Provider
            value={{
                currentUser,
                setCurrentUser,
                logout,
                users,
                setUsers,
                projects,
                setProjects,
                tasks,
                setTasks,
                roles,
                setRoles,
                permissions,
                setPermissions,
                addProject,
                addRole,
                updateRole,
                deleteRole,
                assignPermission,
                revokePermission,
                theme,
                toggleTheme,
                notifications,
                toggleNotifications,
            }}
        >
            {children}
        </DataContext.Provider>
    );
};
