import { LayoutDashboard, Users, CheckSquare, BarChart3, Settings } from 'lucide-react';
import { NavLink } from 'react-router';

const BottomNavigation = () => {
  const navItems = [
    { path: '/', label: 'Home', icon: LayoutDashboard },
    { path: '/contacts', label: 'Contacts', icon: Users },
    { path: '/tasks', label: 'Tasks', icon: CheckSquare },
    { path: '/reports', label: 'Reports', icon: BarChart3 },
    { path: '/settings', label: 'More', icon: Settings },
  ];

  return (
    <div className="safe-area-inset-bottom fixed right-0 bottom-0 left-0 z-20 border-t border-gray-200 bg-white">
      <div className="flex items-center justify-around px-1 py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-lg p-2 transition-colors ${isActive ? 'text-blue-900' : 'text-gray-600'}`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`h-5 w-5 ${isActive ? 'fill-blue-900' : ''}`} />
                <span className="text-xs font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default BottomNavigation;
