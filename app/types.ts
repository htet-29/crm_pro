import type { LucideProps } from 'lucide-react';
import type { ActivitiesIcons } from './icons';

export type Screen = 'dashboard' | 'contacts' | 'tasks' | 'reports' | 'settings';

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
  company: string;
  action: string;
  time: string;
  icon_name: keyof IconMap;
};
