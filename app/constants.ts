// ── H-9: Centralised constants — eliminates magic strings across components ──

export const CONTACT_STATUSES = ['lead', 'qualified', 'customer'] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const STATUS_LABELS: Record<ContactStatus, string> = {
  lead: 'Lead',
  qualified: 'Qualified',
  customer: 'Customer',
};

export const STATUS_COLORS: Record<ContactStatus, string> = {
  lead: 'bg-blue-100 text-blue-900',
  qualified: 'bg-teal-100 text-teal-900',
  customer: 'bg-green-100 text-green-900',
};
