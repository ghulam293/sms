import { useState } from 'react';
import {
  BookOpen,
  ListTodo,
  CalendarDays,
  FolderOpen,
  Megaphone,
  DoorOpen,
  ClipboardCheck,
  Award,
  Mail,
} from 'lucide-react';

export default function DashboardView({ user, data, onNavigate, onRefresh }) {
  const [selectedChildId, setSelectedChildId] = useState(
    data?.children?.[0]?.id || 'salim'
  );
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');

  const [showGatePassModal, setShowGatePassModal] = useState(false);
  const [gateReason, setGateReason] = useState('');

  const activeChild =
    data?.children?.find((c) => c.id === selectedChildId) || data?.children?.[0];

  const handlePostNotice = async (e) => {
    e.preventDefault();
    if (!noticeTitle.trim()) return;
    await fetch('/api/notices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: noticeTitle, body: noticeBody, audience: 'Everyone' }),
    });
    setNoticeTitle('');
    setNoticeBody('');
    setShowNoticeModal(false);
    onRefresh();
  };

  const handleRequestGatePass = async (e) => {
    e.preventDefault();
    await fetch('/api/gate-passes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: activeChild?.name,
        className: activeChild?.className,
        reason: gateReason || 'Early pickup',
        requestedBy: user.name,
      }),
    });
    setGateReason('');
    setShowGatePassModal(false);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Parent Child Switcher */}
      {user.role === 'parent' && data?.children && (
        <div className="flex flex-wrap gap-2">
          {data.children.map((child) => {
            const active = child.id === activeChild?.id;
            return (
              <button
                key={child.id}
                onClick={() => setSelectedChildId(child.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${
                  active
                    ? 'bg-[#9b1c22] border-[#b8232b] text-white'
                    : 'bg-[#1b0e11] border-[#361c21] text-[#cba9ad] hover:text-white'
                }`}
              >
                {child.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#9b1c22] to-[#87171c] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-medium mb-2">
            {user.role === 'administrator'
              ? 'Administrator'
              : user.role === 'teacher'
              ? 'Class teacher'
              : activeChild?.className}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            {user.role === 'administrator'
              ? 'International Pioneers School'
              : user.role === 'teacher'
              ? `Welcome back, ${user.name}`
              : `Hello, ${user.name}`}
          </h1>
          <p className="text-xs sm:text-sm text-white/85 mt-1">
            {user.role === 'administrator'
              ? 'School-wide view for Tuesday 15 December.'
              : user.role === 'teacher'
              ? 'Grade 12 - Topaz 12 (T12) · 10 scholars'
              : `Here is how ${activeChild?.name} is doing at school.`}
          </p>
        </div>

        {user.role === 'administrator' && (
          <button
            onClick={() => setShowNoticeModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#260b0f] text-xs font-semibold hover:bg-[#f5ecec] transition self-start sm:self-center shrink-0"
          >
            <Megaphone className="w-4 h-4" />
            <span>Post a notice</span>
          </button>
        )}

        {user.role === 'teacher' && (
          <button
            onClick={() => onNavigate('attendance')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#260b0f] text-xs font-semibold hover:bg-[#f5ecec] transition self-start sm:self-center shrink-0"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Take attendance: lesson 3</span>
          </button>
        )}

        {user.role === 'parent' && (
          <button
            onClick={() => setShowGatePassModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#260b0f] text-xs font-semibold hover:bg-[#f5ecec] transition self-start sm:self-center shrink-0"
          >
            <DoorOpen className="w-4 h-4" />
            <span>Request a gate pass</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      {user.role === 'administrator' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard title="Scholars" value="22" sub="5 classes" />
          <KpiCard title="Staff and parent accounts" value="18" sub="8 teachers" />
          <KpiCard
            title="Lesson attendance on 15 Dec"
            value="100%"
            valueColor="text-[#e8b954]"
            sub="30/36 lessons registered"
          />
          <KpiCard
            title="Fees collected"
            value="49%"
            valueColor="text-[#e8b954]"
            sub="OMR 15,360.000 / OMR 31,170.000"
          />
        </div>
      )}

      {user.role === 'teacher' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard title="Scholars in class" value="10" sub="Grade 12 - Topaz 12 (T12)" />
          <KpiCard
            title="Your lessons registered, 15 Dec"
            value="4/5"
            valueColor="text-[#e8b954]"
            sub="Next: lesson 3 · Mathematics"
          />
          <KpiCard
            title="Gate passes to review"
            value={String(data?.gatePasses?.length || 1)}
            valueColor="text-[#e8b954]"
            sub="Parents are waiting"
          />
          <KpiCard
            title="Open homework you set"
            value={String(data?.homework?.length || 5)}
            sub="Active assignments"
          />
        </div>
      )}

      {user.role === 'parent' && activeChild && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            title="Lesson attendance, last 20 school days"
            value={`${activeChild.attendancePct}%`}
            valueColor="text-[#2bb673]"
            sub={`Last school day: ${activeChild.lastSchoolDay}`}
          />
          <KpiCard
            title="Latest assessment average"
            value={`${activeChild.assessmentAvg}%`}
            valueColor="text-[#e8b954]"
            sub={activeChild.assessmentLabel}
          />
          <KpiCard
            title="Homework still open"
            value={String(activeChild.openHomework)}
            valueColor="text-[#e8b954]"
            sub={`Next due ${activeChild.nextHomeworkDue}`}
          />
          <KpiCard
            title="Fees outstanding"
            value={activeChild.feesOutstanding}
            valueColor="text-[#e8b954]"
            sub={activeChild.feesStatus}
          />
        </div>
      )}

      {/* Teacher Quick Actions */}
      {user.role === 'teacher' && (
        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Quick actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {[
              { label: 'Mark attendance', icon: ClipboardCheck, tab: 'attendance' },
              { label: 'Gate passes', icon: DoorOpen, tab: 'gate-passes' },
              { label: 'Enter marks', icon: Award, tab: 'exams' },
              { label: 'Post homework', icon: BookOpen, tab: 'homework' },
              { label: 'Post notice', icon: Megaphone, tab: 'notices' },
              { label: 'Messages', icon: Mail, tab: 'messages' },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.label}
                  onClick={() => onNavigate(act.tab)}
                  className="flex flex-col items-center justify-center gap-2.5 p-4 rounded-xl bg-[#221115] border border-[#361c21] hover:border-[#9b1c22] transition"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#9b1c22] text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-[#f5ecec]">{act.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Academic Hub */}
      <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Academic hub</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <HubCard
            icon={BookOpen}
            title="Syllabus plans"
            desc="Chapters for each class and subject, with progress taken from the daily log."
            badge={data?.academicHub?.syllabusProgress || '44% covered'}
          />
          <HubCard
            icon={ListTodo}
            title="Daily log"
            desc="Check what every teacher has covered, lesson by lesson."
            badge={data?.academicHub?.dailyLogSummary || '144/174 lessons logged, 5 days'}
          />
          <HubCard
            icon={CalendarDays}
            title="Weekly recap"
            desc="Each week from Sunday to Thursday, organised by month and class."
            badge={data?.academicHub?.weeklyRecap || 'Week of 13 Dec'}
          />
          <HubCard
            icon={FolderOpen}
            title="Notes"
            desc="Study notes, worksheets and slides shared by teachers."
            badge={data?.academicHub?.notesCount || '7 files'}
          />
        </div>
      </div>

      {/* Admin Bottom Grid: Classes + Needs attention & Recent notices */}
      {user.role === 'administrator' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Classes Table */}
          <div className="xl:col-span-2 rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 overflow-hidden">
            <h2 className="text-sm font-semibold text-white mb-4">Classes</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[520px]">
                <thead>
                  <tr className="border-b border-[#361c21] text-[11px] uppercase tracking-wider text-[#a68589]">
                    <th className="py-2.5 pr-4">Class</th>
                    <th className="py-2.5 pr-4">Class Teacher</th>
                    <th className="py-2.5 pr-4 text-right">Scholars</th>
                    <th className="py-2.5 text-right">Attendance, 14 Dec</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a1519] text-xs">
                  {data?.classes?.map((cls) => (
                    <tr key={cls.id} className="hover:bg-[#231215]">
                      <td className="py-3 pr-4 font-medium text-white">{cls.name}</td>
                      <td className="py-3 pr-4 text-[#cba9ad]">{cls.teacher}</td>
                      <td className="py-3 pr-4 text-right text-white">{cls.scholars}</td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-2.5">
                          <div className="w-16 h-1.5 rounded-full bg-[#2e181c] overflow-hidden">
                            <div
                              className="h-full bg-[#2bb673] rounded-full"
                              style={{ width: `${cls.attendance}%` }}
                            />
                          </div>
                          <span className="text-[#e4cdd0] w-8 text-right">{cls.attendance}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5">
              <h2 className="text-sm font-semibold text-white mb-4">Needs attention</h2>
              <div className="space-y-3.5 text-xs">
                <AttentionRow
                  title="1 lessons need a substitute"
                  sub="Teachers marked absent"
                  action="Open substitutions"
                  onClick={() => onNavigate('substitutions')}
                />
                <AttentionRow
                  title="30 lessons without a daily log"
                  sub="Last 5 school days"
                  action="Check logs"
                  onClick={() => onNavigate('academic-hub')}
                />
                <AttentionRow
                  title="2 overdue invoices"
                  sub="OMR 1,560.000"
                  action="Open fees"
                  onClick={() => onNavigate('fees')}
                />
                <AttentionRow
                  title={`${data?.gatePasses?.length || 1} approved gate passes`}
                  sub="Mark each one when the child leaves"
                  action="Open passes"
                  onClick={() => onNavigate('gate-passes')}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5">
              <h2 className="text-sm font-semibold text-white mb-4">Recent notices</h2>
              <div className="space-y-3">
                {data?.notices?.slice(0, 3).map((n) => (
                  <div key={n.id} className="pb-3 border-b border-[#2a1519] last:border-0 last:pb-0">
                    <div className="text-xs font-semibold text-white">{n.title}</div>
                    <div className="text-[11px] text-[#a68589] mt-0.5">
                      {n.date} · {n.audience}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Post Notice Modal */}
      {showNoticeModal && (
        <Modal title="Post a notice" onClose={() => setShowNoticeModal(false)}>
          <form onSubmit={handlePostNotice} className="space-y-3">
            <input
              type="text"
              placeholder="Notice title"
              value={noticeTitle}
              onChange={(e) => setNoticeTitle(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs"
            />
            <textarea
              rows={3}
              placeholder="Notice details..."
              value={noticeBody}
              onChange={(e) => setNoticeBody(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-[#a41d24] hover:bg-[#b8232b] text-white text-xs font-semibold"
            >
              Publish notice
            </button>
          </form>
        </Modal>
      )}

      {/* Request Gate Pass Modal */}
      {showGatePassModal && (
        <Modal title="Request a gate pass" onClose={() => setShowGatePassModal(false)}>
          <form onSubmit={handleRequestGatePass} className="space-y-3">
            <div className="text-xs text-[#cba9ad]">
              Student: <span className="text-white font-medium">{activeChild?.name}</span>
            </div>
            <input
              type="text"
              placeholder="Reason (e.g., Medical appointment)"
              value={gateReason}
              onChange={(e) => setGateReason(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-[#a41d24] hover:bg-[#b8232b] text-white text-xs font-semibold"
            >
              Submit request
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function KpiCard({ title, value, sub, valueColor = 'text-white' }) {
  return (
    <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5">
      <div className="text-sm text-[#e4cdd0] mb-2">{title}</div>
      <div className={`text-2xl sm:text-3xl font-bold ${valueColor} mb-1`}>{value}</div>
      <div className="text-xs text-[#b8979b]">{sub}</div>
    </div>
  );
}

function HubCard({ icon: Icon, title, desc, badge }) {
  return (
    <div className="rounded-2xl bg-[#201014] border border-[#361c21] hover:border-[#9b1c22] hover:-translate-y-0.5 p-5 flex flex-col justify-between gap-4 transition-all shadow-sm">
      <div>
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#9b1c22] to-[#6e1116] text-white flex items-center justify-center mb-3.5 shadow-md">
          <Icon className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-white mb-1.5">{title}</h3>
        <p className="text-xs text-[#cbb0b4] leading-relaxed">{desc}</p>
      </div>
      <div>
        <span className="inline-block px-3 py-1 rounded-full bg-[#12263f] text-[#5ea3ff] border border-[#1d3b61] text-xs font-semibold">
          {badge}
        </span>
      </div>
    </div>
  );
}

function AttentionRow({ title, sub, action, onClick }) {
  return (
    <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#2a1519] last:border-0 last:pb-0">
      <div className="min-w-0">
        <div className="font-medium text-white truncate">{title}</div>
        <div className="text-[11px] text-[#9c7b7f] truncate">{sub}</div>
      </div>
      <button
        onClick={onClick}
        className="px-2.5 py-1 rounded-lg bg-[#281418] hover:bg-[#3d1d22] text-[#e4cdd0] text-[11px] shrink-0 transition"
      >
        {action}
      </button>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="text-xs text-[#a68589] hover:text-white">
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
