// middleware.ts
import { Bloom } from 'bloom-security-shield/next';

export const runtime = 'nodejs';  // ← add this line, forces Node.js runtime instead of Edge

export default Bloom.init({
  projectId: process.env.BLOOM_PROJECT_ID!,
  apiKey: process.env.BLOOM_API_KEY!,
  features: { trackInputs: true, scanFiles: true, trackSessions: true, blockInline: true },
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};