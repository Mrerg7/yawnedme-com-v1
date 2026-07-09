import { defineCollection, z } from 'astro:content';

const site = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    ogImage: z.string().url(),
    heroImage: z.string().url(),
    salesEmail: z.string().email(),
    publishedDate: z.string(),
  }),
});

export const collections = { site };
