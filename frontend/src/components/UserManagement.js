import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, UserPlus, Upload, Shield, Trash2, KeyRound, CheckCircle, XCircle, GraduationCap, Users, Briefcase, Target, Eye, Plus } from 'lucide-react';

const ROLE_OPTIONS = [
  'super_admin',
  'administrator',
  'vice_principal',
  'teacher',
  'student',
  'parent',
  'accountant',
  'receptionist',
];

export default function UserManagement({ token, user }) {
  const [subTab, setSubTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [perms, setPerms] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [csvText, setCsvText] = useState('');
  const [importMsg, setImportMsg] = useState('');
  const directoryRef = useRef(null);

  // Add User Form
  const [form, setForm] = useState({
    name_en: '',
    name_ar: '',
    username: '',
    email: '',
    mobile: '',
    role: 'student',
    employee_id: '',
    class_id: 'T12',
    department: '',
    password: 'Password123!',
    status: 'Active',
  });

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const loadData = useCallback(async () => {
    const [uRes, pRes] = await Promise.all([
      fetch('/api/users', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/roles/permissions', { headers: { Authorization: `Bearer ${token}` } }),
    ]);
    if (uRes.ok) setUsers(await uRes.json());
    if (pRes.ok) setPerms(await pRes.json());
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name_en?.toLowerCase().includes(search.toLowerCase()) ||
      u.username?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/users', {
      method: 'POST',
      headers,
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ ...form, name_en: '', name_ar: '', username: '', email: '', mobile: '', employee_id: '' });
      setSubTab('dashboard');
      loadData();
    }
  };

  const handleUserAction = async (id, payload) => {
    await fetch(`/api/users/${id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(payload),
    });
    loadData();
    setSelectedUser(null);
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    await fetch(`/api/users/${id}`, { method: 'DELETE', headers });
    loadData();
    setSelectedUser(null);
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    const lines = csvText.trim().split('\n').filter(Boolean);
    const rows = lines.map((line) => {
      const [username, name_en, role, email, password] = line.split(',').map((s) => s?.trim());
      return { username, name_en, role, email, password };
    });
    const res = await fetch('/api/users/bulk', {
      method: 'POST',
      headers,
      body: JSON.stringify({ rows }),
    });
    const data = await res.json();
    setImportMsg(`Imported ${data.imported || 0} users.`);
    setCsvText('');
    loadData();
  };

  const togglePerm = async (role, module, field, current) => {
    if (user.role !== 'super_admin') return;
    await fetch('/api/roles/permissions', {
      method: 'PUT',
      headers,
      body: JSON.stringify({ role, module, field, value: !current }),
    });
    loadData();
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'dashboard', label: 'User Directory' },
          { id: 'add', label: 'Add New User', icon: UserPlus },
          { id: 'bulk', label: 'Bulk Upload', icon: Upload },
          { id: 'permissions', label: 'Roles & Permissions', icon: Shield },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              subTab === t.id
                ? 'bg-[#9b1c22] text-white'
                : 'bg-[#1b0e11] border border-[#361c21] text-[#cba9ad] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Screen 1: User Management Dashboard */}
      {subTab === 'dashboard' && (
        <div className="space-y-5">
          {/* User Management & Roles Cards */}
          <div>
            <h2 className="text-base font-bold text-white mb-3 pb-2 border-b border-[#9b1c22]">User Management &amp; Roles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { title: 'Students', desc: 'View and manage student profiles, classes, and enrollment details.', role: 'student', icon: GraduationCap, bg: 'bg-[#10b981]', ring: 'text-[#10b981] bg-[#10b981]/15' },
                { title: 'Parents / Guardians', desc: 'Manage parent accounts and link them to their children.', role: 'parent', icon: Users, bg: 'bg-[#7c3aed]', ring: 'text-[#a78bfa] bg-[#7c3aed]/15' },
                { title: 'Employees', desc: 'Add, edit, and manage teachers and other school employees.', role: 'teacher', icon: Briefcase, bg: 'bg-[#0284c7]', ring: 'text-[#38bdf8] bg-[#0284c7]/15' },
                { title: 'Admins', desc: 'Manage school administrators and their access.', role: 'administrator', icon: Shield, bg: 'bg-[#1e293b]', ring: 'text-[#94a3b8] bg-[#1e293b]/60' },
                { title: 'Lead Management', desc: 'Review and approve pending join requests from families.', role: 'all', icon: Target, bg: 'bg-[#e11d48]', ring: 'text-[#fb7185] bg-[#e11d48]/15' },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.title} className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 flex flex-col items-center text-center gap-3 hover:border-[#9b1c22] transition">
                    <div className={`w-12 h-12 rounded-2xl ${card.bg} text-white flex items-center justify-center shadow-md`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{card.title}</div>
                      <p className="text-xs text-[#a68589] mt-1">{card.desc}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => {
                          setRoleFilter(card.role);
                          directoryRef.current?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        title={`View ${card.title}`}
                        className={`w-8 h-8 rounded-full ${card.ring} flex items-center justify-center hover:opacity-80 transition`}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (card.role !== 'all') setForm((f) => ({ ...f, role: card.role }));
                          setSubTab('add');
                        }}
                        title={`Add ${card.title}`}
                        className={`w-8 h-8 rounded-full ${card.ring} flex items-center justify-center hover:opacity-80 transition`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Total Users" value={users.length} />
            <StatCard label="Students" value={users.filter((u) => u.role === 'student').length} />
            <StatCard label="Teachers" value={users.filter((u) => u.role === 'teacher').length} />
            <StatCard label="Active Accounts" value={users.filter((u) => u.status === 'Active').length} color="text-[#2bb673]" />
          </div>

          <div ref={directoryRef} className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#a68589] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search by name, username, or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs"
                />
              </div>
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs">
                <option value="all">All Roles</option>
                {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs">
                <option value="all">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px] text-xs">
                <thead>
                  <tr className="border-b border-[#361c21] text-[11px] uppercase text-[#a68589]">
                    <th className="py-2.5 pr-3">Name</th>
                    <th className="py-2.5 pr-3">Username</th>
                    <th className="py-2.5 pr-3">Role</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a1519]">
                  {filtered.map((u) => (
                    <tr key={u.id} className="hover:bg-[#231215]">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-white">{u.name_en}</div>
                        <div className="text-[11px] text-[#a68589]">{u.email || u.employee_id}</div>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[#e4cdd0]">{u.username}</td>
                      <td className="py-3 pr-3 capitalize text-[#cba9ad]">{u.role.replace('_', ' ')}</td>
                      <td className="py-3 pr-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                          u.status === 'Active' ? 'bg-[#102e20] text-[#2bb673]' : 'bg-[#361115] text-[#ff8a8a]'
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => setSelectedUser(u)}
                          className="px-3 py-1 rounded-lg bg-[#281418] hover:bg-[#3d1d22] text-white text-[11px]"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Screen 2: Add New User */}
      {subTab === 'add' && (
        <form onSubmit={handleCreateUser} className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-6 space-y-4">
          <h2 className="text-sm font-bold text-white">Register New User</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <input required placeholder="Full Name (English)" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="px-3 py-2.5 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
            <input placeholder="Full Name (Arabic)" value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} className="px-3 py-2.5 rounded-lg bg-[#12090b] border border-[#361c21] text-white" dir="rtl" />
            <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="px-3 py-2.5 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
            <input required type="password" placeholder="Initial Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2.5 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2.5 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
            <input placeholder="Mobile Number" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="px-3 py-2.5 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="px-3 py-2.5 rounded-lg bg-[#12090b] border border-[#361c21] text-white">
              {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
            </select>
            <input placeholder="Employee / Student ID" value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} className="px-3 py-2.5 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
            {(form.role === 'teacher' || form.role === 'student') && (
              <select value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} className="px-3 py-2.5 rounded-lg bg-[#12090b] border border-[#361c21] text-white">
                <option value="T12">Grade 12 - Topaz 12 (T12)</option>
                <option value="R10">Grade 10 - Ruby 10 (R10)</option>
                <option value="E7">Grade 7 - Emerald 7 (E7)</option>
              </select>
            )}
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#a41d24] hover:bg-[#b8232b] text-white text-xs font-semibold">
            Create User Account
          </button>
        </form>
      )}

      {/* Screen 4: Bulk Upload */}
      {subTab === 'bulk' && (
        <form onSubmit={handleBulkImport} className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-6 space-y-4">
          <h2 className="text-sm font-bold text-white">Bulk User Upload</h2>
          <p className="text-xs text-[#a68589]">Upload any file or paste lines: <code>username, full_name, role, email, password</code></p>
          <input
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (ev) => setCsvText(String(ev.target?.result || ''));
              reader.readAsText(file);
            }}
            className="block w-full text-xs text-[#cba9ad] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#281418] file:text-white hover:file:bg-[#3d1d22]"
          />
          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="student2, Omar Al Rawahi, student, omar@ips.edu.om, Welcome123"
            className="w-full p-3 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs font-mono"
          />
          {importMsg && <div className="text-xs text-[#2bb673]">{importMsg}</div>}
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#a41d24] text-white text-xs font-semibold">
            Upload Users
          </button>
        </form>
      )}

      {/* Screen 5: Role & Permission Matrix */}
      {subTab === 'permissions' && (
        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 overflow-x-auto">
          <h2 className="text-sm font-bold text-white mb-3">Role & Permission Matrix {user.role !== 'super_admin' && '(Read-only — Super Admin to edit)'}</h2>
          <table className="w-full text-left border-collapse min-w-[680px] text-xs">
            <thead>
              <tr className="border-b border-[#361c21] text-[11px] uppercase text-[#a68589]">
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Module</th>
                <th className="py-2 px-2">View</th>
                <th className="py-2 px-2">Create</th>
                <th className="py-2 px-2">Edit</th>
                <th className="py-2 px-2">Delete</th>
                <th className="py-2 px-2">Approve</th>
                <th className="py-2 px-2">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a1519]">
              {perms.slice(0, 24).map((p, idx) => (
                <tr key={idx}>
                  <td className="py-2 pr-3 capitalize text-[#e8b954]">{p.role.replace('_', ' ')}</td>
                  <td className="py-2 pr-3 text-white">{p.module}</td>
                  {['can_view', 'can_create', 'can_edit', 'can_delete', 'can_approve', 'can_manage'].map((f) => (
                    <td key={f} className="py-2 px-2">
                      <input
                        type="checkbox"
                        checked={Boolean(p[f])}
                        disabled={user.role !== 'super_admin'}
                        onChange={() => togglePerm(p.role, p.module, f, p[f])}
                        className="accent-[#9b1c22]"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Screen 3: User Profile & Actions Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#1b0e11] border border-[#361c21] p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white">{selectedUser.name_en}</h3>
              <button onClick={() => setSelectedUser(null)} className="text-xs text-[#a68589] hover:text-white">Close</button>
            </div>
            <div className="text-xs space-y-1 text-[#cba9ad]">
              <div>Username: <span className="text-white font-mono">{selectedUser.username}</span></div>
              <div>Role: <span className="text-white capitalize">{selectedUser.role.replace('_', ' ')}</span></div>
              <div>Status: <span className="text-white">{selectedUser.status}</span></div>
              <div>Last login: <span className="text-white">{selectedUser.last_login || 'Never'}</span></div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <button onClick={() => handleUserAction(selectedUser.id, { status: 'Active' })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#102e20] text-[#2bb673] text-xs"><CheckCircle className="w-3.5 h-3.5" />Activate</button>
              <button onClick={() => handleUserAction(selectedUser.id, { status: 'Suspended' })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#36260d] text-[#e8b954] text-xs"><XCircle className="w-3.5 h-3.5" />Suspend</button>
              <button onClick={() => handleUserAction(selectedUser.id, { newPassword: 'Reset123!' })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#12263f] text-[#5ea3ff] text-xs"><KeyRound className="w-3.5 h-3.5" />Reset Password</button>
              <button onClick={() => handleDeleteUser(selectedUser.id)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#361115] text-[#ff8a8a] text-xs"><Trash2 className="w-3.5 h-3.5" />Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color = 'text-white' }) {
  return (
    <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-4">
      <div className="text-xs text-[#cba9ad]">{label}</div>
      <div className={`text-2xl font-bold mt-1 ${color}`}>{value}</div>
    </div>
  );
}
