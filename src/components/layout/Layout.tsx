import { Outlet, useLocation } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function Layout() {
  const location = useLocation();

  // Hide bottom nav on certain pages
  const hideBottomNav = location.pathname.startsWith('/workout/active') ||
                        location.pathname.startsWith('/search') ||
                        location.pathname.startsWith('/notifications') ||
                        location.pathname.startsWith('/wellness-goals') ||
                        location.pathname.startsWith('/personal-records');

  return (
    <div className="min-h-screen bg-dark flex flex-col">
      {/* Fixed glow background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        {/* Main top-left glow */}
        <div
          className="absolute"
          style={{
            top: '-20%',
            left: '-10%',
            width: '70%',
            height: '60%',
            background: 'radial-gradient(ellipse at center, rgba(94, 200, 234, 0.275) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        {/* Secondary top-right glow */}
        <div
          className="absolute"
          style={{
            top: '5%',
            right: '-20%',
            width: '50%',
            height: '40%',
            background: 'radial-gradient(ellipse at center, rgba(94, 200, 234, 0.1875) 0%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />
      </div>

      <main className={`flex-1 relative ${hideBottomNav ? '' : 'pb-24'}`} style={{ zIndex: 1 }}>
        <Outlet />
      </main>
      {!hideBottomNav && <BottomNav />}
    </div>
  );
}
