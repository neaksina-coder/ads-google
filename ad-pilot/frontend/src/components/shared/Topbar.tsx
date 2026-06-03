import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, AlertTriangle, ChevronDown, LogOut, Settings } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { SidebarContent } from '@/components/shared/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

const routeLabels: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/accounts': 'Accounts',
  '/accounts/create': 'Create Account',
  '/campaigns': 'Manage Campaigns',
  '/campaigns/create': 'Create Campaign',
  '/reports': 'Reports',
  '/api-logs': 'API Logs',
  '/compliance': 'Compliance Demo',
  '/onboarding': 'Settings',
};

function getInitials(email?: string) {
  if (!email) return 'U';
  return email.slice(0, 2).toUpperCase();
}

export function Topbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const qc = useQueryClient();

  const pageTitle = routeLabels[location.pathname] ?? 'AdsFlow';

  async function handleLogout() {
    await api.post('/auth/logout');
    qc.clear();
    window.location.href = '/';
  }

  return (
    <>
      <header className="flex h-14 items-center gap-4 border-b border-slate-200 bg-white px-6">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden shrink-0"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Page title */}
        <h1 className="text-base font-semibold text-slate-900 flex-1 truncate">{pageTitle}</h1>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* TEST MODE badge */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-xs font-semibold text-amber-700">TEST MODE</span>
          </div>

          {/* User menu */}
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-slate-100 transition-colors">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="text-xs">{getInitials(user?.email)}</AvatarFallback>
                </Avatar>
                <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[140px] truncate">
                  {user?.email}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={8}
                className="z-50 min-w-[200px] rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg"
              >
                <div className="px-3 py-2 border-b border-slate-100 mb-1">
                  <p className="text-xs text-slate-500">Signed in as</p>
                  <p className="text-sm font-medium text-slate-900 truncate">{user?.email}</p>
                </div>
                <DropdownMenu.Item
                  className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 outline-none"
                  onClick={() => window.location.href = '/onboarding'}
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50 outline-none"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </header>

      {/* Mobile sidebar sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0 w-[260px]">
          <SidebarContent onClose={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
