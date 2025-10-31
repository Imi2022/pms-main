import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { DataContext } from "../context/DataContext";
import { ROLES } from "../constants/roles";

function Sidebar({ isOpen }) {
    const { currentUser } = useContext(DataContext);
    const [showUserManagement, setShowUserManagement] = useState(false);

    const toggleUserManagement = () => setShowUserManagement(!showUserManagement);

    const arrowStyle = {
        display: "inline-block",
        marginLeft: "8px",
        transition: "transform 0.3s",
        transform: showUserManagement ? "rotate(90deg)" : "rotate(0deg)"
    };

    const dropdownStyle = {
        listStyle: "none",
        paddingLeft: 0,
        marginTop: "5px",
        display: showUserManagement ? "block" : "none",
        textAlign: "center" // center the text
    };

    const dropdownItemStyle = {
        padding: "5px 0"
    };

    return (
        <div className={`sidebar ${isOpen ? "open" : "closed"}`}>
            <ul>
                <li><Link to="/">Dashboard</Link></li>

                {(currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.PROJECT_MANAGER) && (
                    <li><Link to="/projects">Projects</Link></li>
                )}

                {currentUser.role === ROLES.ADMIN && (
                    <li>
                        <button
                            onClick={toggleUserManagement}
                            style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                padding: "5px 0",
                                fontWeight: "bold",
                                fontSize: "14px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                width: "100%"
                            }}
                        >
                            Users_Mgt
                            <span style={arrowStyle}>&#9654;</span>
                        </button>
                        {showUserManagement && (
                            <ul style={dropdownStyle}>
                                <li style={dropdownItemStyle}><Link to="/users">Users</Link></li>
                                <li style={dropdownItemStyle}><Link to="/roles">Roles</Link></li>
                                <li style={dropdownItemStyle}><Link to="/permissions">Permissions</Link></li>
                            </ul>
                        )}
                    </li>
                )}

                <li><Link to="/tasks">Tasks</Link></li>
                <li><Link to="/reports">Reports</Link></li>
                <li><Link to="/settings">Settings</Link></li>
            </ul>
        </div>
    );
}

export default Sidebar;
