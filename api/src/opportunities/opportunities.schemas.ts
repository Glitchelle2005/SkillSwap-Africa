import { z } from 'zod';

export const opportunityTypeSchema = z.enum([
  'job',
  'internship',
  'gig',
  'scholarship',
  'hackathon',
]);

export const listOpportunitiesQuerySchema = z.object({
  type: opportunityTypeSchema.optional(),
  skill_id: z.coerce.number().int().positive().optional(),
  min_fit: z.coerce.number().int().min(0).max(100).optional(),
});

export const createOpportunityBodySchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(150, 'Title cannot exceed 150 characters'),
  company: z
    .string()
    .trim()
    .max(100, 'Company name cannot exceed 100 characters')
    .optional(),
  description: z
    .string()
    .trim()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional(),
  url: z
    .string()
    .trim()
    .url('Please provide a valid http or https URL')
    .refine((val) => val.startsWith('http://') || val.startsWith('https://'), {
      message: 'Opportunity URL must start with http:// or https://',
    }),
  type: opportunityTypeSchema,
  location: z
    .string()
    .trim()
    .max(120, 'Location cannot exceed 120 characters')
    .optional(),
  skill_ids: z
    .array(z.coerce.number().int().positive())
    .min(1, 'Select at least one required skill')
    .max(15),
});

export type OpportunityType = z.infer<typeof opportunityTypeSchema>;
export type ListOpportunitiesQuery = z.infer<typeof listOpportunitiesQuerySchema>;
export type CreateOpportunityBody = z.infer<typeof createOpportunityBodySchema>;
