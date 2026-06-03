import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { AppShell } from '@/components/layout/AppShell';
import { Landing } from '@/pages/Landing';
import { Home } from '@/pages/Home';
import { Product } from '@/pages/Product';
import { Demo } from '@/pages/Demo';
import { About } from '@/pages/About';
import { Contact } from '@/pages/Contact';
import { Privacy } from '@/pages/Privacy';
import { Terms } from '@/pages/Terms';
import { Login } from '@/pages/Login';
import { AuthCallback } from '@/pages/AuthCallback';
import { Onboarding } from '@/pages/Onboarding';
import { Dashboard } from '@/pages/Dashboard';
import { AccountCreate } from '@/pages/AccountCreate';
import { AccountManage } from '@/pages/AccountManage';
import { CampaignCreate } from '@/pages/CampaignCreate';
import { CampaignManage } from '@/pages/CampaignManage';
import { Reports } from '@/pages/Reports';
import { ApiLogs } from '@/pages/ApiLogs';
import { ComplianceDemo } from '@/pages/ComplianceDemo';
import { YouTubeMedia } from '@/pages/YouTubeMedia';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="flex h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  if (!user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      {/* Public Marketing Pages */}
      <Route path="/" element={<Home />} />
      <Route path="/product" element={<Product />} />
      <Route path="/demo" element={<Demo />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/login" element={<Login />} />
      
      {/* Legacy landing redirect */}
      <Route path="/landing" element={<Landing />} />
      
      {/* Auth */}
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/auth/error" element={<Navigate to="/" replace />} />
      
      {/* Protected App Routes */}
      <Route
        path="/"
        element={
          <AuthGuard>
            <AppShell />
          </AuthGuard>
        }
      >
        <Route path="onboarding" element={<Onboarding />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="accounts" element={<AccountManage />} />
        <Route path="accounts/create" element={<AccountCreate />} />
        <Route path="campaigns" element={<CampaignManage />} />
        <Route path="campaigns/create" element={<CampaignCreate />} />
        <Route path="youtube-media" element={<YouTubeMedia />} />
        <Route path="reports" element={<Reports />} />
        <Route path="keyword-planner" element={<Navigate to="/dashboard" replace />} />
        <Route path="api-logs" element={<ApiLogs />} />
        <Route path="compliance" element={<ComplianceDemo />} />
      </Route>
    </Routes>
  );
}
