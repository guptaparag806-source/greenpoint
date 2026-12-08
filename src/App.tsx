import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { IoTSimulatorPanel } from './components/iot/IoTSimulatorPanel';
import { HardwareBridgeModal } from './components/hardware/HardwareBridgeModal';
import { useEcoStore } from './store/useEcoStore';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { SmartBinMapPage } from './pages/SmartBinMapPage';
import { SmartBinsListPage } from './pages/SmartBinsListPage';
import { BinDetailPage } from './pages/BinDetailPage';
import { ScanAndRecyclePage } from './pages/ScanAndRecyclePage';
import { GreenWalletPage } from './pages/GreenWalletPage';
import { RewardsStorePage } from './pages/RewardsStorePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { CommunityFeedPage } from './pages/CommunityFeedPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { WasteReportingPage } from './pages/WasteReportingPage';
import { CharityHubPage } from './pages/CharityHubPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CollectionPage } from './pages/CollectionPage';
import { FutureScopePage } from './pages/FutureScopePage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { PitchDeckPage } from './pages/PitchDeckPage';
import { DigitalTwin3DPage } from './pages/DigitalTwin3DPage';
import { CartPage } from './pages/CartPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminBinsPage } from './pages/admin/AdminBinsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminRewardsPage } from './pages/admin/AdminRewardsPage';
import { AdminCharitiesPage } from './pages/admin/AdminCharitiesPage';
import { AuthorizedMonitoringPage } from './pages/admin/AuthorizedMonitoringPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminRouteGuard } from './components/auth/AdminRouteGuard';

function AppLayout() {
  const location = useLocation();
  const { isHardwareBridgeOpen, setHardwareBridgeOpen, isHighContrast, theme } = useEcoStore();

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (isHighContrast) {
        document.documentElement.classList.add('high-contrast');
      } else {
        document.documentElement.classList.remove('high-contrast');
      }

      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [isHighContrast, theme]);

  const isPublicPage =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/admin/login' ||
    location.pathname === '/register' ||
    location.pathname === '/onboarding';

  return (
    <div className="min-h-screen bg-canvas text-slate-950 dark:bg-black dark:text-slate-100 flex selection:bg-emerald-200">
      {!isPublicPage && <Sidebar />}

      <div className="flex-1 flex flex-col min-w-0">
        <Routes>
          {/* Public / Auth */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />

          {/* User Workspace */}
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/3d" element={<DigitalTwin3DPage />} />
          <Route path="/digital-twin" element={<DigitalTwin3DPage />} />
          <Route path="/pitch" element={<PitchDeckPage />} />
          <Route path="/map" element={<SmartBinMapPage />} />
          <Route path="/smart-bins" element={<SmartBinsListPage />} />
          <Route path="/smart-bins/:id" element={<BinDetailPage />} />
          <Route path="/scan" element={<ScanAndRecyclePage />} />
          <Route path="/verify" element={<ScanAndRecyclePage />} />
          <Route path="/wallet" element={<GreenWalletPage />} />
          <Route path="/orders" element={<CartPage />} />
          <Route path="/rewards" element={<RewardsStorePage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/community" element={<CommunityFeedPage />} />
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/report" element={<WasteReportingPage />} />
          <Route path="/charity" element={<CharityHubPage />} />
          <Route path="/charity/:id" element={<CharityHubPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/impact" element={<AnalyticsPage />} />
          <Route path="/collection" element={<CollectionPage />} />
          <Route path="/future" element={<FutureScopePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />

          {/* Admin Control Room (RBAC Protected: Staff Clearance Required) */}
          <Route path="/admin" element={<AdminRouteGuard><AdminDashboardPage /></AdminRouteGuard>} />
          <Route path="/admin/monitoring" element={<AdminRouteGuard><AuthorizedMonitoringPage /></AdminRouteGuard>} />
          <Route path="/operator" element={<AdminRouteGuard><AuthorizedMonitoringPage /></AdminRouteGuard>} />
          <Route path="/monitoring" element={<AdminRouteGuard><AuthorizedMonitoringPage /></AdminRouteGuard>} />
          <Route path="/admin/users" element={<AdminRouteGuard><AdminUsersPage /></AdminRouteGuard>} />
          <Route path="/admin/bins" element={<AdminRouteGuard><AdminBinsPage /></AdminRouteGuard>} />
          <Route path="/admin/reports" element={<AdminRouteGuard><AdminReportsPage /></AdminRouteGuard>} />
          <Route path="/admin/rewards" element={<AdminRouteGuard><AdminRewardsPage /></AdminRouteGuard>} />
          <Route path="/admin/charities" element={<AdminRouteGuard><AdminCharitiesPage /></AdminRouteGuard>} />

          {/* Fallback */}
          <Route path="*" element={<DashboardPage />} />
        </Routes>
      </div>

      {!isPublicPage && <MobileNav />}

      {/* Floating IoT Telemetry Simulator Console */}
      <IoTSimulatorPanel />

      {/* Global ESP32 Hardware, BLE, CAM & GPS Modal */}
      <HardwareBridgeModal
        isOpen={isHardwareBridgeOpen}
        onClose={() => setHardwareBridgeOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
