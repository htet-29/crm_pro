import type { Route } from './+types/index';
import { Users, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import ActivityMetrics from '~/components/ActivityMetrics';
import RecentActivity from '~/components/RecentActivities';
import { ActivitiesIcons, FALLBACK_ICON } from '~/icons';
import type { MetricsResponse, ActivitiesResponse } from '~/types';
import { apiFetch } from '~/lib/api';

// H-7: Per-route meta
export function meta() {
  return [{ title: 'Dashboard — CRM Pro' }];
}

const METRIC_CONFIG = {
  leads: {
    label: 'New Leads',
    icon: Users,
    color: 'bg-blue-100 text-blue-900',
  },
  open_deals: {
    label: 'Open Deals Value',
    icon: DollarSign,
    color: 'bg-green-100 text-green-900',
  },
  tasks_due_today: {
    label: 'Tasks Due Today',
    icon: CheckCircle,
    color: 'bg-teal-100 text-teal-900',
  },
};

// H-10: Uses apiFetch instead of raw fetch
export const loader = async (): Promise<{
  metrics: MetricsResponse;
  activities: ActivitiesResponse[];
  greeting: string;
}> => {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const [metrics, activities] = await Promise.all([
    apiFetch<MetricsResponse>('/metrics'),
    apiFetch<ActivitiesResponse[]>('/activities'),
  ]);

  return { metrics, activities, greeting };
};

const Home = ({ loaderData }: Route.ComponentProps) => {
  const { metrics, activities, greeting } = loaderData as {
    metrics: MetricsResponse;
    activities: ActivitiesResponse[];
    greeting: string;
  };

  const displayMetrics = [
    { ...METRIC_CONFIG.leads, value: metrics.leads },
    { ...METRIC_CONFIG.open_deals, value: metrics.open_deals },
    { ...METRIC_CONFIG.tasks_due_today, value: metrics.tasks_due_today },
  ];

  const displayActivities = activities.map((activity) => {
    const IconComponent = ActivitiesIcons[activity.icon_name] || FALLBACK_ICON;

    return {
      ...activity,
      icon: IconComponent,
    };
  });

  return (
    <>
      <div className="bg-blue-900 px-6 py-8 text-white">
        <h1 className="text-2xl font-bold">{greeting}</h1>
        <p className="mt-1 text-blue-200">Here's your activity summary</p>
      </div>

      <div className="-mt-4 px-4">
        <ActivityMetrics metrics={displayMetrics} />
        <div className="mt-6">
          <h2 className="mb-3 text-lg font-bold text-gray-900">Recent Activity</h2>
          <div className="divide-y divide-gray-100 rounded-xl bg-white shadow-sm">
            {displayActivities.map((activity) => (
              <RecentActivity key={activity.id} activity={activity} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;

// ── Route-level Error Boundary (C-6) ────────────────────────────────────────
// Renders inside the layout so BottomNavigation stays visible on failure.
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
      <h2 className="text-lg font-bold text-gray-900">Failed to load dashboard</h2>
      <p className="max-w-xs text-sm text-gray-500">{message}</p>
      <a
        href="/"
        className="mt-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
      >
        Try again
      </a>
    </div>
  );
}
