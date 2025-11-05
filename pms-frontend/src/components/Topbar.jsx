import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DataContext } from "../context/DataContext";
import { io } from "socket.io-client";
import profilePic from "../images/prf.jpg";

let socket;

function Topbar({ onToggleSidebar }) {
    const { currentUser, setCurrentUser } = useContext(DataContext);
    const navigate = useNavigate();

    const [showDropdown, setShowDropdown] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);

    // -----------------------------
    // Handle Logout
    // -----------------------------
    const handleLogout = () => {
        setCurrentUser(null);
        navigate("/login");
    };

    // -----------------------------
    // Fetch existing notifications
    // -----------------------------
    const fetchNotifications = async () => {
        if (!currentUser) return;
        try {
            const res = await fetch(`http://localhost:5000/api/notifications?userId=${currentUser.id}`);
            const data = await res.json();
            setNotifications(data.filter(n => !n.is_read)); // show unread initially
        } catch (err) {
            console.error("Error fetching notifications:", err);
        }
    };

    // -----------------------------
    // Socket.IO for real-time notifications
    // -----------------------------
    useEffect(() => {
        if (!currentUser) return;

        socket = io("http://localhost:5000");
        socket.emit("joinUserRoom", currentUser.id);

        socket.on("newNotification", (notification) => {
            setNotifications(prev => [notification, ...prev]);
        });

        fetchNotifications();

        return () => socket.disconnect();
    }, [currentUser]);

    // -----------------------------
    // Toggle notification dropdown & mark as read
    // -----------------------------
    const toggleNotifications = async () => {
        setShowNotifications(!showNotifications);

        if (!showNotifications && currentUser && notifications.length > 0) {
            try {
                await fetch(`http://localhost:5000/api/notifications/mark-read`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userId: currentUser.id }),
                });
                setNotifications([]); // clear unread notifications
            } catch (err) {
                console.error("Error marking notifications as read:", err);
            }
        }
    };

    return (
        <div className="topbar" style={{ display: "flex", justifyContent: "space-between", padding: "8px 16px", background: "#f9f9f9", alignItems: "center", borderBottom: "1px solid #ddd" }}>

            {/* Left: Sidebar Toggle + Title */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button onClick={onToggleSidebar} style={{ fontSize: "16px", padding: "4px 6px", borderRadius: "4px", cursor: "pointer", background: "#eee", border: "none" }}>☰</button>
                <span style={{ fontWeight: 500, fontSize: "16px", color: "black" }}>
                    <b>Ethiopia Artificial Intelligence Institute Project Management System</b>
                </span>
            </div>

            {/* Right: Notifications + Profile */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>

                {/* Notifications */}
                <div style={{ position: "relative" }}>
                    <button onClick={toggleNotifications} style={{ fontSize: "16px", padding: "2px 6px", borderRadius: "50%", background: "#eee", border: "none", cursor: "pointer", position: "relative" }}>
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
                            minWidth: "250px",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                            zIndex: 100,
                        }}>
                            {notifications.length > 0 ? notifications.map((note) => (
                                <div key={note.id} style={{ padding: "6px 0", fontSize: "13px", borderBottom: "1px solid #eee" }}>
                                    {note.message}
                                </div>
                            )) : (
                                <div style={{ padding: "6px 0", fontSize: "13px" }}>No notifications</div>
                            )}
                        </div>
                    )}
                </div>

                {/* Profile */}
                {currentUser && (
                    <div onClick={() => setShowDropdown(!showDropdown)} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", position: "relative" }}>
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
