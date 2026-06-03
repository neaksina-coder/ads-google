import { Outlet } from 'react-router-dom';
import { SidebarContent } from '@/components/shared/Sidebar';
import { Topbar } from '@/components/shared/Topbar';
import { TestModeBanner } from '@/components/shared/TestModeBanner';

export function AppLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      {/* Desktop sidebar — fixed 260px */}
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col">
        <SidebarContent />
      </aside>

      {/* Right column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <TestModeBanner />
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
