import { useState, useEffect, useCallback } from 'react';
import { Menu, Palette } from 'lucide-react';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import ModuleViews from './components/ModuleViews';
import UserManagement from './components/UserManagement';
import RoleDashboards from './components/RoleDashboards';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ips_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('ips_token'));
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState('burgundy');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  const navigateTab = useCallback((tab) => {
    setActiveTab(tab);
    window.history.pushState({ tab }, '', `#${tab}`);
  }, []);

  useEffect(() => {
    const onPopState = (e) => {
      if (e.state?.tab) {
        setActiveTab(e.state.tab);
      } else {
        setActiveTab('dashboard');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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
          localStorage.setItem('ips_user', JSON.stringify(loggedInUser));
          setUser(loggedInUser);
          setToken(jwtToken);
          window.history.replaceState({ tab: 'dashboard' }, '', '#dashboard');
          setActiveTab('dashboard');
        }}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
      />
    );
  }

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={`min-h-screen flex text-[#f5ecec] transition-colors ${
        theme === 'navy' ? 'bg-[#0b1324]' : 'bg-[#12090b]'
      }`}
    >
      <Sidebar
        user={user}
        activeTab={activeTab}
        onSelectTab={navigateTab}
        onSignOut={() => {
          localStorage.removeItem('ips_token');
          localStorage.removeItem('ips_user');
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
        <header
          className={`h-14 px-4 sm:px-6 border-b border-[#2b1418] flex items-center justify-between sticky top-0 z-30 transition-colors ${
            theme === 'navy' ? 'bg-[#0b1324]' : 'bg-[#12090b]'
          }`}
        >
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

          <button
            onClick={() => setTheme((t) => (t === 'burgundy' ? 'navy' : 'burgundy'))}
            title="Switch background theme"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1b0e11] border border-[#361c21] hover:border-[#9b1c22] text-xs text-[#e4cdd0] transition"
          >
            <Palette className="w-4 h-4 text-[#e8b954]" />
            <span className="hidden sm:inline">{theme === 'navy' ? 'Burgundy' : 'Navy'}</span>
          </button>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'user-management' ? (
            <UserManagement token={token} user={user} />
          ) : activeTab === 'dashboard' ? (
            ['administrator', 'teacher', 'parent'].includes(user.role) ? (
              <DashboardView
                user={user}
                data={dashboardData}
                onNavigate={navigateTab}
                onRefresh={() => fetchDashboard(user.role)}
              />
            ) : (
              <RoleDashboards
                user={user}
                data={dashboardData}
                token={token}
                onNavigate={navigateTab}
                onRefresh={() => fetchDashboard(user.role)}
              />
            )
          ) : (
            <ModuleViews
              tab={activeTab}
              data={dashboardData}
              user={user}
              onBack={() => window.history.back()}
              onNavigate={navigateTab}
              onRefresh={() => fetchDashboard(user.role)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
