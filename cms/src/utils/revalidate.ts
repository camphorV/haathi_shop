export async function notifyNextRevalidate(pathsOrTags: { tags?: string[]; paths?: string[] }): Promise<void> {
  const url = process.env.REVALIDATE_WEBHOOK_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!url || !secret) return;

  try {
    await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': secret,
      },
      body: JSON.stringify(pathsOrTags),
      signal: AbortSignal.timeout(4000),
    });
  } catch (err) {
    strapi.log.warn(`Next.js revalidation ping failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}
