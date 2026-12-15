import { useState, useEffect } from 'react';
import { Shield, BookOpen, CreditCard, UserCheck, Users } from 'lucide-react';

export default function RoleDashboards({ user, data, token, onNavigate, onRefresh }) {
  const [auditLogs, setAuditLogs] = useState([]);
  const [visitorName, setVisitorName] = useState('');
  const [visitorPurpose, setVisitorPurpose] = useState('');

  useEffect(() => {
    if (user.role === 'super_admin' && token) {
      fetch('/api/audit-logs', { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => (r.ok ? r.json() : []))
        .then(setAuditLogs);
    }
  }, [user.role, token]);

  const markInvoicePaid = async (id) => {
    await fetch(`/api/invoices/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'Paid' }),
    });
    onRefresh();
  };

  const addVisitor = async (e) => {
    e.preventDefault();
    if (!visitorName.trim()) return;
    await fetch('/api/visitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: visitorName, purpose: visitorPurpose || 'Inquiry', visiting: 'Front Office' }),
    });
    setVisitorName('');
    setVisitorPurpose('');
    onRefresh();
  };

  // SUPER ADMINISTRATOR DASHBOARD
  if (user.role === 'super_admin') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#9b1c22] to-[#87171c] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-medium mb-2">Super Administrator</span>
            <h1 className="text-2xl font-bold text-white">{user.name}</h1>
            <p className="text-xs text-white/85 mt-1">System configuration, user management, role permissions &amp; audit logs.</p>
          </div>
          <button onClick={() => onNavigate('user-management')} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#260b0f] text-xs font-semibold">
            <Users className="w-4 h-4" />
            <span>Open User Management</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card title="Total Registered Users" value={String(data?.people?.length || 8)} sub="Across 8 roles" />
          <Card title="Database Engine" value="SQLite" sub="Relational · Active" color="text-[#2bb673]" />
          <Card title="Security" value="JWT + Bcrypt" sub="RBAC Enforced" color="text-[#e8b954]" />
        </div>

        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5">
          <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Shield className="w-4 h-4 text-[#e88a90]" /> Recent System Audit Logs</h2>
          <div className="space-y-2 text-xs">
            {auditLogs.slice(0, 6).map((l) => (
              <div key={l.id} className="flex justify-between py-2 border-b border-[#2a1519] last:border-0">
                <span className="text-white"><strong>{l.actor}</strong> · {l.action} ({l.target})</span>
                <span className="text-[#a68589]">{new Date(l.created_at).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // STUDENT PORTAL DASHBOARD
  if (user.role === 'student') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#9b1c22] to-[#87171c] p-6">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-medium mb-2">Student Portal · {user.employeeId || 'STU-1201'}</span>
          <h1 className="text-2xl font-bold text-white">Welcome, {user.name}</h1>
          <p className="text-xs text-white/85 mt-1">Grade 12 - Topaz 12 (T12) · Class Teacher: Ms. Asma Ali Khaja</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Card title="Attendance Rate" value="99%" sub="Last 20 school days" color="text-[#2bb673]" />
          <Card title="Term 1 Average" value="71% (B)" sub="Position: 5 / 10" color="text-[#e8b954]" />
          <Card title="Open Homework" value={String(data?.homework?.length || 2)} sub="Check Homework tab" />
          <Card title="Next Exam" value="18 Dec" sub="English Literature" />
        </div>

        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5">
          <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4 text-[#e88a90]" /> My Pending Homework</h2>
          <div className="space-y-2.5">
            {data?.homework?.map((hw) => (
              <div key={hw.id} className="p-3.5 rounded-xl bg-[#221115] border border-[#361c21] flex justify-between text-xs">
                <div><div className="font-semibold text-white">{hw.title}</div><div className="text-[#a68589]">{hw.subject}</div></div>
                <span className="text-[#e8b954]">Due {hw.due}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ACCOUNTANT DASHBOARD
  if (user.role === 'accountant') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#9b1c22] to-[#87171c] p-6">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-medium mb-2">Finance &amp; Accounts</span>
          <h1 className="text-2xl font-bold text-white">{user.name}</h1>
          <p className="text-xs text-white/85 mt-1">Manage student fee invoices, payments, and overdue balances.</p>
        </div>

        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2"><CreditCard className="w-4 h-4 text-[#e88a90]" /> Fee Invoices</h2>
          {data?.fees?.map((inv) => (
            <div key={inv.id} className="p-4 rounded-xl bg-[#221115] border border-[#361c21] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-white">{inv.family}</div>
                <div className="text-[#a68589]">Due: {inv.due} · {inv.amount}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full ${inv.status === 'Paid' ? 'bg-[#102e20] text-[#2bb673]' : 'bg-[#361115] text-[#ff8a8a]'}`}>{inv.status}</span>
                {inv.status !== 'Paid' && (
                  <button onClick={() => markInvoicePaid(inv.id)} className="px-3 py-1 rounded-lg bg-[#2bb673] text-[#0d1f16] font-semibold">Mark Paid</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // RECEPTIONIST DASHBOARD
  if (user.role === 'receptionist') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#9b1c22] to-[#87171c] p-6">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-medium mb-2">Front Office · Reception</span>
          <h1 className="text-2xl font-bold text-white">{user.name}</h1>
          <p className="text-xs text-white/85 mt-1">Visitor log, gate-pass verification, and office notices.</p>
        </div>

        <form onSubmit={addVisitor} className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 flex flex-col sm:flex-row gap-3">
          <input required placeholder="Visitor Name" value={visitorName} onChange={(e) => setVisitorName(e.target.value)} className="flex-1 px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs" />
          <input placeholder="Purpose" value={visitorPurpose} onChange={(e) => setVisitorPurpose(e.target.value)} className="flex-1 px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#a41d24] text-white text-xs font-semibold">Check In Visitor</button>
        </form>

        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-2.5">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2"><UserCheck className="w-4 h-4 text-[#e88a90]" /> Today&apos;s Visitors</h2>
          {data?.visitors?.map((v) => (
            <div key={v.id} className="p-3.5 rounded-xl bg-[#221115] border border-[#361c21] flex justify-between text-xs">
              <div><div className="font-semibold text-white">{v.name}</div><div className="text-[#a68589]">{v.purpose} · {v.visiting}</div></div>
              <span className="text-[#2bb673]">{v.time_in}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // VICE PRINCIPAL DASHBOARD
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#9b1c22] to-[#87171c] p-6">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-medium mb-2">Vice Principal · Academic Coordinator</span>
        <h1 className="text-2xl font-bold text-white">{user.name}</h1>
        <p className="text-xs text-white/85 mt-1">Academic departments, teacher coverage, and examination progress.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card title="Classes Monitored" value="5" sub="Grades 2 to 12" />
        <Card title="Lesson Attendance" value="100%" sub="30/36 lessons registered" color="text-[#2bb673]" />
        <Card title="Syllabus Progress" value="44%" sub="Across all departments" color="text-[#e8b954]" />
      </div>
    </div>
  );
}

function Card({ title, value, sub, color = 'text-white' }) {
  return (
    <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5">
      <div className="text-xs text-[#cba9ad]">{title}</div>
      <div className={`text-2xl font-bold mt-1 ${color}`}>{value}</div>
      <div className="text-[11px] text-[#9c7b7f] mt-1">{sub}</div>
    </div>
  );
}
