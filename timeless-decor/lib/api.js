import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getAdmin } from '@/lib/auth';

export const json = (data, status = 200) => NextResponse.json(data, { status });

/** Usage: const { error } = await requireAdmin(); if (error) return error; */
export async function requireAdmin({ roles } = {}) {
  const admin = await getAdmin();
  if (!admin) return { error: json({ error: 'Please sign in to continue.' }, 401) };
  if (roles?.length && !roles.includes(admin.role) && admin.role !== 'owner') {
    return { error: json({ error: 'You do not have permission to perform this action.' }, 403) };
  }
  return { admin };
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    const err = new Error('Request body must be valid JSON.');
    err.name = 'BadRequest';
    throw err;
  }
}

export function handleError(err) {
  if (err instanceof ZodError) {
    const fields = {};
    for (const issue of err.issues) {
      const key = issue.path[0] === 'images' ? 'images' : issue.path.join('.') || '_';
      if (!fields[key]) fields[key] = issue.message;
    }
    return json({ error: 'Please check the highlighted fields.', fields }, 400);
  }
  if (err?.name === 'BadRequest') return json({ error: err.message }, 400);
  if (err?.name === 'Conflict') return json({ error: err.message }, 409);
  if (err?.code === 11000) return json({ error: 'A record with this value already exists.' }, 409);
  if (err?.name === 'CastError') return json({ error: 'Invalid identifier.' }, 400);
  console.error('[API ERROR]', err);
  return json({ error: 'Something went wrong. Please try again.' }, 500);
}

export function getIp(request) {
  const fwd = request.headers.get('x-forwarded-for');
  return (fwd ? fwd.split(',')[0] : request.headers.get('x-real-ip')) || 'unknown';
}

export const isObjectId = (v) => /^[a-f\d]{24}$/i.test(String(v || ''));
