// src/components/Topbar.jsx
import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import profilePic from "../images/prf.jpg"; // adjust path if needed
import { DataContext } from "../context/DataContext";

function Topbar({ onToggleSidebar }) {
    const { currentUser, setCurrentUser } = useContext(DataContext);
    const [showDropdown, setShowDropdown] = useState(false);
    const [notifications, setNotifications] = useState([
        "New task assigned",
        "Project deadline approaching",
        "User registered",
    ]);

    const navigate = useNavigate();

    const toggleDropdown = () => setShowDropdown(!showDropdown);

    const handleLogout = () => {
        setCurrentUser(null); // remove logged-in user
        navigate("/login"); // redirect to login page
    };

    const handleNotificationClick = () => {
        alert(notifications.join("\n"));
    };

    return (
        <div className="topbar">
            <div className="topbar-left">
                <button className="toggle-btn" onClick={onToggleSidebar}>
                    ☰
                </button>
                <span
                    style={{
                        fontWeight: "bold",
                        fontSize: "16px",
                        padding: "0 8px",
                        color: "black",
                    }}
                >
                    Ethiopia Artificial Intelligence Institute Project Management System
                </span>
            </div>

            <div className="topbar-right">
                <button className="notification-btn" onClick={handleNotificationClick}>
                    🔔 {notifications.length}
                </button>

                {currentUser && (
                    <div className="profile-container" onClick={toggleDropdown}>
                        <img src={profilePic} alt="Profile" className="profile-pic" />

                        {showDropdown && (
                            <div className="profile-dropdown">
                                <button>Settings</button>
                                <button onClick={handleLogout}>Logout</button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Topbar;
