import { Link } from 'react-router';
import type { ContactsResponse } from '~/types';
import { STATUS_LABELS, STATUS_COLORS } from '~/constants';

interface ContactProps {
  contact: ContactsResponse;
}

// H-2: Wrapped in Link so the card navigates to /contacts/:id.
// H-9: Status labels/colours pulled from constants, no inline magic strings.
const Contact = ({ contact }: ContactProps) => {
  return (
    <Link to={contact.id} className="block overflow-hidden rounded-xl">
      <div className="rounded-xl bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-900 font-medium text-white">
            {contact.avatar}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-medium text-gray-900">{contact.name}</h3>
            <p className="text-sm text-gray-600">{contact.company}</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_COLORS[contact.status]}`}
          >
            {STATUS_LABELS[contact.status]}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default Contact;
