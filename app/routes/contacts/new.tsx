import { Form, redirect, useActionData, useNavigation, Link } from 'react-router';
import type { Route } from './+types/new';
import { ChevronLeft, Loader2 } from 'lucide-react';
import { ContactSchema, type ContactFieldErrors } from '~/lib/schemas';
import { apiFetch } from '~/lib/api';
import { CONTACT_STATUSES, STATUS_LABELS } from '~/constants';
import type { ContactsResponse } from '~/types';
import { z } from 'zod';

// H-7: Per-route meta
export function meta() {
  return [{ title: 'New Contact — CRM Pro' }];
}

// H-1 + H-6: Action validates with Zod then POSTs to json-server.
export const action = async ({ request }: Route.ActionArgs) => {
  const raw = Object.fromEntries(await request.formData());

  const result = ContactSchema.safeParse(raw);
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors as ContactFieldErrors };
  }

  // Derive 2-char avatar from initials
  const avatar = result.data.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  await apiFetch<ContactsResponse>('/contacts', {
    method: 'POST',
    body: JSON.stringify({ ...result.data, avatar, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }),
  });

  return redirect('/contacts');
};

// ── Reusable field wrapper ───────────────────────────────────────────────────
const Field = ({
  label,
  name,
  type = 'text',
  required,
  error,
  children,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  error?: string[];
  children?: React.ReactNode;
}) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={name} className="text-sm font-medium text-gray-700">
      {label}
      {required && <span className="ml-0.5 text-red-500">*</span>}
    </label>
    {children ?? (
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        className={`rounded-lg border px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-900 ${error ? 'border-red-400' : 'border-gray-300'
          }`}
      />
    )}
    {error && <p className="text-xs text-red-500">{error[0]}</p>}
  </div>
);

// ── Page component ───────────────────────────────────────────────────────────
const NewContactPage = () => {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';
  const errors = actionData?.errors;

  return (
    <>
      {/* Sticky header */}
      <div className="sticky top-1 z-10 flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-4">
        <Link
          to="/contacts"
          aria-label="Back to contacts"
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <ChevronLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <h1 className="text-lg font-bold text-gray-900">New Contact</h1>
      </div>

      <Form method="post" className="space-y-4 px-4 py-6">
        <Field label="Full name" name="name" required error={errors?.name}>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="Sarah Johnson"
            className={`rounded-lg border px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-900 ${errors?.name ? 'border-red-400' : 'border-gray-300'}`}
          />
        </Field>

        <Field label="Company" name="company" required error={errors?.company}>
          <input
            id="company"
            name="company"
            type="text"
            required
            placeholder="Acme Corp"
            className={`rounded-lg border px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-900 ${errors?.company ? 'border-red-400' : 'border-gray-300'}`}
          />
        </Field>

        <Field label="Email" name="email" type="email" required error={errors?.email}>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="sarah@example.com"
            className={`rounded-lg border px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-900 ${errors?.email ? 'border-red-400' : 'border-gray-300'}`}
          />
        </Field>

        <Field label="Phone" name="phone" type="tel" error={errors?.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+1 555-0123"
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </Field>

        {/* Status select */}
        <div className="flex flex-col gap-1">
          <label htmlFor="status" className="text-sm font-medium text-gray-700">
            Status<span className="ml-0.5 text-red-500">*</span>
          </label>
          <select
            id="status"
            name="status"
            required
            defaultValue="lead"
            className={`rounded-lg border px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-900 ${errors?.status ? 'border-red-400' : 'border-gray-300'}`}
          >
            {CONTACT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          {errors?.status && <p className="text-xs text-red-500">{errors.status[0]}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Saving…' : 'Save contact'}
        </button>
      </Form>
    </>
  );
};

export default NewContactPage;
