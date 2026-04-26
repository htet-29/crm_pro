import { Outlet, useNavigation } from 'react-router';
import BottomNavigation from '~/components/BottomNavigation';

const HomeLayout = () => {
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* ── Global page-transition progress bar (C-2) ── */}
      <div
        role="progressbar"
        aria-hidden={!isLoading}
        aria-label="Page loading"
        className="fixed top-0 right-0 left-0 z-50 h-1 bg-blue-200"
      >
        <div
          className={`h-full bg-blue-900 transition-all duration-300 ease-in-out ${isLoading ? 'w-3/4 opacity-100' : 'w-0 opacity-0'}`}
        />
      </div>

      <Outlet />
      <BottomNavigation />
    </div>
  );
};

export default HomeLayout;
