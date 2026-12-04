'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getPartnerLogo } from '@/lib/partners';
import { updateOperator } from '../actions';

interface EditOperatorFormProps {
  operator: {
    id: string;
    business_name: string;
    status: string;
    tagline?: string | null;
    bio?: string | null;
    logo_url?: string | null;
  };
}

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export function EditOperatorForm({ operator }: EditOperatorFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const builtinLogo = getPartnerLogo(operator.business_name);
  const displayedLogo = previewUrl
    ? previewUrl
    : removeLogo
      ? null
      : (operator.logo_url || builtinLogo);
  const hasCustomStoredLogo = Boolean(operator.logo_url) && !removeLogo;
  const usingBuiltinFallback = !previewUrl && !operator.logo_url && Boolean(builtinLogo);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError('');
    setSuccess('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setError('Please choose a PNG, JPG, or WebP image.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Photo must be 4MB or smaller.');
      e.target.value = '';
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveLogo(false);
  }

  function handleRemovePhoto() {
    setError('');
    setSuccess('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (operator.logo_url) {
      setRemoveLogo(true);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    if (selectedFile) {
      formData.set('logo', selectedFile);
    } else {
      formData.delete('logo');
    }
    if (removeLogo) {
      formData.set('remove_logo', 'true');
    }

    const result = await updateOperator(operator.id, formData);

    if (result.error) {
      setError(result.error);
    } else {
      setSuccess('Operator profile updated successfully.');
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setSelectedFile(null);
      setRemoveLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Photo / Logo upload */}
      <div className="flex flex-col gap-2">
        <label className="font-body text-sm font-medium text-foreground">
          Company Photo / Logo
        </label>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl border border-mist dark:border-white/10 bg-muted-bg/40 dark:bg-white/[0.02]">
          <div className="w-24 h-20 rounded-2xl bg-white dark:bg-dark-surface border border-mist dark:border-white/10 flex items-center justify-center overflow-hidden shrink-0 p-2">
            {displayedLogo ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={displayedLogo}
                alt={`${operator.business_name} logo`}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="font-display text-2xl font-bold text-foreground/60">
                {operator.business_name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                name="logo"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
                id={`operator-logo-${operator.id}`}
              />
              <label
                htmlFor={`operator-logo-${operator.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold font-body bg-forest text-white hover:bg-pine transition-colors cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                {displayedLogo ? 'Change Photo' : 'Upload Photo'}
              </label>

              {(selectedFile || hasCustomStoredLogo) && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium font-body border border-mist dark:border-white/10 text-foreground/70 hover:text-error hover:border-error/40 transition-colors cursor-pointer"
                >
                  Remove Photo
                </button>
              )}
            </div>

            <p className="text-xs text-foreground/50 font-body">
              PNG, JPG, or WebP up to 4MB. Displayed on the partner showcase and public operator page.
            </p>
            {selectedFile && (
              <p className="text-xs text-emerald font-body font-medium">
                Selected: {selectedFile.name} (click Save Changes to upload)
              </p>
            )}
            {usingBuiltinFallback && (
              <p className="text-xs text-foreground/40 font-body">
                Currently showing the built-in partner logo. Upload a photo to replace it.
              </p>
            )}
            {removeLogo && (
              <p className="text-xs text-amber-600 dark:text-amber-400 font-body">
                Uploaded photo will be removed when you save changes.
              </p>
            )}
          </div>
        </div>
      </div>

      <Input
        label="Business Name"
        name="business_name"
        defaultValue={operator.business_name}
        showRequiredMark
        required
      />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`operator-status-${operator.id}`}
          className="font-body text-sm font-medium text-foreground"
        >
          Status
        </label>
        <select
          id={`operator-status-${operator.id}`}
          name="status"
          defaultValue={operator.status}
          className="w-full px-4 py-3 rounded-xl border border-mist dark:border-white/10 font-body text-base text-foreground bg-white dark:bg-dark-surface focus:outline-none focus:ring-2 focus:ring-pine/30 focus:border-pine transition-all duration-200"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <Input
        label="Tagline"
        name="tagline"
        defaultValue={operator.tagline ?? ''}
        placeholder="e.g. Move well. Arrive ready."
        hint="Short one-line summary shown in the partner showcase and profile header."
        maxLength={120}
      />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`operator-bio-${operator.id}`}
          className="font-body text-sm font-medium text-foreground"
        >
          About / Bio
        </label>
        <textarea
          id={`operator-bio-${operator.id}`}
          name="bio"
          rows={4}
          defaultValue={operator.bio ?? ''}
          maxLength={1000}
          placeholder="Describe the transport company, service standards, and passenger experience..."
          className="w-full px-4 py-3 rounded-xl border border-mist dark:border-white/10 font-body text-base text-foreground placeholder:text-foreground/30 bg-white dark:bg-dark-surface focus:outline-none focus:ring-2 focus:ring-pine/30 focus:border-pine transition-all duration-200 resize-y"
        />
        <p className="text-xs text-foreground/40 font-body">
          Shown in the About section on the operator&apos;s public profile page.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-error-bg border border-error-border">
          <p className="text-sm text-error font-body">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-3 rounded-xl bg-mist dark:bg-emerald/10 border border-emerald/20">
          <p className="text-sm text-pine dark:text-emerald font-body">{success}</p>
        </div>
      )}

      <Button type="submit" loading={loading} size="sm">
        Save Changes
      </Button>
    </form>
  );
}
