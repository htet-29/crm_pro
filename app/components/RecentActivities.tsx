import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { formatDistanceToNow } from 'date-fns';

interface RecentActivityProps {
  activity: {
    icon: LucideIcon;
    id: string;
    type: string;
    contact: string;
    contact_id: string; // H-5: FK used to link to /contacts/:id
    company: string;
    action: string;
    created_at: string; // H-4: ISO 8601 — converted to relative string via date-fns
    icon_name: string;
  };
}

const RecentActivity = ({ activity }: RecentActivityProps) => {
  // H-4: Render timestamp as relative human-readable string
  const relativeTime = formatDistanceToNow(new Date(activity.created_at), { addSuffix: true });

  return (
    <div className="flex items-start gap-3 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
        <activity.icon className="h-5 w-5 text-gray-600" />
      </div>
      <div className="min-w-0 flex-1">
        {/* H-5: Contact name is now a link to the contact detail page */}
        <Link
          to={`/contacts/${activity.contact_id}`}
          className="text-sm font-medium text-gray-900 hover:text-blue-900 hover:underline"
        >
          {activity.contact}
        </Link>
        <p className="text-sm text-gray-600">{activity.company}</p>
        <p className="mt-1 text-xs text-gray-500">{activity.action}</p>
      </div>
      <span className="shrink-0 text-xs text-gray-500">{relativeTime}</span>
    </div>
  );
};

export default RecentActivity;
