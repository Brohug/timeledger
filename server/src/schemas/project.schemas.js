const { z } = require('zod');

const projectSchema = z.object({
  client_id: z.coerce.number().int().positive('Client ID must be a positive number'),
  name: z.string().min(2, 'Project name must be at least 2 characters').max(150),
  description: z.string().optional().or(z.literal('')),
  status: z.enum(['active', 'completed', 'archived']).optional()
});

module.exports = {
  projectSchema
};