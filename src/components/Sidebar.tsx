import { NavLink } from 'react-router-dom';
import { ChartNoAxesColumn, LayoutDashboard, PanelLeftClose, PanelLeftOpen, PiggyBank, Settings, Target, Wallet, ArrowLeftRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../utils/format';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesColumn },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface backdrop-blur-xl transition-[width] duration-300 ease-out md:flex',
        collapsed ? 'w-20' : 'w-64',
      )}
    >
      <div className={cn('flex h-16 items-center gap-3 px-4', collapsed && 'justify-center px-0')}>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-strong text-accent-fg shadow-[0_8px_20px_-8px_var(--accent)]">
          <Wallet className="h-[18px] w-[18px]" aria-hidden />
        </span>
        {!collapsed && <span className="truncate text-[17px] font-semibold tracking-tight text-fg">SmartSpend</span>}
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-200 focus-visible:outline-accent',
                    collapsed && 'justify-center px-0',
                    isActive ? 'bg-accent/12 text-accent' : 'text-fg-muted hover:bg-line/50 hover:text-fg',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-accent" aria-hidden />}
                    <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
                    {!collapsed && <span className="truncate">{label}</span>}
                    <span className="sr-only">{collapsed ? label : ''}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-2 border-t border-line p-3">
        <NavLink
          to="/settings"
          className={cn(
            'flex items-center gap-3 rounded-xl p-2 transition hover:bg-line/50',
            collapsed && 'justify-center',
          )}
          aria-label="Profile and settings"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-violet-500 text-xs font-semibold text-white">
            SS
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-fg">My workspace</span>
              <span className="block truncate text-xs text-fg-muted">Stored on this device</span>
            </span>
          )}
        </NavLink>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-fg-muted transition hover:bg-line/50 hover:text-fg focus-visible:outline-accent',
            collapsed && 'justify-center px-0',
          )}
        >
          {collapsed ? <PanelLeftOpen className="h-[18px] w-[18px]" /> : <PanelLeftClose className="h-[18px] w-[18px]" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
