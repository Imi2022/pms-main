// src/App.jsx
import React, { useState, useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ProtectedRoute from "./components/ProtectedRoute";
import DocumentManagement from "./pages/DocumentManagement";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Users from "./pages/Users_Management/Users";
import Roles from "./pages/Users_Management/Roles";
import Permissions from "./pages/Users_Management/Permissions";
import Login from "./components/Login";

import Activity from "./pages/planning/Activity";
import Material from "./pages/planning/Resource/Material";
import HumanResource from "./pages/planning/Resource/Human_resource";

import { DataProvider, DataContext } from "./context/DataContext";
import { ROLES } from "./constants/roles";
import logo from "./images/logo.png";


import "./styles/app.css";

function AppWrapper() {
    return (
        <DataProvider>
            <App />
        </DataProvider>
    );
}

function App() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { currentUser, logout } = useContext(DataContext);

    const handleToggleSidebar = () => setIsSidebarOpen((prev) => !prev);

    return (
        <Router>
            <div className="container">
                {/* Left column: Logo + Sidebar */}
                {currentUser && (
                    <div className="layout-left">
                        <div className="logo-container">
                            <img src={logo} alt="Logo" />
                        </div>
                        <Sidebar isOpen={isSidebarOpen} />
                    </div>
                )}

                {/* Right column: Topbar + Main content */}
                <div className="main">
                    {currentUser && (
                        <Topbar
                            onToggleSidebar={handleToggleSidebar}
                            currentUser={currentUser}
                            logout={logout}
                        />
                    )}
                    <div className="content">
                        <Routes>
                            {/* Public route */}
                            <Route path="/login" element={<Login />} />

                            {/* Protected routes */}
                            <Route
                                path="/"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.USER]}>
                                        <Dashboard />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/projects"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.USER]}>
                                        <Projects />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/tasks"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.USER]}>
                                        <Tasks />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/planning/activity"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.USER]}>
                                        <Activity />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/planning/Resource/Material"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.USER]}>
                                        <Material />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/planning/Resource/human-resource"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.USER]}>
                                        <HumanResource />
                                    </ProtectedRoute>
                                }
                            />

                            <Route
                                path="/reports"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                                        <Reports />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/settings"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                                        <Settings />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/documents"
                                element={
                                    <ProtectedRoute>
                                        <DocumentManagement />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/users"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                                        <Users />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/roles"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                                        <Roles />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/permissions"
                                element={
                                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                                        <Permissions />
                                    </ProtectedRoute>
                                }
                            />

                            {/* Fallback */}
                            <Route path="*" element={<Navigate to={currentUser ? "/" : "/login"} replace />} />
                        </Routes>
                    </div>
                </div>
            </div>
        </Router>
    );
}

export default AppWrapper;
