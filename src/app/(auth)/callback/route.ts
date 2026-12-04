import { NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendAdminNewUserEmail } from '@/lib/email';

function sanitizeRelativePath(path: string | null): string | null {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return null;
  return path;
}

const VALID_OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const rawType = searchParams.get('type');
  const otpType = rawType && VALID_OTP_TYPES.has(rawType as EmailOtpType)
    ? (rawType as EmailOtpType)
    : null;
  const next = sanitizeRelativePath(searchParams.get('next')) ?? '/';
  const redirect = sanitizeRelativePath(searchParams.get('redirect'));

  const supabase = await createClient();
  let authErrorMessage = '';
  let verified = false;

  // 1. Prefer PKCE-free OTP verification when token_hash + type are supplied
  //    (works across devices, email apps, and in-app browsers without a code_verifier cookie)
  if (tokenHash && otpType) {
    const { error } = await supabase.auth.verifyOtp({
      type: otpType,
      token_hash: tokenHash,
    });
    if (!error) {
      verified = true;
    } else {
      authErrorMessage = error.message || '';
    }
  } else if (code) {
    // 2. Fallback: standard PKCE code exchange when using {{ .ConfirmationURL }}
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      verified = true;
    } else {
      authErrorMessage = error.message || '';
    }
  }

  if (verified) {
    // Recovery flow keeps the temporary session so user can set a new password
    if (otpType === 'recovery' || next === '/reset-password') {
      return NextResponse.redirect(`${origin}/reset-password`);
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const admin = createAdminClient();
      const { data: fullProfile } = await admin
        .from('users')
        .select('name, email, role, created_at')
        .eq('id', user.id)
        .single();

      const role = fullProfile?.role || user.user_metadata?.role || 'traveler';

      if (role === 'admin') {
        return NextResponse.redirect(`${origin}/admin`);
      }

      // Notify admin on first-time confirmation (within 5 minutes of account creation)
      try {
        if (fullProfile) {
          const createdAt = fullProfile.created_at ? new Date(fullProfile.created_at) : null;
          const isNew = createdAt && (Date.now() - createdAt.getTime()) < 5 * 60 * 1000;
          if (isNew) {
            await sendAdminNewUserEmail({
              userName: fullProfile.name || user.email?.split('@')[0] || 'New User',
              userEmail: fullProfile.email || user.email || '',
              role,
            });
          }
        }
      } catch {
        // Non-fatal
      }

      if (role === 'operator_rep') {
        return NextResponse.redirect(`${origin}/dashboard`);
      }

      // Traveler: sign out and redirect to confirm page so they log in cleanly
      await supabase.auth.signOut();
      const params = new URLSearchParams();
      if (user.email) params.set('email', user.email);
      if (redirect) params.set('redirect', redirect);
      const qs = params.toString();
      return NextResponse.redirect(`${origin}/confirm${qs ? `?${qs}` : ''}`);
    }

    if (next !== '/') {
      return NextResponse.redirect(`${origin}${next}`);
    }
    return NextResponse.redirect(
      `${origin}/confirm${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`
    );
  }

  // Distinguish missing PKCE verifier (link clicked in another browser/app) from expired links
  const lowerErr = authErrorMessage.toLowerCase();
  const isPkceMismatch =
    lowerErr.includes('code verifier') ||
    lowerErr.includes('pkce') ||
    lowerErr.includes('non-empty');

  const errorCode = isPkceMismatch ? 'auth_browser' : 'auth';
  return NextResponse.redirect(
    `${origin}/login?error=${errorCode}${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ''}`
  );
}
