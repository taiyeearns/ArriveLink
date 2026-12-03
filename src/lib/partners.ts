/**
 * Registry of partner logo assets stored under /public/partners/.
 * Keys are normalized lowercase business names (alphanumeric only).
 * To add a new partner logo, place the image in public/partners/
 * and register its normalized name below.
 */
const PARTNER_LOGO_MAP: Record<string, string> = {
  ecobus: '/partners/ecobus-wordmark.webp',
};

function normalizePartnerKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Resolves the public logo path for a transport partner by business name,
 * or returns an explicit logoUrl when provided.
 */
export function getPartnerLogo(businessName: string, logoUrl?: string | null): string | null {
  if (logoUrl) return logoUrl;
  const key = normalizePartnerKey(businessName);
  if (PARTNER_LOGO_MAP[key]) return PARTNER_LOGO_MAP[key];

  for (const [slug, path] of Object.entries(PARTNER_LOGO_MAP)) {
    if (key.includes(slug)) return path;
  }

  return null;
}
