import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Dumbbell, TrendingUp, Rss } from 'lucide-react';
import { useBottomSheet } from '../../contexts/BottomSheetContext';

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/workouts', icon: Dumbbell, label: 'Workouts' },
  { to: '/progress', icon: TrendingUp, label: 'Progress' },
  { to: '/social', icon: Rss, label: 'Feed' },
];

// Routes where the bottom nav should be hidden
const hiddenRoutes = ['/workout/new', '/workout/edit', '/workout/active', '/exercise/'];

export default function BottomNav() {
  const location = useLocation();
  const { isAnySheetOpen } = useBottomSheet();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Check if current route should hide the nav, or if any bottom sheet is open
  const shouldHide = hiddenRoutes.some(route => location.pathname.startsWith(route)) || isAnySheetOpen;

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY;

      // Only trigger hide/show after scrolling more than 10px
      if (Math.abs(scrollDelta) < 10) return;

      if (scrollDelta > 0 && currentScrollY > 100) {
        // Scrolling down & past threshold - hide
        setIsVisible(false);
      } else if (scrollDelta < 0) {
        // Scrolling up - show
        setIsVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Don't render on certain routes
  if (shouldHide) return null;

  return (
    <nav
      data-bottom-nav
      className={`fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 transition-transform duration-300 ${
        isVisible ? 'translate-y-0' : 'translate-y-full'
      }`}
      style={{
        background: 'rgba(28, 28, 30, 0.6)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}
    >
      <div className="flex justify-around items-center pt-3 pb-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                <span className="nav-item-label">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
