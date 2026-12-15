import { useState, useEffect, useCallback } from 'react';
import { Menu } from 'lucide-react';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import ModuleViews from './components/ModuleViews';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('ips_token'));
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  const fetchDashboard = useCallback(async (role, authToken = token) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/dashboard/${role}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const json = await res.json();
        setDashboardData(json);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      fetchDashboard(user.role);
    }
  }, [user, fetchDashboard]);

  if (!user) {
    return (
      <LoginPage
        onLogin={(loggedInUser, jwtToken) => {
          setUser(loggedInUser);
          setToken(jwtToken);
          setActiveTab('dashboard');
        }}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
      />
    );
  }

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen flex bg-[#12090b] text-[#f5ecec]">
      <Sidebar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSignOut={() => {
          localStorage.removeItem('ips_token');
          setToken(null);
          setUser(null);
          setDashboardData(null);
        }}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 px-4 sm:px-6 border-b border-[#2b1418] flex items-center justify-between bg-[#12090b] sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg bg-[#1b0e11] border border-[#361c21] text-[#e4cdd0]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base font-bold text-white capitalize">
              {activeTab.replace('-', ' ')}
            </h1>
          </div>

          <span className="px-3 py-1 rounded-full bg-[#36260d] text-[#e8b954] border border-[#5a3f15] text-[11px] font-medium">
            Demo data
          </span>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' ? (
            <DashboardView
              user={user}
              data={dashboardData}
              onNavigate={setActiveTab}
              onRefresh={() => fetchDashboard(user.role)}
            />
          ) : (
            <ModuleViews
              tab={activeTab}
              data={dashboardData}
              user={user}
              onBack={() => setActiveTab('dashboard')}
              onRefresh={() => fetchDashboard(user.role)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
