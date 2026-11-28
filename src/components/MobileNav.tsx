import { Link, NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { cn } from '../utils/format';
import { NAV_ITEMS } from './Sidebar';

// Five slots on a phone: the add button is a floating action, so Settings is reached from the header avatar.
const MOBILE_ITEMS = NAV_ITEMS.filter((item) => item.to !== '/settings');

export default function MobileNav() {
  return (
    <>
      <Link
        to="/transactions?new=1"
        aria-label="Add transaction"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-strong text-accent-fg shadow-[0_14px_30px_-10px_var(--accent)] transition active:scale-95 md:hidden"
      >
        <Plus className="h-6 w-6" aria-hidden />
      </Link>
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface-solid/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <ul className="grid grid-cols-5">
          {MOBILE_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition focus-visible:outline-accent',
                    isActive ? 'text-accent' : 'text-fg-muted',
                  )
                }
              >
                <Icon className="h-5 w-5" aria-hidden />
                <span>{label === 'Analytics' ? 'Insights' : label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
