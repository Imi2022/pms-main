const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const usersRoute = require('./routes/users');
const projectsRoutes = require('./routes/projects');
const tasksRoutes = require('./routes/tasks');
const activitiesRoute = require('./routes/activitiesRoutes');
const humanResourcesRoute = require('./routes/humanResourcesRoutes');
const materialsRoute = require('./routes/materialsRoutes');
const RoleRouter = require("./routes/Role");
const permissionsRouter = require("./routes/permissions");
import reportRoutes from "./routes/reportRoutes.js";


app.use('/api/users', usersRoute);
app.use('/api/projects', projectsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/activities', activitiesRoute); // frontend Activity.jsx will call this
app.use('/api/humanResources', humanResourcesRoute); // frontend Human_resource.jsx will call this
app.use('/api/materials', materialsRoute); // frontend Material.jsx will call this
app.use("/api/roles", RoleRouter);
app.use("/api/permissions", permissionsRouter);
app.use("/api/reports", reportRoutes);
// ==========================
// DEFAULT ROOT
// ==========================

app.get('/', (req, res) => res.send('✅ PostgreSQL User API is running'));

// ==========================
// START SERVER
// ==========================

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));