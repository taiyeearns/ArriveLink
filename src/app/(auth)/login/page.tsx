'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isVerified = searchParams.get('verified') === 'true';
  const authErrorCode = searchParams.get('error');
  const authErrorParam = authErrorCode === 'auth';
  const authBrowserErrorParam = authErrorCode === 'auth_browser';
  const redirect = searchParams.get('redirect');
  const typeParam = searchParams.get('type');
  const surface = typeParam || (redirect?.startsWith('/dashboard') ? 'operator' : redirect?.startsWith('/admin') ? 'admin' : 'traveler');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createClient();

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        const msg = authError.message && authError.message !== '{}'
          ? authError.message
          : 'Authentication failed. Please check your credentials or try again.';
        setError(msg);
        setLoading(false);
        return;
      }

      if (!authData.user) {
        setError('Authentication failed. Please try again.');
        setLoading(false);
        return;
      }

      // Authoritative role lookup from public.users with fallback to user_metadata
      let accountRole = authData.user.user_metadata?.role || 'traveler';
      try {
        const { data: profile } = await supabase
          .from('users')
          .select('role')
          .eq('id', authData.user.id)
          .single();
        if (profile?.role) {
          accountRole = profile.role;
        }
      } catch {
        // Fall back to accountRole from metadata
      }

      // Role-scoped enforcement: each login surface only accepts its intended role.
      if (surface === 'operator' && accountRole !== 'operator_rep') {
        await supabase.auth.signOut();
        setError("This account isn't registered as an operator.");
        setLoading(false);
        return;
      }

      if (surface === 'traveler' && accountRole !== 'traveler') {
        await supabase.auth.signOut();
        setError("This account isn't registered as a traveler.");
        setLoading(false);
        return;
      }

      if (surface === 'admin' && accountRole !== 'admin') {
        await supabase.auth.signOut();
        setError("This account doesn't have admin access.");
        setLoading(false);
        return;
      }

      // After successful login, navigate to destination.
      // Use full-page navigation to avoid middleware race condition
      // (router.refresh on /login would trigger the "redirect authenticated users away from auth pages" rule)
      const destination = redirect || (surface === 'operator' ? '/dashboard' : surface === 'admin' ? '/admin' : '/');
      window.location.href = destination;
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardContent className="pt-8 pb-8">
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl font-bold text-foreground">
            {surface === 'operator'
              ? 'Operator Sign In'
              : surface === 'admin'
              ? 'Admin Access'
              : 'Welcome back'}
          </h1>
          <p className="text-sm text-foreground/50 dark:text-foreground/40 font-body mt-2">
            {surface === 'operator'
              ? 'Sign in to your operator dashboard'
              : surface === 'admin'
              ? 'Internal administration portal'
              : 'Sign in to your ArriveLink account'}
          </p>
        </div>

        {isVerified && (
          <div className="mb-6 p-4 rounded-xl bg-mist dark:bg-pine/20 border border-emerald/30 text-center">
            <p className="text-sm font-body font-medium text-emerald">
              Email verified successfully! Please sign in to continue.
            </p>
          </div>
        )}

        {authErrorParam && (
          <div className="mb-6 p-4 rounded-xl bg-error-bg border border-error-border text-center">
            <p className="text-sm font-body text-error">
              The verification link was invalid or has expired. If you already verified your email, try logging in below or sign up again to resend.
            </p>
          </div>
        )}

        {authBrowserErrorParam && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/40 text-center">
            <p className="text-sm font-body text-amber-800 dark:text-amber-300">
              This verification link was opened in a different browser or email app. Your email may already be confirmed - try logging in below.
            </p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          {surface !== 'admin' && (
            <div className="text-right -mt-2">
              <Link
                href={`/forgot-password${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                className="text-sm font-body text-foreground/60 hover:text-pine dark:hover:text-lime transition-colors"
              >
                Forgot password?
              </Link>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-error-bg border border-error-border">
              <p className="text-sm text-error font-body">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
          >
            Log In
          </Button>
        </form>

        {surface === 'admin' ? (
          <p className="text-center text-xs text-foreground/40 dark:text-foreground/50 font-body mt-6">
            Internal access only.
          </p>
        ) : surface === 'operator' ? (
          <p className="text-center text-sm text-foreground/50 dark:text-foreground/40 font-body mt-6">
            Want to become an operator?{' '}
            <Link href="/contact?subject=List+my+transport+company" className="text-foreground font-semibold hover:text-pine dark:hover:text-lime transition-colors">
              Contact us
            </Link>
          </p>
        ) : (
          <p className="text-center text-sm text-foreground/50 dark:text-foreground/40 font-body mt-6">
            Don&apos;t have an account?{' '}
            <Link href={`/signup${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="text-foreground font-semibold hover:text-pine dark:hover:text-lime transition-colors">
              Create one
            </Link>
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <Card>
        <CardContent className="py-12 text-center">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted-bg rounded-xl w-48 mx-auto" />
            <div className="h-4 bg-muted-bg rounded-lg w-64 mx-auto" />
            <div className="h-12 bg-muted-bg rounded-xl" />
            <div className="h-12 bg-muted-bg rounded-xl" />
            <div className="h-12 bg-forest/20 rounded-xl" />
          </div>
        </CardContent>
      </Card>
    }>
      <LoginForm />
    </Suspense>
  );
}
