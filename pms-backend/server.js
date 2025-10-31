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

app.use('/api/users', usersRoute);
app.use('/api/projects', projectsRoutes);
app.use('/api/tasks', tasksRoutes);

app.get('/', (req, res) => res.send('✅ PostgreSQL User API is running'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));