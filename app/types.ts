import type { LucideProps } from 'lucide-react';
import type { ActivitiesIcons } from './icons';

export type MetricsResponse = {
  leads: number;
  open_deals: number;
  tasks_due_today: number;
};

export type Metric = {
  label: string;
  value: number;
  icon: React.ForwardRefExoticComponent<
    Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>
  >;
  color: string;
};

type IconMap = typeof ActivitiesIcons;

export type ActivitiesResponse = {
  id: string;
  type: string;
  contact: string;
  contact_id: string; // H-5: FK to contacts.id — enables linking activities → detail page
  company: string;
  action: string;
  created_at: string; // H-4: ISO 8601 timestamp — rendered with date-fns
  icon_name: keyof IconMap;
};

export type Status = 'lead' | 'qualified' | 'customer';

export type ContactsResponse = {
  id: string;
  name: string;
  company: string;
  status: Status;
  avatar: string;
  email: string;
  phone: string;
};
