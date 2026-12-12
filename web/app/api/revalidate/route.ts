import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';

const revalidateBodySchema = z.object({
  tags: z.array(z.string()).optional(),
  paths: z.array(z.string()).optional(),
  model: z.string().optional(),
  entry: z
    .object({
      slug: z.string().optional(),
    })
    .optional(),
});

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const provided = request.headers.get('x-revalidate-secret');
  if (!secret || provided !== secret) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = revalidateBodySchema.safeParse(body);
  const tags = new Set<string>(['products', 'categories', 'homepage', 'global']);
  const paths = new Set<string>(['/', '/search']);

  if (parsed.success) {
    for (const tag of parsed.data.tags ?? []) {
      tags.add(tag);
    }
    for (const path of parsed.data.paths ?? []) {
      paths.add(path);
    }
    const slug = parsed.data.entry?.slug;
    if (slug) {
      tags.add(`product:${slug}`);
      tags.add(`category:${slug}`);
      paths.add(`/product/${slug}`);
      paths.add(`/category/${slug}`);
    }
  }

  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of paths) {
    revalidatePath(path);
  }

  return Response.json({
    revalidated: true,
    tags: [...tags],
    paths: [...paths],
    timestamp: new Date().toISOString(),
  });
}
