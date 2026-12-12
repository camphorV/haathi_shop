import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get('secret');
  const slug = searchParams.get('slug') ?? '';
  const expected = process.env.DRAFT_SECRET ?? 'haathishop-dev-draft-secret';

  if (!secret || secret !== expected) {
    return new Response('Invalid draft preview secret', { status: 401 });
  }

  (await draftMode()).enable();
  const target = slug ? `/product/${encodeURIComponent(slug)}` : '/';
  redirect(target);
}
