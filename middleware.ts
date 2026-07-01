// middleware.ts (project root)
import { Bloom } from 'bloom-security-shield/next';

export default Bloom.init({
  projectId: process.env.BLOOM_PROJECT_ID!,
  apiKey: process.env.BLOOM_API_KEY!,
  features: {
    trackInputs: true,
    scanFiles: true,
    trackSessions: true,
    blockInline: true,
  },
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};