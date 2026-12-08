import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string().nullable().optional(),
    description: z.string(),
    date: z.coerce.date(),
    canonicalPath: z.string(),
    schemaType: z.enum(['WebSite', 'WebApplication', 'SoftwareApplication']).optional(),
  }),
})

export const collections = { pages }
