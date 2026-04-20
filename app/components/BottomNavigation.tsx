import { LayoutDashboard, Users, CheckSquare, BarChart3, Settings } from 'lucide-react';
import { type Screen } from '~/types';

interface BottomNavigationProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

const BottomNavigation = ({ activeScreen, onNavigate }: BottomNavigationProps) => {
  const navItems = [
    { id: 'dashboard' as Screen, label: 'Home', icon: LayoutDashboard },
    { id: 'contacts' as Screen, label: 'Contacts', icon: Users },
    { id: 'tasks' as Screen, label: 'Tasks', icon: CheckSquare },
    { id: 'reports' as Screen, label: 'Reports', icon: BarChart3 },
    { id: 'settings' as Screen, label: 'More', icon: Settings },
  ];

  return (
    <div className="safe-area-inset-bottom fixed right-0 bottom-0 left-0 z-20 border-t border-gray-200 bg-white">
      <div className="flex items-center justify-around px-1 py-2">
        {navItems.map((item) => {
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-lg p-2 transition-colors ${isActive ? 'text-blue-900' : 'text-gray-600'}`}
            >
              <item.icon className={`h-5 w-5 ${isActive ? 'fill-blue-900' : ''}`} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNavigation;
