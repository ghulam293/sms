import {
  Home,
  GraduationCap,
  ClipboardCheck,
  DoorOpen,
  Award,
  FileText,
  BookOpen,
  Clock,
  RefreshCw,
  Calendar,
  Megaphone,
  Mail,
  CreditCard,
  Users,
  Languages,
  LogOut,
  X,
} from 'lucide-react';

const NAV_BY_ROLE = {
  super_admin: [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'user-management', label: 'User Management', icon: Users },
    { id: 'notices', label: 'Notices', icon: Megaphone },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
  ],
  vice_principal: [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'academic-hub', label: 'Academic hub', icon: GraduationCap },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'exams', label: 'Exams and results', icon: Award },
    { id: 'report-cards', label: 'Report cards', icon: FileText },
    { id: 'notices', label: 'Notices', icon: Megaphone },
  ],
  student: [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'timetable', label: 'Timetable', icon: Clock },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'homework', label: 'Homework', icon: BookOpen },
    { id: 'exams', label: 'Exams and results', icon: Award },
    { id: 'report-cards', label: 'Report cards', icon: FileText },
    { id: 'academic-hub', label: 'Academic hub', icon: GraduationCap },
    { id: 'notices', label: 'Notices', icon: Megaphone },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
  ],
  accountant: [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'fees', label: 'Fees & Invoices', icon: CreditCard },
    { id: 'notices', label: 'Notices', icon: Megaphone },
  ],
  receptionist: [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'gate-passes', label: 'Gate passes', icon: DoorOpen, badge: 1 },
    { id: 'notices', label: 'Notices', icon: Megaphone },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
  ],
  administrator: [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'user-management', label: 'User Management', icon: Users },
    { id: 'academic-hub', label: 'Academic hub', icon: GraduationCap },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'gate-passes', label: 'Gate passes', icon: DoorOpen, badge: 1 },
    { id: 'exams', label: 'Exams and results', icon: Award },
    { id: 'report-cards', label: 'Report cards', icon: FileText, badge: 1 },
    { id: 'timetable', label: 'Timetable', icon: Clock },
    { id: 'substitutions', label: 'Substitutions', icon: RefreshCw, badge: 1 },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'notices', label: 'Notices', icon: Megaphone },
    { id: 'messages', label: 'Messages', icon: Mail },
    { id: 'fees', label: 'Fees', icon: CreditCard },
    { id: 'people', label: 'People and accounts', icon: Users },
  ],
  teacher: [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'academic-hub', label: 'Academic hub', icon: GraduationCap },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'gate-passes', label: 'Gate passes', icon: DoorOpen, badge: 1 },
    { id: 'exams', label: 'Exams and results', icon: Award },
    { id: 'report-cards', label: 'Report cards', icon: FileText },
    { id: 'homework', label: 'Homework', icon: BookOpen },
    { id: 'timetable', label: 'Timetable', icon: Clock },
    { id: 'substitutions', label: 'Substitutions', icon: RefreshCw, badge: 1 },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'notices', label: 'Notices', icon: Megaphone },
    { id: 'messages', label: 'Messages', icon: Mail },
  ],
  parent: [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'academic-hub', label: 'Academic hub', icon: GraduationCap },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'gate-passes', label: 'Gate passes', icon: DoorOpen },
    { id: 'exams', label: 'Exams and results', icon: Award },
    { id: 'report-cards', label: 'Report card', icon: FileText, badge: 1 },
    { id: 'homework', label: 'Homework', icon: BookOpen },
    { id: 'timetable', label: 'Timetable', icon: Clock },
    { id: 'substitutions', label: 'Substitutions', icon: RefreshCw },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'notices', label: 'Notices', icon: Megaphone },
    { id: 'messages', label: 'Messages', icon: Mail },
    { id: 'fees', label: 'Fees', icon: CreditCard },
  ],
};

export default function Sidebar({
  user,
  activeTab,
  onSelectTab,
  onSignOut,
  lang,
  onToggleLang,
  mobileOpen,
  onCloseMobile,
}) {
  const items = NAV_BY_ROLE[user.role] || NAV_BY_ROLE.parent;

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 start-0 z-50 w-64 bg-[#260b0f] border-e border-[#3d171d] flex flex-col justify-between transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 rtl:translate-x-full rtl:lg:translate-x-0'
        }`}
      >
        <div className="p-4 flex flex-col min-h-0 flex-1">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white text-[#260b0f] font-extrabold text-xs flex items-center justify-center shrink-0">
                IPS
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold tracking-wide text-white uppercase">
                  International Pioneers School
                </div>
                <div className="text-[10px] text-[#b88b91]">Leading Through Knowledge</div>
              </div>
            </div>
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1 text-[#c99ea3] hover:text-white"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Profile Card */}
          <div className="p-3 rounded-xl bg-[#341015] border border-[#4a1a22] flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#4d1c23] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {user.avatarInitial}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">{user.name}</div>
              <div className="text-[11px] text-[#b88b91] truncate">{user.subtitle}</div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 overflow-y-auto space-y-1 pr-1">
            {items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[15px] font-medium transition ${
                    active
                      ? 'bg-[#3d171d] text-white'
                      : 'text-[#e4cdd0] hover:bg-[#321217] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 truncate">
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="w-5 h-5 rounded-full bg-white text-[#260b0f] text-[10px] font-bold flex items-center justify-center shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-[#3d171d] space-y-2">
          <button
            onClick={onToggleLang}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-[#4a1a22] bg-[#1e080c] hover:bg-[#321217] text-xs text-[#e4cdd0] transition"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
          </button>
          <button
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-[#4a1a22] bg-[#1e080c] hover:bg-[#321217] text-xs text-[#e4cdd0] transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
