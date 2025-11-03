import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import profilePic from "../images/prf.jpg";
import { DataContext } from "../context/DataContext";

function Topbar({ onToggleSidebar }) {
    const { currentUser, setCurrentUser } = useContext(DataContext);
    const [showDropdown, setShowDropdown] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications] = useState([
        "New task assigned",
        "Project deadline approaching",
        "User registered",
    ]);

    const navigate = useNavigate();

    const toggleDropdown = () => setShowDropdown(!showDropdown);
    const toggleNotifications = () => setShowNotifications(!showNotifications);

    const handleLogout = () => {
        setCurrentUser(null);
        navigate("/login");
    };

    return (
        <div className="topbar" style={{ display: "flex", justifyContent: "space-between", padding: "8px 16px", background: "#f9f9f9", alignItems: "center", borderBottom: "1px solid #ddd" }}>

            {/* Left: Sidebar Toggle + Title */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                    onClick={onToggleSidebar}
                    style={{
                        fontSize: "16px",
                        padding: "4px 6px",
                        borderRadius: "4px",
                        cursor: "pointer",
                        background: "#eee",
                        border: "none",
                    }}
                >
                    ☰
                </button>
                <span style={{ fontWeight: 500, fontSize: "16px", color: "black" }}>
                    <b> Ethiopia Artificial Intelligence  Institute Project Management System </b>
                </span>
            </div>

            {/* Right: Notifications + Profile */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                {/* Notifications */}
                <div style={{ position: "relative" }}>
                    <button
                        onClick={toggleNotifications}
                        style={{
                            fontSize: "16px",
                            padding: "2px 6px",
                            borderRadius: "50%",
                            background: "#eee",
                            border: "none",
                            cursor: "pointer",
                            position: "relative",
                        }}
                    >
                        🔔
                        {notifications.length > 0 && (
                            <span style={{
                                position: "absolute",
                                top: "-4px",
                                right: "-4px",
                                background: "red",
                                color: "white",
                                fontSize: "10px",
                                fontWeight: "bold",
                                borderRadius: "50%",
                                width: "16px",
                                height: "16px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}>
                                {notifications.length}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <div style={{
                            position: "absolute",
                            top: "110%",
                            right: 0,
                            background: "white",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            padding: "8px",
                            minWidth: "200px",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                            zIndex: 100,
                        }}>
                            {notifications.map((note, idx) => (
                                <div key={idx} style={{ padding: "4px 0", fontSize: "13px" }}>{note}</div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Profile */}
                {currentUser && (
                    <div onClick={toggleDropdown} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", position: "relative" }}>
                        <img src={profilePic} alt="Profile" style={{ width: "32px", height: "32px", borderRadius: "50%" }} />
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <span style={{ fontWeight: "500", fontSize: "14px" }}>{currentUser.name}</span>
                            <span style={{ fontSize: "11px", color: "#555" }}>{currentUser.roles?.join(", ")}</span>
                        </div>

                        {showDropdown && (
                            <div style={{
                                position: "absolute",
                                top: "110%",
                                right: 0,
                                background: "white",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                                zIndex: 100,
                                minWidth: "140px",
                            }}>
                                <button onClick={() => navigate("/settings")} style={{ width: "100%", padding: "6px" }}>Settings</button>
                                <button onClick={handleLogout} style={{ width: "100%", padding: "6px" }}>Logout</button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Topbar;
