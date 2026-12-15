import { useState } from 'react';
import { User, GraduationCap, Shield, Languages } from 'lucide-react';

const ROLES = [
  { id: 'parent', label: 'Parent', icon: User },
  { id: 'teacher', label: 'Teacher', icon: GraduationCap },
  { id: 'student', label: 'Student', icon: User },
  { id: 'administrator', label: 'Principal', icon: Shield },
  { id: 'super_admin', label: 'Super Admin', icon: Shield },
  { id: 'accountant', label: 'Accountant', icon: Shield },
];

const DEMO_ACCOUNTS = [
  { role: 'parent', username: 'parent1', password: 'parent123', label: 'Parent (Mr. Hamdan)' },
  { role: 'teacher', username: 'asma', password: 'teach123', label: 'Teacher (Ms. Asma)' },
  { role: 'administrator', username: 'admin', password: 'admin123', label: 'Admin (Dr. Fawzia)' },
];

export default function LoginPage({ onLogin, lang, onToggleLang }) {
  const [selectedRole, setSelectedRole] = useState('parent');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role: selectedRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign in failed');
      } else {
        localStorage.setItem('ips_token', data.token);
        onLogin(data.user, data.token);
      }
    } catch {
      setError('Cannot connect to server. Make sure Node.js backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc) => {
    setSelectedRole(acc.role);
    setUsername(acc.username);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#12090b]">
      {/* Left Branding Panel */}
      <div className="bg-[#2d0c11] p-8 sm:p-12 lg:p-16 flex flex-col justify-center border-b lg:border-b-0 lg:border-e border-[#461920]">
        <div className="max-w-md mx-auto lg:mx-0">
          <div className="w-12 h-12 rounded-xl bg-white text-[#2d0c11] font-extrabold text-lg flex items-center justify-center shadow-md mb-6">
            IPS
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-2">
            {lang === 'ar' ? 'مدرسة الرواد الدولية' : 'International Pioneers School'}
          </h1>
          <p className="text-[#c99ea3] text-sm sm:text-base mb-10">
            {lang === 'ar' ? 'الريادة من خلال المعرفة' : 'Leading Through Knowledge'}
          </p>

          <div className="space-y-6 text-sm text-[#e4cdd0]">
            <div className="flex items-start gap-3.5">
              <User className="w-5 h-5 text-[#c99ea3] shrink-0 mt-0.5" />
              <p>
                Parents follow attendance, results, homework, notices and fees for each child.
              </p>
            </div>
            <div className="flex items-start gap-3.5">
              <GraduationCap className="w-5 h-5 text-[#c99ea3] shrink-0 mt-0.5" />
              <p>
                Teachers take attendance lesson by lesson, approve gate passes, enter marks and post homework for their classes.
              </p>
            </div>
            <div className="flex items-start gap-3.5">
              <Shield className="w-5 h-5 text-[#c99ea3] shrink-0 mt-0.5" />
              <p>
                Administrators manage accounts, fees, the calendar and school-wide notices.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-in Panel */}
      <div className="bg-[#12090b] p-6 sm:p-12 flex flex-col justify-center relative">
        <button
          type="button"
          onClick={onToggleLang}
          className="absolute top-6 end-6 flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#3d2025] bg-[#1b0e11] text-xs text-[#e4cdd0] hover:bg-[#281418] transition"
        >
          <Languages className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
        </button>

        <div className="w-full max-w-md mx-auto mt-8 lg:mt-0">
          <h2 className="text-2xl font-bold text-white mb-1">
            {lang === 'ar' ? 'تسجيل الدخول' : 'Sign in'}
          </h2>
          <p className="text-sm text-[#a68589] mb-6">
            Choose who you are, then enter your account details.
          </p>

          {/* Role Selector */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {ROLES.map((r) => {
              const Icon = r.icon;
              const active = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRole(r.id)}
                  className={`flex flex-col items-center justify-center gap-2 py-3.5 px-2 rounded-xl border text-xs font-medium transition ${
                    active
                      ? 'bg-[#2a1216] border-[#9b1c22] text-white shadow-inner'
                      : 'bg-[#190d10] border-[#331a1e] text-[#a68589] hover:border-[#532930]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-[#c99ea3] mb-1.5">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c0f12] border border-[#361c21] text-white text-sm focus:outline-none focus:border-[#9b1c22]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#c99ea3] mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c0f12] border border-[#361c21] text-white text-sm focus:outline-none focus:border-[#9b1c22]"
              />
            </div>

            {error && (
              <div className="text-xs text-[#ff8a8a] bg-[#361115] border border-[#6e2128] rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#a41d24] hover:bg-[#b8232b] text-white font-semibold text-sm transition disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          {/* Prototype with demo data */}
          <div className="mt-6 p-4 rounded-xl border border-dashed border-[#3d2025] bg-[#160b0d]">
            <p className="text-xs font-semibold text-white mb-1">Prototype with demo data</p>
            <p className="text-[11px] text-[#9c7b7f] mb-3">
              Accounts and records below are examples. Click &quot;Fill in&quot; to test any role.
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <div key={acc.username} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <code className="px-2 py-0.5 rounded bg-[#231215] text-[#e4cdd0] font-mono text-[11px]">
                      {acc.username}
                    </code>
                    <span className="text-[#78595d]">/</span>
                    <code className="px-2 py-0.5 rounded bg-[#231215] text-[#e4cdd0] font-mono text-[11px]">
                      {acc.password}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => fillDemo(acc)}
                    className="px-2.5 py-1 rounded bg-[#2d1418] hover:bg-[#461c23] text-[#e4cdd0] text-[11px] font-medium shrink-0 transition"
                  >
                    Fill in
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
