import { CheckSquare } from 'lucide-react';

export function meta() {
  return [{ title: 'Tasks — CRM Pro' }];
}

const TasksPage = () => {
  return (
    <>
      {/* Page header */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        </div>
      </div>

      {/* Empty state */}
      <div className="flex flex-col items-center gap-4 px-6 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-100">
          <CheckSquare className="h-10 w-10 text-blue-900" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">No tasks yet</h2>
          <p className="mt-1 max-w-xs text-sm text-gray-500">
            Tasks and follow-ups will appear here. This feature is coming soon.
          </p>
        </div>
        <span className="rounded-full bg-blue-100 px-4 py-1.5 text-xs font-semibold text-blue-900">
          Coming soon
        </span>
      </div>
    </>
  );
};

export default TasksPage;
