const express = require('express');
const { Parser } = require('json2csv');
const pool = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/time-entries.csv', auth, async (req, res, next) => {
  try {
    const { from, to } = req.query;

    if (!from || !to) {
      return res.status(400).json({
        message: 'from and to are required'
      });
    }

    const [rows] = await pool.execute(
      `SELECT
         te.id,
         te.entry_date,
         te.start_time,
         te.end_time,
         te.duration_minutes,
         te.notes,
         te.billable,
         c.name AS client_name,
         p.name AS project_name,
         t.name AS task_name,
         COALESCE(t.hourly_rate, c.hourly_rate, 0) AS hourly_rate
       FROM time_entries te
       JOIN clients c ON te.client_id = c.id
       JOIN projects p ON te.project_id = p.id
       JOIN tasks t ON te.task_id = t.id
       WHERE te.user_id = ?
         AND te.entry_date BETWEEN ? AND ?
       ORDER BY te.entry_date ASC, te.created_at ASC`,
      [req.user.id, from, to]
    );

    const formattedRows = rows.map(row => ({
      id: row.id,
      entry_date: row.entry_date,
      start_time: row.start_time,
      end_time: row.end_time,
      duration_minutes: row.duration_minutes,
      notes: row.notes,
      billable: row.billable ? 'Yes' : 'No',
      client_name: row.client_name,
      project_name: row.project_name,
      task_name: row.task_name,
      hourly_rate: row.hourly_rate
    }));

    const fields = [
  'id',
  'entry_date',
  'start_time',
  'end_time',
  'duration_minutes',
  'notes',
  'billable',
  'client_name',
  'project_name',
  'task_name',
  'hourly_rate'
];

const parser = new Parser({ fields });
const csv = parser.parse(formattedRows);

    res.header('Content-Type', 'text/csv');
    res.attachment(`time-entries-${from}-to-${to}.csv`);
    return res.send(csv);
  } catch (error) {
    next(error);
  }
});

module.exports = router;