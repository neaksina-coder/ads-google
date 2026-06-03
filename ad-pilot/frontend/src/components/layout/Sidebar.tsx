import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  PlusCircle,
  Settings2,
  BarChart2,
  ScrollText,
  ShieldCheck,
  LogOut,
  Megaphone,
  Youtube,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/accounts', label: 'Accounts', icon: Users },
  { to: '/accounts/create', label: 'Create Account', icon: PlusCircle },
  { to: '/campaigns/create', label: 'Create Campaign', icon: Megaphone },
  { to: '/campaigns', label: 'Manage Campaigns', icon: Settings2 },
  { to: '/youtube-media', label: 'YouTube Media', icon: Youtube },
  { to: '/reports', label: 'Reports', icon: BarChart2 },
  { to: '/api-logs', label: 'API Logs', icon: ScrollText },
  { to: '/compliance', label: 'Compliance Demo', icon: ShieldCheck },
];

export function Sidebar() {
  const qc = useQueryClient();

  async function handleLogout() {
    await api.post('/auth/logout');
    qc.clear();
    window.location.href = '/';
  }

  return (
    <aside className="flex h-full w-60 flex-col border-r bg-background">
      <div className="flex h-16 items-center gap-2 border-b px-5">
        <Megaphone className="h-5 w-5 text-primary" />
        <span className="text-lg font-bold tracking-tight">AdsFlow</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
