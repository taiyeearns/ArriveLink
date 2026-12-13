'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  created_at: string;
  bookingsCount: number;
  operatorName: string | null;
}

const ROLE_LABELS: Record<string, { label: string; variant: 'live' | 'muted' | 'verified' | 'location' }> = {
  traveler: { label: 'Traveler', variant: 'location' },
  operator_rep: { label: 'Operator Rep', variant: 'live' },
  admin: { label: 'Admin', variant: 'verified' },
};

export function UsersDirectory({ users }: { users: AdminUserItem[] }) {
  const [roleFilter, setRoleFilter] = useState<'all' | 'traveler' | 'operator_rep' | 'admin'>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    let traveler = 0;
    let operator_rep = 0;
    let admin = 0;
    for (const u of users) {
      if (u.role === 'traveler') traveler++;
      else if (u.role === 'operator_rep') operator_rep++;
      else if (u.role === 'admin') admin++;
    }
    return { all: users.length, traveler, operator_rep, admin };
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone && u.phone.toLowerCase().includes(q)) ||
        (u.operatorName && u.operatorName.toLowerCase().includes(q))
      );
    });
  }, [users, roleFilter, query]);

  const filterTabs: Array<{ key: 'all' | 'traveler' | 'operator_rep' | 'admin'; label: string; count: number }> = [
    { key: 'all', label: 'All Users', count: counts.all },
    { key: 'traveler', label: 'Travelers', count: counts.traveler },
    { key: 'operator_rep', label: 'Operator Reps', count: counts.operator_rep },
    { key: 'admin', label: 'Admins', count: counts.admin },
  ];

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => {
          const active = roleFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRoleFilter(tab.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-body font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-forest text-white border-forest dark:bg-emerald dark:text-forest dark:border-emerald'
                  : 'bg-white dark:bg-dark-surface text-foreground/70 border-mist dark:border-white/10 hover:border-emerald'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Search box */}
      <div>
        <input
          type="search"
          placeholder="Search by name, email, phone, or operator..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-mist bg-white dark:bg-dark-surface dark:border-white/10 px-4 py-2.5 text-sm font-body text-foreground placeholder:text-foreground/35 outline-none focus:ring-2 focus:ring-emerald/30 focus:border-emerald"
        />
      </div>

      {/* Directory list */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm text-foreground/50 font-body">
              No users match the current search or filter.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((user) => {
            const roleMeta = ROLE_LABELS[user.role] || { label: user.role, variant: 'muted' as const };
            const initial = (user.name || user.email || '?').trim().charAt(0).toUpperCase();

            return (
              <Card key={user.id}>
                <CardContent className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-mist dark:bg-emerald/15 flex items-center justify-center shrink-0">
                        <span className="font-display text-sm font-bold text-forest dark:text-emerald">
                          {initial}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-display text-sm font-semibold text-foreground truncate">
                            {user.name || 'Unnamed User'}
                          </p>
                          <Badge variant={roleMeta.variant}>{roleMeta.label}</Badge>
                        </div>
                        <p className="text-xs text-foreground/60 font-body truncate mt-0.5">
                          {user.email}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-foreground/45 font-body mt-1.5">
                          <span>{user.phone ? `Phone: ${user.phone}` : 'No phone'}</span>
                          <span>Joined {formatDate(user.created_at)}</span>
                          {user.operatorName && (
                            <span className="text-pine dark:text-emerald font-medium">
                              Company: {user.operatorName}
                            </span>
                          )}
                          {user.role === 'traveler' && (
                            <span className="text-foreground/65 font-medium">
                              {user.bookingsCount} booking{user.bookingsCount !== 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
