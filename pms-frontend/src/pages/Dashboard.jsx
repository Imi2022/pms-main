import React, { useContext, useEffect, useState } from "react";
import { DataContext } from "../context/DataContext";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

function Dashboard() {
    const { users, projects, tasks } = useContext(DataContext);
    const [counts, setCounts] = useState({ users: 0, projects: 0, tasks: 0 });
    const [taskStatusData, setTaskStatusData] = useState([]);
    const [monthlyTasks, setMonthlyTasks] = useState([]);

    // Update counts and chart data whenever context changes
    useEffect(() => {
        setCounts({
            users: users.length,
            projects: projects.length,
            tasks: tasks.length,
        });

        // Pie Chart: Completed vs Pending
        const completed = tasks.filter((t) => t.status === "completed").length;
        const pending = tasks.filter((t) => t.status !== "completed").length;

        setTaskStatusData([
            { name: "Completed", value: completed },
            { name: "Pending", value: pending },
        ]);

        // Line Chart: Monthly completed tasks
        const months = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
        ];

        const monthlyData = months.map((month, index) => {
            const monthNum = index + 1; // 1-12
            const count = tasks.filter((t) => {
                const date = new Date(t.createdAt);
                return date.getMonth() + 1 === monthNum && t.status === "completed";
            }).length;
            return { name: month, CompletedTasks: count };
        });

        setMonthlyTasks(monthlyData);
    }, [users, projects, tasks]);

    const cardStyle = {
        flex: 1,
        padding: "20px",
        borderRadius: "10px",
        backgroundColor: "#DCFCE7",
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
        textAlign: "left",
    };

    const cardContainer = {
        display: "flex",
        gap: "20px",
        marginTop: "20px",
        flexWrap: "wrap",
    };

    const chartData = [
        {
            name: "Current",
            Projects: counts.projects,
            Tasks: counts.tasks,
            Users: counts.users,
        },
    ];

    const COLORS = ["#00c49f", "#ff8042"]; // Pie Chart colors

    return (
        <div style={{ padding: "20px" }}>
            <span
                style={{
                    fontWeight: "bold",
                    fontSize: "16px",
                    padding: "0 8px",
                    color: "black",
                }}
            >
                Dashboard
            </span>

            {/* Summary Cards */}
            <div style={cardContainer}>
                <div style={cardStyle}>
                    <h3>Total Projects</h3>
                    <p style={{ fontSize: "24px", fontWeight: "bold" }}>{counts.projects}</p>
                </div>
                <div style={cardStyle}>
                    <h3>Total Tasks</h3>
                    <p style={{ fontSize: "24px", fontWeight: "bold" }}>{counts.tasks}</p>
                </div>
                <div style={cardStyle}>
                    <h3>Total Users</h3>
                    <p style={{ fontSize: "24px", fontWeight: "bold" }}>{counts.users}</p>
                </div>
                <div style={cardStyle}>
                    <h3>Total client</h3>
                    <p style={{ fontSize: "24px", fontWeight: "bold" }}>{counts.client = "4"}</p>
                </div>
            </div>

            {/* Line Chart */}
            <div className="chart-container" style={{ width: "100%", marginTop: "40px" }}>
                <span
                    style={{
                        fontWeight: "bold",
                        fontSize: "16px",
                        padding: "0 8px",
                        color: "black",
                    }}
                >
                    Line Chart: Overview
                </span>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="Projects" stroke="#007bff" strokeWidth={3} />
                        <Line type="monotone" dataKey="Tasks" stroke="#00c49f" strokeWidth={3} />
                        <Line type="monotone" dataKey="Users" stroke="#ff7300" strokeWidth={3} />
                    </LineChart>
                </ResponsiveContainer>

                {/* Bar Chart */}
                <span
                    style={{
                        fontWeight: "bold",
                        fontSize: "16px",
                        padding: "0 8px",
                        color: "black",
                    }}
                >
                    Bar Chart: Distribution
                </span>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="Projects" fill="#007bff" />
                        <Bar dataKey="Tasks" fill="#00c49f" />
                        <Bar dataKey="Users" fill="#ff7300" />
                    </BarChart>
                </ResponsiveContainer>

                {/* Pie Chart */}
                <span
                    style={{
                        fontWeight: "bold",
                        fontSize: "16px",
                        padding: "0 8px",
                        color: "black",
                    }}
                >
                    Bar Chart: Distribution
                </span>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={taskStatusData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            label
                        >
                            {taskStatusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>

                {/* New Monthly Tasks Trend Line Chart */}
                <span
                    style={{
                        fontWeight: "bold",
                        fontSize: "16px",
                        padding: "0 8px",
                        color: "black",
                    }}
                >
                    Monthly Completed Tasks
                </span>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={monthlyTasks}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="CompletedTasks" stroke="#8884d8" strokeWidth={3} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default Dashboard;
