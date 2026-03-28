const { z } = require('zod');

const clientSchema = z.object({
  name: z.string().min(2, 'Client name must be at least 2 characters').max(150),
  email: z.string().email('Enter a valid email address').optional().or(z.literal('')),
  company_name: z.string().max(150).optional().or(z.literal('')),
  hourly_rate: z.coerce.number().min(0, 'Hourly rate cannot be negative')
});

module.exports = {
  clientSchema
};