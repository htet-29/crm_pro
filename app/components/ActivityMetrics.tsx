import type { Metric } from '~/types';
import MetricData from './MetricData';

interface ActivityMetricsProps {
  metrics: Metric[];
}

const ActivityMetrics = ({ metrics }: ActivityMetricsProps) => {
  return (
    <div className="grid grid-cols-1 gap-3">
      {metrics.map((metric) => (
        <MetricData key={metric.label} metric={metric} />
      ))}
    </div>
  );
};

export default ActivityMetrics;
