import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Megaphone,
  Settings2,
  BarChart2,
  ScrollText,
  ShieldCheck,
  LogOut,
  Settings,
  Radio,
  Youtube,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/accounts', label: 'Accounts', icon: Users },
  { to: '/campaigns/create', label: 'Create Campaign', icon: Megaphone },
  { to: '/campaigns', label: 'Manage Campaigns', icon: Settings2, end: true },
  { to: '/youtube-media', label: 'YouTube Media', icon: Youtube },
  { to: '/reports', label: 'Reports', icon: BarChart2 },
  { to: '/api-logs', label: 'API Logs', icon: ScrollText },
  { to: '/compliance', label: 'Compliance Demo', icon: ShieldCheck },
];

interface SidebarProps {
  onClose?: () => void;
}

export function SidebarContent({ onClose }: SidebarProps) {
  const qc = useQueryClient();
  const navigate = useNavigate();

  async function handleLogout() {
    await api.post('/auth/logout');
    qc.clear();
    window.location.href = '/';
  }

  return (
    <div className="flex h-full flex-col bg-[#0F172A]">
      {/* Brand */}
      <div className="flex h-14 items-center gap-2.5 px-5 border-b border-white/10">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB]">
          <Radio className="h-4 w-4 text-white" />
        </div>
        <span className="text-base font-bold tracking-tight text-white">AdsFlow</span>
        <span className="ml-auto rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400 uppercase tracking-wide">
          TEST
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-slate-400 hover:bg-white/8 hover:text-white'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/10 p-3 space-y-0.5">
        <NavLink
          to="/onboarding"
          onClick={onClose}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
              isActive
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-400 hover:bg-white/8 hover:text-white'
            )
          }
        >
          <Settings className="h-4 w-4 shrink-0" />
          Settings
        </NavLink>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/8 hover:text-white transition-all"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
