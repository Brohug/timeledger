const { z } = require('zod');

const taskSchema = z.object({
  project_id: z.coerce.number().int().positive('Project ID must be a positive number'),
  name: z.string().min(2, 'Task name must be at least 2 characters').max(150),
  description: z.string().optional().or(z.literal('')),
  billable: z.coerce.boolean().optional(),
  hourly_rate: z.coerce.number().min(0, 'Hourly rate cannot be negative').nullable().optional()
});

module.exports = {
  taskSchema
};