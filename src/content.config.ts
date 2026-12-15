import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    category: z.string(),
    year: z.number(),
    // Lien vers le site en ligne (affiché sur la page du projet)
    url: z.string().url().optional(),
    client: z.string().optional(),
    role: z.string().optional(),
    order: z.number(),
    summary: z.string(),
    // Couleurs de la vignette provisoire, en attendant de vraies images.
    colors: z.tuple([z.string(), z.string()]),
    cover: z.string().optional(),
  }),
});

export const collections = { projects };
