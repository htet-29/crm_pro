import { Outlet } from 'react-router';
import BottomNavigation from '~/components/BottomNavigation';

const HomeLayout = () => {
  return (
    <div>
      <Outlet />
      <BottomNavigation activeScreen="dashboard" onNavigate={() => {}} />
    </div>
  );
};

export default HomeLayout;
