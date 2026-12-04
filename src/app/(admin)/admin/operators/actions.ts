'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { createPaystackSubaccount } from '@/lib/paystack';

const LOGO_BUCKET = 'operator-logos';
const MAX_LOGO_BYTES = 4 * 1024 * 1024;
const ALLOWED_LOGO_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

/** Ensure the current authenticated user is an admin before mutating operator profiles */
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

function extractBucketObjectPath(publicUrl: string | null | undefined): string | null {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${LOGO_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split('?')[0]);
}

async function ensureLogoBucket(admin: ReturnType<typeof createAdminClient>) {
  const { data: bucket } = await admin.storage.getBucket(LOGO_BUCKET);
  if (bucket) return null;

  const { error } = await admin.storage.createBucket(LOGO_BUCKET, {
    public: true,
    fileSizeLimit: MAX_LOGO_BYTES,
    allowedMimeTypes: Object.keys(ALLOWED_LOGO_TYPES),
  });
  return error?.message ?? null;
}

// --------------------------------------------------------------------------
// Operators
// --------------------------------------------------------------------------

export async function getOperators() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('operators')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function getOperator(id: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('operators')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function createOperator(formData: FormData) {
  const businessName = formData.get('business_name') as string;

  if (!businessName?.trim()) {
    return { error: 'Business name is required' };
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('operators')
    .insert({ business_name: businessName.trim() })
    .select()
    .single();

  if (error) return { error: error.message };

  // Also create a wallet for this operator
  await supabase.from('wallets').insert({ operator_id: data.id });

  revalidatePath('/admin/operators');
  return { data };
}

export async function updateOperator(id: string, formData: FormData) {
  const authError = await requireAdmin();
  if (authError) return { error: authError };

  const businessName = (formData.get('business_name') as string | null)?.trim() ?? '';
  const status = (formData.get('status') as string | null)?.trim() ?? '';
  const tagline = (formData.get('tagline') as string | null)?.trim() || null;
  const bio = (formData.get('bio') as string | null)?.trim() || null;
  const removeLogo = formData.get('remove_logo') === 'true';
  const logoEntry = formData.get('logo');
  const logoFile = logoEntry instanceof File && logoEntry.size > 0 ? logoEntry : null;

  if (!businessName) {
    return { error: 'Business name is required' };
  }

  const supabase = createAdminClient();

  // Fetch existing row so we know the prior logo_url if replaced/removed
  const { data: existing, error: fetchError } = await supabase
    .from('operators')
    .select('*')
    .eq('id', id)
    .single();

  if (fetchError || !existing) {
    return { error: fetchError?.message || 'Operator not found' };
  }

  const updates: Record<string, string | null> = {
    business_name: businessName,
    tagline,
    bio,
  };
  if (status) updates.status = status;

  const previousLogoUrl = (existing as { logo_url?: string | null }).logo_url ?? null;

  if (logoFile) {
    const ext = ALLOWED_LOGO_TYPES[logoFile.type];
    if (!ext) {
      return { error: 'Please upload a PNG, JPG, or WebP image' };
    }
    if (logoFile.size > MAX_LOGO_BYTES) {
      return { error: 'Photo must be 4MB or smaller' };
    }

    const bucketErr = await ensureLogoBucket(supabase);
    if (bucketErr) {
      return { error: `Could not prepare image storage: ${bucketErr}` };
    }

    const objectPath = `${id}/logo-${Date.now()}.${ext}`;
    const buffer = Buffer.from(await logoFile.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from(LOGO_BUCKET)
      .upload(objectPath, buffer, {
        contentType: logoFile.type,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return { error: `Photo upload failed: ${uploadError.message}` };
    }

    const { data: urlData } = supabase.storage
      .from(LOGO_BUCKET)
      .getPublicUrl(objectPath);

    updates.logo_url = urlData.publicUrl;
  } else if (removeLogo) {
    updates.logo_url = null;
  }

  const { data, error } = await supabase
    .from('operators')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.message.includes('logo_url')) {
      return {
        error: 'Database migration 016_operator_logo.sql has not been run in Supabase yet. Run it first to save operator photos.',
      };
    }
    return { error: error.message };
  }

  // Clean up old custom uploaded photo if replaced or removed
  if ((logoFile || removeLogo) && previousLogoUrl) {
    const oldPath = extractBucketObjectPath(previousLogoUrl);
    if (oldPath) {
      await supabase.storage.from(LOGO_BUCKET).remove([oldPath]);
    }
  }

  revalidatePath('/admin/operators');
  revalidatePath(`/admin/operators/${id}`);
  revalidatePath(`/operators/${id}`);
  revalidatePath('/landing');
  revalidatePath('/');
  return { data };
}

// --------------------------------------------------------------------------
// Operator Reps
// --------------------------------------------------------------------------

export async function getOperatorReps(operatorId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('operator_reps')
    .select(`
      *,
      user:users(id, name, email, role)
    `)
    .eq('operator_id', operatorId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function createOperatorRep(operatorId: string, formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone') as string;
  const password = formData.get('password') as string;

  if (!name?.trim()) return { error: 'Name is required' };
  if (!email?.trim()) return { error: 'Email is required' };
  if (!password || password.length < 6) return { error: 'Password must be at least 6 characters' };

  const supabase = createAdminClient();

  // 1. Create auth user with operator_rep role
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: email.trim(),
    password,
    email_confirm: true, // Auto-confirm - admin is creating this user
    user_metadata: {
      name: name.trim(),
      phone: phone?.trim() || '',
      role: 'operator_rep',
    },
  });

  if (authError) return { error: authError.message };
  if (!authData.user) return { error: 'Failed to create user' };

  // 2. Create operator_reps link
  const { error: repError } = await supabase
    .from('operator_reps')
    .insert({
      operator_id: operatorId,
      user_id: authData.user.id,
      email: email.trim(),
      phone: phone?.trim() || null,
    });

  if (repError) {
    // Rollback: delete the auth user if rep creation fails
    await supabase.auth.admin.deleteUser(authData.user.id);
    return { error: repError.message };
  }

  revalidatePath(`/admin/operators/${operatorId}`);
  return { data: authData.user };
}

export async function deleteOperatorRep(repId: string, userId: string, operatorId: string) {
  const supabase = createAdminClient();

  // Delete the rep record
  const { error: repError } = await supabase
    .from('operator_reps')
    .delete()
    .eq('id', repId);

  if (repError) return { error: repError.message };

  // Delete the auth user
  await supabase.auth.admin.deleteUser(userId);

  revalidatePath(`/admin/operators/${operatorId}`);
  return { success: true };
}

// --------------------------------------------------------------------------
// Bank accounts
// --------------------------------------------------------------------------

export async function getOperatorBankAccount(operatorId: string) {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('bank_accounts')
    .select('*')
    .eq('operator_id', operatorId)
    .maybeSingle();
  return data;
}

export async function reviewBankAccount(accountId: string, decision: 'approved' | 'rejected', operatorId: string) {
  const authError = await requireAdmin();
  if (authError) return { error: authError };

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('bank_accounts')
    .update({ status: decision, reviewed_at: new Date().toISOString() })
    .eq('id', accountId);

  if (error) return { error: error.message };
  revalidatePath(`/admin/operators/${operatorId}`);
  return { success: true };
}

// --------------------------------------------------------------------------
// Paystack Subaccounts
// --------------------------------------------------------------------------

export async function createOperatorSubaccount(operatorId: string, formData: FormData) {
  const authError = await requireAdmin();
  if (authError) return { error: authError };

  const bankCode = (formData.get('bank_code') as string | null)?.trim() ?? '';
  const accountNumber = (formData.get('account_number') as string | null)?.trim() ?? '';
  const enableImmediately = formData.get('enable_immediately') === 'true';

  if (!bankCode) return { error: 'Please select a bank' };
  if (!/^\d{10}$/.test(accountNumber)) {
    return { error: 'Account number must be 10 digits' };
  }

  const supabase = createAdminClient();
  const { data: operator, error: opErr } = await supabase
    .from('operators')
    .select('id, business_name')
    .eq('id', operatorId)
    .single();

  if (opErr || !operator) return { error: 'Operator not found' };

  const result = await createPaystackSubaccount({
    businessName: operator.business_name,
    settlementBankCode: bankCode,
    accountNumber,
    percentageCharge: 1,
  });

  if (result.error || !result.subaccountCode) {
    return { error: result.error || 'Failed to create Paystack subaccount' };
  }

  const { error: updateErr } = await supabase
    .from('operators')
    .update({
      paystack_subaccount_code: result.subaccountCode,
      paystack_bank_code: bankCode,
      subaccount_enabled: enableImmediately,
    })
    .eq('id', operatorId);

  if (updateErr) {
    if (updateErr.message.includes('paystack_subaccount_code')) {
      return {
        error: `Created subaccount ${result.subaccountCode} on Paystack, but migration 017_paystack_subaccounts.sql has not been run in Supabase yet.`,
      };
    }
    return { error: updateErr.message };
  }

  revalidatePath(`/admin/operators/${operatorId}`);
  return { subaccountCode: result.subaccountCode };
}

export async function saveManualSubaccountCode(operatorId: string, formData: FormData) {
  const authError = await requireAdmin();
  if (authError) return { error: authError };

  const code = (formData.get('paystack_subaccount_code') as string | null)?.trim() || null;
  if (code && !code.startsWith('ACCT_')) {
    return { error: 'Paystack subaccount codes usually start with ACCT_' };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('operators')
    .update({
      paystack_subaccount_code: code,
      subaccount_enabled: code ? true : false,
    })
    .eq('id', operatorId);

  if (error) {
    if (error.message.includes('paystack_subaccount_code')) {
      return { error: 'Please run migration 017_paystack_subaccounts.sql in Supabase first.' };
    }
    return { error: error.message };
  }

  revalidatePath(`/admin/operators/${operatorId}`);
  return { success: true };
}

export async function toggleOperatorSubaccount(operatorId: string, enabled: boolean) {
  const authError = await requireAdmin();
  if (authError) return { error: authError };

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('operators')
    .update({ subaccount_enabled: enabled })
    .eq('id', operatorId);

  if (error) {
    if (error.message.includes('subaccount_enabled')) {
      return { error: 'Please run migration 017_paystack_subaccounts.sql in Supabase first.' };
    }
    return { error: error.message };
  }

  revalidatePath(`/admin/operators/${operatorId}`);
  return { success: true };
}
