import type { Route } from './+types/index';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import SearchBar from '~/components/SearchBar';
import type { ContactsResponse } from '~/types';

export const loader = async (): Promise<{ contacts: ContactsResponse[] }> => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/contacts`);
  if (!res.ok) throw new Error('failed to fetch contacts');
  const contacts: ContactsResponse[] = await res.json();

  return { contacts };
};

const ContactsPage = ({ loaderData }: Route.ComponentProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  const { contacts } = loaderData as { contacts: ContactsResponse[] };

  const filterContacts = contacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.company.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getStatusColor = (status: ContactsResponse['status']) => {
    switch (status) {
      case 'lead':
        return 'bg-blue-100 text-blue-900';
      case 'qualified':
        return 'bg-teal-100 text-teal-900';
      case 'customer':
        return 'bg-green-100 text-green-900';
    }
  };

  const getStatusLabel = (status: ContactsResponse['status']) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };
  return (
    <>
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="px-4 py-4">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">Contacts</h1>
          <SearchBar searchQuery={searchQuery} onInputChange={setSearchQuery} />
        </div>
      </div>

      <div className="space-y-2 px-4 py-4">
        {filterContacts.map((contact) => (
          <div key={contact.id} className="oveflow-hidden relative">
            <div className="cursor-pointer rounded-xl bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-900 font-medium text-white">
                  {contact.avatar}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-gray-900">{contact.name}</h3>
                  <p className="text-sm text-gray-600">{contact.company}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(contact.status)}`}
                >
                  {getStatusLabel(contact.status)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => {}}
        className="fixed right-6 bottom-24 flex h-14 w-14 items-center justify-center rounded-full bg-blue-900 text-white shadow-lg transition-colors hover:bg-blue-800"
      >
        <Plus className="h-6 w-6" />
      </button>
    </>
  );
};

export default ContactsPage;
