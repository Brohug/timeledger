const { z } = require('zod');

const timeEntrySchema = z.object({
  client_id: z.coerce.number().int().positive('Client ID must be a positive number'),
  project_id: z.coerce.number().int().positive('Project ID must be a positive number'),
  task_id: z.coerce.number().int().positive('Task ID must be a positive number'),
  entry_date: z.string().min(1, 'Entry date is required'),
  start_time: z.string().optional().or(z.literal('')).nullable(),
  end_time: z.string().optional().or(z.literal('')).nullable(),
  duration_minutes: z.coerce.number().int().positive('Duration must be greater than 0'),
  notes: z.string().optional().or(z.literal('')),
  billable: z.coerce.boolean().optional()
});

module.exports = {
  timeEntrySchema
};