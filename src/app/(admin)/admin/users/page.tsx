import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { UsersDirectory, type AdminUserItem } from './users-directory';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) redirect('/login?type=admin');

  const admin = createAdminClient();

  if (authUser.user_metadata?.role !== 'admin') {
    const { data: profile } = await admin
      .from('users')
      .select('role')
      .eq('id', authUser.id)
      .single();
    if (profile?.role !== 'admin') redirect('/');
  }

  const [usersRes, bookingsRes, repsRes] = await Promise.all([
    admin
      .from('users')
      .select('id, name, email, phone, role, created_at')
      .order('created_at', { ascending: false }),
    admin.from('bookings').select('traveler_id'),
    admin
      .from('operator_reps')
      .select('user_id, operator:operators(business_name)'),
  ]);

  if (usersRes.error) {
    throw new Error(usersRes.error.message);
  }

  const bookingCounts: Record<string, number> = {};
  for (const b of (bookingsRes.data || []) as Array<{ traveler_id: string | null }>) {
    if (!b.traveler_id) continue;
    bookingCounts[b.traveler_id] = (bookingCounts[b.traveler_id] || 0) + 1;
  }

  const repOperatorMap: Record<string, string> = {};
  for (const rep of (repsRes.data || []) as Array<{
    user_id: string;
    operator: { business_name?: string | null } | { business_name?: string | null }[] | null;
  }>) {
    const op = Array.isArray(rep.operator) ? rep.operator[0] : rep.operator;
    if (rep.user_id && op?.business_name) {
      repOperatorMap[rep.user_id] = op.business_name;
    }
  }

  const users: AdminUserItem[] = (
    (usersRes.data || []) as Array<{
      id: string;
      name: string;
      email: string;
      phone: string | null;
      role: string;
      created_at: string;
    }>
  ).map((u) => ({
    ...u,
    bookingsCount: bookingCounts[u.id] || 0,
    operatorName: repOperatorMap[u.id] || null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="font-label text-foreground/40 mb-1">Platform Accounts</p>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Registered Users
        </h1>
        <p className="text-sm text-foreground/50 font-body mt-1">
          {users.length} account{users.length !== 1 ? 's' : ''} signed up across travelers, operator reps, and admins.
        </p>
      </div>

      <UsersDirectory users={users} />
    </div>
  );
}
