import { jwtVerify } from 'jose';
export async function verifyToken(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    req.user = { id: payload.sub, email: payload.email, name: payload.name, role: payload.role, plan: payload.plan || 'free' };
    next();
  } catch { return res.status(401).json({ message: 'Invalid or expired token' }); }
}
export const allowRoles = (...roles) => (req, res, next) => roles.includes(req.user?.role) ? next() : res.status(403).json({ message: 'You do not have permission to perform this action' });
