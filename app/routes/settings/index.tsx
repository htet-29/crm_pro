import { Settings } from 'lucide-react';

export function meta() {
  return [{ title: 'Settings — CRM Pro' }];
}

const SettingsPage = () => {
  return (
    <>
      {/* Page header */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        </div>
      </div>

      {/* Empty state */}
      <div className="flex flex-col items-center gap-4 px-6 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gray-100">
          <Settings className="h-10 w-10 text-gray-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">Settings</h2>
          <p className="mt-1 max-w-xs text-sm text-gray-500">
            Account preferences, notifications, and team management will be configured here.
          </p>
        </div>
        <span className="rounded-full bg-gray-200 px-4 py-1.5 text-xs font-semibold text-gray-700">
          Coming soon
        </span>
      </div>
    </>
  );
};

export default SettingsPage;
