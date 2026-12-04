import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import type { User } from '@supabase/supabase-js';

// Routes that don't require authentication
const PUBLIC_ROUTES = ['/login', '/signup', '/confirm', '/callback', '/api', '/about', '/terms', '/privacy', '/contact', '/landing', '/onboarding', '/search', '/forgot-password', '/reset-password', '/operators'];

// Role home dashboard path
const ROLE_HOME: Record<string, string> = {
  traveler: '/',
  operator_rep: '/dashboard',
  admin: '/admin',
};

// Role allowed URL prefixes
const ROLE_ALLOWED_PREFIXES: Record<string, string[]> = {
  traveler: ['/', '/search', '/booking', '/payment', '/ticket', '/history', '/profile', '/support'],
  operator_rep: ['/dashboard'],
  admin: ['/admin'],
};

/**
 * Resolve the user's role from JWT metadata first, falling back to public.users
 * so users promoted directly in public.users (such as admin) still work even
 * when auth user_metadata has not been updated yet.
 */
async function getUserRole(
  user: User | null,
  supabase: Awaited<ReturnType<typeof updateSession>>['supabase']
): Promise<string | null> {
  if (!user) return null;

  const metaRole = user.user_metadata?.role;
  if (metaRole === 'admin' || metaRole === 'operator_rep') {
    return metaRole;
  }

  try {
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role) {
      return profile.role;
    }
  } catch {
    // Fall back to metadata role when profile lookup fails
  }

  return metaRole || 'traveler';
}

export async function proxy(request: NextRequest) {
  const { supabaseResponse, user, supabase } = await updateSession(request);
  const { pathname } = request.nextUrl;

  // Root "/" is special: unauthenticated -> landing, authenticated -> role home
  if (pathname === '/') {
    if (!user) {
      // Rewrite to landing page (URL stays as /)
      return NextResponse.rewrite(new URL('/landing', request.url));
    }

    const role = await getUserRole(user, supabase);
    if (!role) {
      console.log(`[proxy] User ${user.id} role evaluates to null on / -> rewriting to landing`);
      return NextResponse.rewrite(new URL('/landing', request.url));
    }

    // Non-travelers go to their dashboard
    if (role !== 'traveler') {
      return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
    }

    // Traveler stays on / (the app home)
    return supabaseResponse;
  }

  // Allow public routes.
  // The payment verify route (/payment/[bookingId]/verify) is intentionally public.
  // Paystack redirects here from an external site, so the session may not be present on
  // the first request. The page needs no user session: it works off the Paystack
  // reference via the admin client and is idempotent (the webhook also finalizes the
  // booking). Gating it would bounce a just-paid user to login and drop the reference.
  const isPaymentVerifyRoute = /^\/payment\/[^/]+\/verify$/.test(pathname);
  const isPublicRoute = isPaymentVerifyRoute || PUBLIC_ROUTES.some((route) => pathname.startsWith(route));

  if (isPublicRoute) {
    // Redirect authenticated users away from auth pages (login/signup only)
    if (user && (pathname.startsWith('/login') || pathname.startsWith('/signup'))) {
      const role = await getUserRole(user, supabase);
      if (role) {
        const home = ROLE_HOME[role] || '/';
        return NextResponse.redirect(new URL(home, request.url));
      }
    }
    return supabaseResponse;
  }

  // Not logged in -> login (preserve the full path + query so re-login returns to the exact URL)
  if (!user) {
    const loginUrl = new URL('/login', request.url);
    if (pathname.startsWith('/dashboard')) {
      loginUrl.searchParams.set('type', 'operator');
    } else if (pathname.startsWith('/admin')) {
      loginUrl.searchParams.set('type', 'admin');
    }
    loginUrl.searchParams.set('redirect', pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  // Get role
  const role = await getUserRole(user, supabase);

  if (!role) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', 'no_profile');
    return NextResponse.redirect(loginUrl);
  }

  const allowedPrefixes = ROLE_ALLOWED_PREFIXES[role] || [];

  // Check if the current path starts with any allowed prefix
  const isAllowed = allowedPrefixes.some((prefix) => {
    if (prefix === '/') return false; // Already handled above
    return pathname.startsWith(prefix);
  });

  if (!isAllowed) {
    return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.json|icon-.*\\.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
