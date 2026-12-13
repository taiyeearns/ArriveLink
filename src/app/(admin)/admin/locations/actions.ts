'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { addStateRegion, deleteStateRegion } from '@/lib/locations';

async function requireAdmin(): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 'Not authenticated';

  if (user.user_metadata?.role === 'admin') return null;

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role === 'admin') return null;
  return 'Admin access required';
}

function revalidateLocationRoutes() {
  revalidatePath('/');
  revalidatePath('/landing');
  revalidatePath('/search');
  revalidatePath('/dashboard/routes');
  revalidatePath('/admin/routes');
  revalidatePath('/admin/locations');
}

export async function addLocationAction(formData: FormData) {
  const authError = await requireAdmin();
  if (authError) return { error: authError };

  const state = (formData.get('state') as string) || '';
  const city = (formData.get('city') as string) || '';

  const res = await addStateRegion(state, city);
  if (res.error) return { error: res.error };

  revalidateLocationRoutes();
  return { success: true };
}

export async function deleteLocationAction(state: string, city: string) {
  const authError = await requireAdmin();
  if (authError) return { error: authError };

  const res = await deleteStateRegion(state, city);
  if (res.error) return { error: res.error };

  revalidateLocationRoutes();
  return { success: true };
}

export async function restoreLocationAction(state: string, city: string) {
  const authError = await requireAdmin();
  if (authError) return { error: authError };

  const res = await addStateRegion(state, city);
  if (res.error) return { error: res.error };

  revalidateLocationRoutes();
  return { success: true };
}
