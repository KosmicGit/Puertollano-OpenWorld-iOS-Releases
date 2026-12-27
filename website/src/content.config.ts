import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
export const collections = { diario: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/diario' }), schema: z.object({ title: z.string(), date: z.coerce.date(), summary: z.string() }) }) };
