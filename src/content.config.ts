import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(160),
    locale: z.enum(['en', 'tr']),
    slug: z.string(),
    publishedAt: z.string().datetime(),
    updatedAt: z.string().datetime().optional()
  })
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    locale: z.enum(['en', 'tr']),
    path: z.string(),
    order: z.number().int(),
    // Optional links used for structured data (JSON-LD).
    appStoreUrl: z.string().url().optional(),
    websiteUrl: z.string().url().optional(),
    repositoryUrl: z.string().url().optional(),
    applicationCategory: z.string().optional()
  })
});

export const collections = { writing, projects };
