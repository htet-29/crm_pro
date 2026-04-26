import { useRef, useState } from 'react';
import type { Route } from './+types/index';
import type { ContactsResponse } from '~/types';
import { Plus, AlertCircle, Users } from 'lucide-react';
import { isRouteErrorResponse, Link, useRouteError, useSearchParams } from 'react-router';
import SearchBar from '~/components/SearchBar';
import Contact from './Contact';
import { apiFetch } from '~/lib/api';

// H-7: Per-route meta tag
export function meta() {
  return [{ title: 'Contacts — CRM Pro' }];
}

// H-3 + H-10: Loader reads ?q= from URL and delegates filtering to json-server.
export const loader = async ({
  request,
}: Route.LoaderArgs): Promise<{ contacts: ContactsResponse[]; q: string }> => {
  const q = new URL(request.url).searchParams.get('q') ?? '';
  const path = q ? `/contacts?q=${encodeURIComponent(q)}` : '/contacts';
  const contacts = await apiFetch<ContactsResponse[]>(path);
  return { contacts, q };
};

const ContactsPage = ({ loaderData }: Route.ComponentProps) => {
  const { contacts, q } = loaderData as { contacts: ContactsResponse[]; q: string };
  const [searchParams, setSearchParams] = useSearchParams();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // inputValue drives the visible input instantly (no lag).
  // The debounced setSearchParams triggers the loader only after the user
  // pauses typing — see explanation below.
  const [inputValue, setInputValue] = useState(q);

  const handleSearch = (value: string) => {
    setInputValue(value); // ← immediate: input never lags
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set('q', value);
          else next.delete('q');
          return next;
        },
        { replace: true },
      );
    }, 300); // ← 300 ms: server call fires only after typing pauses
  };


  return (
    <>
      <div className="sticky top-1 z-10 border-b border-gray-200 bg-white">
        <div className="px-4 py-4">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">Contacts</h1>
          <SearchBar searchQuery={inputValue} onInputChange={handleSearch} />
        </div>
      </div>

      <div className="space-y-2 px-4 py-4">
          {contacts.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-gray-400">
            <Users className="h-12 w-12" />
            <p className="text-sm">{q ? `No contacts match "${q}"` : 'No contacts yet'}</p>
          </div>
        ) : (
          contacts.map((contact) => <Contact key={contact.id} contact={contact} />)
        )}
      </div>

      {/* H-1: FAB now links to /contacts/new instead of no-op onClick */}
      <Link
        to="new"
        aria-label="Add new contact"
        className="fixed right-6 bottom-24 flex h-14 w-14 items-center justify-center rounded-full bg-blue-900 text-white shadow-lg transition-colors hover:bg-blue-800"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </>
  );
};

export default ContactsPage;

// ── Route-level Error Boundary ───────────────────────────────────────────────
export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} — ${error.data || error.statusText}`
    : error instanceof Error
      ? error.message
      : 'An unexpected error occurred.';

  return (
    <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
        <AlertCircle className="h-8 w-8 text-red-600" />
      </div>
      <h2 className="text-lg font-bold text-gray-900">Failed to load contacts</h2>
      <p className="max-w-xs text-sm text-gray-500">{message}</p>
      <a
        href="/contacts"
        className="mt-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
      >
        Try again
      </a>
    </div>
  );
}
