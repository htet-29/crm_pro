import { Outlet } from 'react-router';
import BottomNavigation from '~/components/BottomNavigation';

const HomeLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Outlet />
      <BottomNavigation />
    </div>
  );
};

export default HomeLayout;
