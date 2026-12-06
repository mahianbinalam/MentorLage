import { headers } from 'next/headers';
import { SignJWT } from 'jose';
import { auth } from '@/lib/auth';
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return Response.json({ message: 'Unauthorized' }, { status: 401 });
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  const token = await new SignJWT({ email: session.user.email, name: session.user.name, role: session.user.role || 'student', plan: session.user.plan || 'free' }).setProtectedHeader({ alg: 'HS256' }).setSubject(session.user.id).setIssuedAt().setExpirationTime('20m').sign(secret);
  return Response.json({ token });
}
