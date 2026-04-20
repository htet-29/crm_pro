import type { Route } from './+types/index';
import { Users, DollarSign, CheckCircle } from 'lucide-react';
import ActivityMetrics from '~/components/ActivityMetrics';
import { ActivitiesIcons, FALLBACK_ICON } from '~/icons';
import type { MetricsResponse, ActivitiesResponse } from '~/types';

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

export const loader = async ({
  request,
}: Route.LoaderArgs): Promise<{
  metrics: MetricsResponse;
  activities: ActivitiesResponse[];
  greeting: string;
}> => {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const url = new URL(request.url);

  const [metricsRes, activitisRes] = await Promise.all([
    fetch(`${import.meta.env.VITE_API_URL}/metrics`),
    fetch(`${import.meta.env.VITE_API_URL}/activities`),
  ]);
  if (!metricsRes.ok || !activitisRes.ok) throw new Error('failed to fetch metrics or activities');

  const metrics: MetricsResponse = await metricsRes.json();
  const activities: ActivitiesResponse[] = await activitisRes.json();

  return {
    metrics,
    activities,
    greeting,
  };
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
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-blue-900 px-6 py-8 text-white">
        <h1 className="text-2xl font-bold">{greeting}</h1>
        <p className="mt-1 text-blue-200">Here's your activity summary</p>
      </div>

      <div className="-mt-4 px-4">
        <ActivityMetrics metrics={displayMetrics} />
        <div className="mt-6">
          <h2 className="mb-3 text-lg font-bold text-gray-900">Recent Activity</h2>
          <div className="bg-whitte divide-y divide-gray-100 rounded-xl shadow-sm">
            {displayActivities.map((activity, index) => (
              <div key={index} className="flex items-start gap-3 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
                  <activity.icon className="h-5 w-5 text-gray-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.contact}</p>
                  <p className="text-sm text-gray-600">{activity.company}</p>
                  {} <p className="mt-1 text-xs text-gray-500">{activity.action}</p>
                </div>
                <span className="shrink-0 text-xs text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
