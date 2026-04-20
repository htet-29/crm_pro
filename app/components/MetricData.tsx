import type { Metric } from '~/types';

interface MetricDataProps {
  metric: Metric;
}

const MetricData = ({ metric }: MetricDataProps) => {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{metric.label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{metric.value}</p>
        </div>
        <div className={`h-12 w-12 rounded-lg ${metric.color} flex items-center justify-center`}>
          <metric.icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

export default MetricData;
