// middleware.ts
// Notice: Zero imports required at the top!

export default async function middleware(req: Request) {
  const url = new URL(req.url);
  
  // 1. Grab the tracking data manually
  const payload = {
    path: url.pathname,
    method: req.method,
    ip: req.headers.get('x-forwarded-for') || 'Unknown IP',
    userAgent: req.headers.get('user-agent') || 'Unknown',
    timestamp: new Date().toISOString()
  };

  const ingestUrl = process.env.BLOOM_INGEST_URL || 'https://preview-chat-1f0f3b4a-0a57-4464-9092-a459304b45bc.space-z.ai';

  // 2. Stream to Bloom (Non-blocking)
  try {
    fetch(`${ingestUrl}/api/logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.BLOOM_API_KEY}`,
        'X-Bloom-Project': process.env.BLOOM_PROJECT_ID || ''
      },
      body: JSON.stringify(payload)
    }).catch(() => {});
  } catch (err) {
    // Failsafe
  }

  // 3. The native way to tell Vercel to continue loading the page
  return new Response(null, {
    headers: { 'x-middleware-next': '1' }
  });
}

export const config = {
  matcher: ['/((?!assets|_vercel|favicon.ico).*)'],
};