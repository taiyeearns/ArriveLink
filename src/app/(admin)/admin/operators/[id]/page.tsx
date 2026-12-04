import { getOperator, getOperatorReps, getOperatorBankAccount } from '../actions';
import { getPlatformSubaccountSetting } from '../../settlement/actions';
import { getNigerianBanks } from '@/lib/paystack';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { EditOperatorForm } from './edit-form';
import { CreateRepForm } from './create-rep-form';
import { DeleteRepButton } from './delete-rep-button';
import { BankAccountPanel } from './bank-account-panel';
import { SubaccountPanel } from './subaccount-panel';
import { getPartnerLogo } from '@/lib/partners';
import Image from 'next/image';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function OperatorDetailPage({ params }: Props) {
  const { id } = await params;
  const [operator, reps, bankAccount, globalSubaccountEnabled, banks] = await Promise.all([
    getOperator(id),
    getOperatorReps(id),
    getOperatorBankAccount(id),
    getPlatformSubaccountSetting(),
    getNigerianBanks(),
  ]);

  const logoSrc = getPartnerLogo(operator.business_name, (operator as { logo_url?: string | null }).logo_url);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-sm font-body">
          <Link href="/admin/operators" className="text-foreground/40 hover:text-foreground transition-colors">
            Operators
          </Link>
          <svg className="w-3.5 h-3.5 text-foreground/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-foreground font-medium">{operator.business_name}</span>
        </div>
        {operator.status === 'active' && (
          <Link
            href={`/operators/${operator.id}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-semibold font-body text-emerald hover:underline"
          >
            View Public Profile
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </Link>
        )}
      </div>

      {/* Operator info */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          {logoSrc ? (
            <div className="w-16 h-14 rounded-2xl bg-white border border-mist dark:border-white/10 p-2 flex items-center justify-center shrink-0 overflow-hidden">
              <Image
                src={logoSrc}
                alt={operator.business_name}
                width={64}
                height={48}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-forest/10 dark:bg-white/5 flex items-center justify-center shrink-0">
              <span className="font-display text-xl font-bold text-foreground">
                {operator.business_name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">
              {operator.business_name}
            </h1>
            <p className="text-sm text-foreground/50 font-body">
              Onboarded {new Date(operator.onboarded_at).toLocaleDateString('en-NG', {
                month: 'long', day: 'numeric', year: 'numeric'
              })}
            </p>
          </div>
        </div>
        <Badge variant={operator.status === 'active' ? 'live' : 'muted'}>
          {operator.status}
        </Badge>
      </div>

      {/* Edit form */}
      <Card>
        <CardHeader>
          <h2 className="font-display text-base font-semibold text-foreground">
            Operator Details
          </h2>
        </CardHeader>
        <CardContent>
          <EditOperatorForm operator={operator} />
        </CardContent>
      </Card>

      {/* Reps section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">
                Representatives
              </h2>
              <p className="text-xs text-foreground/50 font-body mt-0.5">
                {reps.length} rep{reps.length !== 1 ? 's' : ''} assigned
              </p>
            </div>
            <CreateRepForm operatorId={id} />
          </div>
        </CardHeader>
        <CardContent>
          {reps.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-foreground/40 font-body">
                No representatives yet. Add one so they can manage routes and bookings.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {(reps as Array<{
                id: string;
                user_id: string;
                email: string | null;
                phone: string | null;
                user: { name?: string | null; email?: string | null } | null;
              }>).map((rep) => (
                <div
                  key={rep.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-mist bg-muted-bg/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-pine/10 flex items-center justify-center">
                      <span className="text-xs font-bold text-pine">
                        {(rep.user?.name || 'R').charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground font-body">
                        {rep.user?.name || 'Unknown'}
                      </p>
                      <p className="text-xs text-foreground/40 font-body">
                        {rep.email || rep.user?.email}
                        {rep.phone && ` · ${rep.phone}`}
                      </p>
                    </div>
                  </div>
                  <DeleteRepButton
                    repId={rep.id}
                    userId={rep.user_id}
                    operatorId={id}
                    repName={rep.user?.name || 'this rep'}
                  />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      {/* Bank Account */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-semibold text-foreground">Bank Account</h2>
            {bankAccount && bankAccount.status === 'pending_review' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 font-body">Review needed</span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {!bankAccount ? (
            <p className="text-sm text-foreground/40 font-body py-4 text-center">No bank account submitted yet.</p>
          ) : (
            <BankAccountPanel account={bankAccount} operatorId={id} />
          )}
        </CardContent>
      </Card>

      {/* Paystack Subaccount Split */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">Paystack Subaccount</h2>
              <p className="text-xs text-foreground/50 font-body mt-0.5">
                Configure direct fare payouts to this operator via Paystack Split Payments.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <SubaccountPanel
            operatorId={id}
            subaccountCode={(operator as { paystack_subaccount_code?: string | null }).paystack_subaccount_code ?? null}
            bankCode={(operator as { paystack_bank_code?: string | null }).paystack_bank_code ?? null}
            subaccountEnabled={Boolean((operator as { subaccount_enabled?: boolean }).subaccount_enabled)}
            globalEnabled={globalSubaccountEnabled}
            submittedBankName={bankAccount?.bank_name ?? null}
            submittedAccountNumber={bankAccount?.account_number ?? null}
            banks={banks}
          />
        </CardContent>
      </Card>
    </div>
  );
}
