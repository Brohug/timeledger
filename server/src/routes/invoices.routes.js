const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/summary', auth, async (req, res, next) => {
  try {
    const { clientId, from, to } = req.query;

    if (!clientId || !from || !to) {
      return res.status(400).json({
        message: 'clientId, from, and to are required'
      });
    }

    const [clientRows] = await pool.execute(
      'SELECT id, name, hourly_rate FROM clients WHERE id = ? AND user_id = ?',
      [clientId, req.user.id]
    );

    if (clientRows.length === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const client = clientRows[0];

    const [rows] = await pool.execute(
      `SELECT
         te.id,
         te.entry_date,
         te.duration_minutes,
         te.notes,
         te.billable,
         p.name AS project_name,
         t.name AS task_name,
         COALESCE(t.hourly_rate, c.hourly_rate, 0) AS applied_hourly_rate,
         ROUND((te.duration_minutes / 60) * COALESCE(t.hourly_rate, c.hourly_rate, 0), 2) AS line_total
       FROM time_entries te
       JOIN clients c ON te.client_id = c.id
       JOIN projects p ON te.project_id = p.id
       JOIN tasks t ON te.task_id = t.id
       WHERE te.user_id = ?
         AND te.client_id = ?
         AND te.entry_date BETWEEN ? AND ?
         AND te.billable = 1
       ORDER BY te.entry_date ASC, te.created_at ASC`,
      [req.user.id, clientId, from, to]
    );

    const totalMinutes = rows.reduce((sum, row) => sum + row.duration_minutes, 0);
    const totalHours = Number((totalMinutes / 60).toFixed(2));
    const totalAmount = Number(
      rows.reduce((sum, row) => sum + Number(row.line_total), 0).toFixed(2)
    );

    res.json({
      client: {
        id: client.id,
        name: client.name,
        default_hourly_rate: client.hourly_rate
      },
      range: {
        from,
        to
      },
      summary: {
        total_entries: rows.length,
        total_minutes: totalMinutes,
        total_hours: totalHours,
        total_amount: totalAmount
      },
      entries: rows
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;