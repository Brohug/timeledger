const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const clientsRoutes = require('./routes/clients.routes');
const projectsRoutes = require('./routes/projects.routes');
const errorHandler = require('./middleware/errorHandler');
const tasksRoutes = require('./routes/tasks.routes');
const timeEntriesRoutes = require('./routes/timeEntries.routes');
const invoicesRoutes = require('./routes/invoices.routes');
const exportsRoutes = require('./routes/exports.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'TimeLedger API is running' });
});

app.use('/auth', authRoutes);
app.use('/clients', clientsRoutes);
app.use('/projects', projectsRoutes);
app.use('/tasks', tasksRoutes);
app.use('/time-entries', timeEntriesRoutes);
app.use('/invoices', invoicesRoutes);
app.use('/exports', exportsRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;