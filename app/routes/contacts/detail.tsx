import type { Route } from './+types/detail';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router';
import { ChevronLeft, Mail, Phone, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { apiFetch } from '~/lib/api';
import { STATUS_LABELS, STATUS_COLORS } from '~/constants';
import { ActivitiesIcons, FALLBACK_ICON } from '~/icons';
import type { ContactsResponse, ActivitiesResponse } from '~/types';

// H-7: Per-route meta from loader data
export function meta({ data }: Route.MetaArgs) {
  const name = (data as { contact: ContactsResponse } | undefined)?.contact?.name;
  return [{ title: name ? `${name} — CRM Pro` : 'Contact — CRM Pro' }];
}

// H-2 + H-10: Loader fetches contact + their activities in parallel
export const loader = async ({ params }: Route.LoaderArgs) => {
  const [contact, activities] = await Promise.all([
    apiFetch<ContactsResponse>(`/contacts/${params.id}`),
    apiFetch<ActivitiesResponse[]>(`/activities?contact_id=${params.id}`),
  ]);
  return { contact, activities };
};

const ContactDetailPage = ({ loaderData }: Route.ComponentProps) => {
  const { contact, activities } = loaderData as {
    contact: ContactsResponse;
    activities: ActivitiesResponse[];
  };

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
        <h1 className="text-lg font-bold text-gray-900">Contact</h1>
      </div>

      <div className="px-4 py-6">
        {/* Avatar + name */}
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-900 text-2xl font-bold text-white">
            {contact.avatar}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{contact.name}</h2>
            <p className="text-sm text-gray-600">{contact.company}</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLORS[contact.status]}`}
          >
            {STATUS_LABELS[contact.status]}
          </span>
        </div>

        {/* Contact info */}
        <div className="mb-6 divide-y divide-gray-100 rounded-xl bg-white shadow-sm">
          <a
            href={`mailto:${contact.email}`}
            className="flex items-center gap-3 p-4 transition-colors hover:bg-gray-50"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100">
              <Mail className="h-4 w-4 text-blue-900" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-sm font-medium text-gray-900">{contact.email}</p>
            </div>
          </a>
          <a
            href={`tel:${contact.phone}`}
            className="flex items-center gap-3 p-4 transition-colors hover:bg-gray-50"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100">
              <Phone className="h-4 w-4 text-teal-800" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Phone</p>
              <p className="text-sm font-medium text-gray-900">{contact.phone}</p>
            </div>
          </a>
        </div>

        {/* Recent interactions — H-4: date-fns timestamps */}
        <h3 className="mb-3 text-base font-bold text-gray-900">Recent interactions</h3>
        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">No interactions recorded yet</p>
        ) : (
          <div className="divide-y divide-gray-100 rounded-xl bg-white shadow-sm">
            {activities.map((activity) => {
              const Icon = ActivitiesIcons[activity.icon_name] ?? FALLBACK_ICON;
              return (
                <div key={activity.id} className="flex items-start gap-3 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                    <Icon className="h-4 w-4 text-gray-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                    <p className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default ContactDetailPage;

// ── Route-level Error Boundary ───────────────────────────────────────────────
export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? error.status === 404
      ? 'This contact could not be found.'
      : `${error.status} — ${error.data || error.statusText}`
    : 'An unexpected error occurred.';

  return (
    <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
        <AlertCircle className="h-8 w-8 text-red-600" />
      </div>
      <h2 className="text-lg font-bold text-gray-900">Contact not found</h2>
      <p className="max-w-xs text-sm text-gray-500">{message}</p>
      <Link
        to="/contacts"
        className="mt-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
      >
        Back to contacts
      </Link>
    </div>
  );
}
