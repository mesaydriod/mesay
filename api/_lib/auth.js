import { db } from './supabase.js';

export async function isAdmin(req) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token || !process.env.ADMIN_EMAIL) return false;
  const { data, error } = await db.auth.getUser(token);
  return !error && data.user?.email === process.env.ADMIN_EMAIL;
}
