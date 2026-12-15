import { useState } from 'react';
import { Check, Upload, Download, BookOpen, ListTodo, CalendarDays, FolderOpen, Eye, Plus, Trash2, Clock, Award } from 'lucide-react';

const SCHOLARS_T12 = [
  { id: 1, name: 'Salim Al Harthi', guardian: 'Mr. Hamdan Al Harthi', mobile: '+968 9000 0001', rate14: '99%', mark: 75 },
  { id: 2, name: 'Maryam Al Busaidi', guardian: 'Mrs. Huda Al Busaidi', mobile: '+968 9000 0002', rate14: '96%', mark: 67 },
  { id: 3, name: 'Khalid Al Rawahi', guardian: 'Mr. Rashid Al Rawahi', mobile: '+968 9000 0003', rate14: '100%', mark: 87 },
  { id: 4, name: 'Aisha Al Lawati', guardian: 'Mr. Nasser Al Lawati', mobile: '+968 9000 0004', rate14: '91%', mark: 86 },
  { id: 5, name: 'Yusuf Al Kindi', guardian: 'Mrs. Amal Al Kindi', mobile: '+968 9000 0005', rate14: '88%', mark: 47 },
  { id: 6, name: 'Fatma Al Hinai', guardian: 'Mr. Sultan Al Hinai', mobile: '+968 9000 0006', rate14: '94%', mark: 65 },
  { id: 7, name: 'Hamad Al Mamari', guardian: 'Mr. Said Al Mamari', mobile: '+968 9000 0007', rate14: '92%', mark: 74 },
  { id: 8, name: 'Noor Al Siyabi', guardian: 'Mrs. Sara Al Siyabi', mobile: '+968 9000 0008', rate14: '97%', mark: 86 },
  { id: 9, name: 'Ali Al Farsi', guardian: 'Mr. Faisal Al Farsi', mobile: '+968 9000 0009', rate14: '89%', mark: 53 },
  { id: 10, name: 'Zainab Al Balushi', guardian: 'Mr. Badr Al Balushi', mobile: '+968 9000 0010', rate14: '93%', mark: 48 },
];

export default function ModuleViews({ tab, data, user, onNavigate, onRefresh }) {
  const visibleScholars =
    user.role === 'student'
      ? SCHOLARS_T12.filter((s) => s.name === user.name)
      : user.role === 'parent'
      ? SCHOLARS_T12.filter((s) => s.name === 'Salim Al Harthi')
      : SCHOLARS_T12;
  const [hubTab, setHubTab] = useState('overview');
  const [attLesson, setAttLesson] = useState('3. Mathematics · yours');
  const [attStatus, setAttStatus] = useState(
    Object.fromEntries(SCHOLARS_T12.map((s) => [s.id, 'P']))
  );
  const [attSaved, setAttSaved] = useState(false);

  const [gpScholar, setGpScholar] = useState('Salim Al Harthi');
  const [gpDate, setGpDate] = useState('2026-12-15');
  const [gpTime, setGpTime] = useState('11:30');
  const [gpReason, setGpReason] = useState('Medical appointment');
  const [gpCollector, setGpCollector] = useState('');

  const [marks, setMarks] = useState(
    Object.fromEntries(SCHOLARS_T12.map((s) => [s.id, s.mark]))
  );
  const [marksSaved, setMarksSaved] = useState(false);
  const [openReport, setOpenReport] = useState(true);

  const [hwClass, setHwClass] = useState('Grade 12 - Topaz 12 (T12)');
  const [hwSubject, setHwSubject] = useState('Mathematics');
  const [hwDue, setHwDue] = useState('2026-12-20');
  const [hwTask, setHwTask] = useState('');

  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState([]);
  const [showAddFee, setShowAddFee] = useState(false);
  const [newFee, setNewFee] = useState({ family: '', amount: 'OMR 500.000', due: '30 Dec 2026', status: 'Unpaid' });
  const [feeMsg, setFeeMsg] = useState('');

  const avgMark = Math.round(
    Object.values(marks).reduce((sum, v) => sum + Number(v || 0), 0) / SCHOLARS_T12.length
  );

  const handleIssuePass = async (e) => {
    e.preventDefault();
    await fetch('/api/gate-passes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: gpScholar,
        className: 'Grade 12 - Topaz 12 (T12)',
        reason: gpReason,
        requestedBy: gpCollector || user.name,
        time: gpTime,
      }),
    });
    setGpCollector('');
    onRefresh();
  };

  const updateGatePass = async (id, status) => {
    await fetch(`/api/gate-passes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    onRefresh();
  };

  const handlePostHomework = async (e) => {
    e.preventDefault();
    if (!hwTask.trim()) return;
    await fetch('/api/homework', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: hwSubject,
        title: hwTask,
        className: hwClass,
        due: hwDue,
      }),
    });
    setHwTask('');
    onRefresh();
  };

  return (
    <div className="space-y-5">
      {tab === 'academic-hub' && (
        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {['overview', 'syllabus', 'daily-log', 'weekly-recap', 'notes'].map((t) => (
              <button
                key={t}
                onClick={() => setHubTab(t)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium capitalize transition ${
                  hubTab === t
                    ? 'bg-[#9b1c22] text-white'
                    : 'bg-[#221115] border border-[#361c21] text-[#cba9ad] hover:text-white'
                }`}
              >
                {t.replace('-', ' ')}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#a68589]">
            Learning management in one place: syllabus plans, the daily curriculum log, weekly recaps and study notes.
          </p>
          {hubTab === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                { id: 'syllabus', icon: BookOpen, title: 'Syllabus plans', desc: 'Chapters for each class and subject, with progress taken from the daily log.', badge: '45% covered' },
                { id: 'daily-log', icon: ListTodo, title: 'Daily log', desc: 'Record the chapter and topics you covered today.', badge: '27/27 lessons logged, 5 days' },
                { id: 'weekly-recap', icon: CalendarDays, title: 'Weekly recap', desc: 'Each week from Sunday to Thursday, organised by month and class.', badge: 'Week of 13 Dec' },
                { id: 'notes', icon: FolderOpen, title: 'Notes', desc: 'Study notes, worksheets and slides shared by teachers.', badge: '7 files' },
              ].map((c) => {
                const Icon = c.icon;
                return (
                  <button key={c.title} onClick={() => setHubTab(c.id)} className="text-left rounded-2xl bg-[#201014] border border-[#361c21] hover:border-[#9b1c22] hover:-translate-y-0.5 p-5 flex flex-col justify-between gap-4 transition-all shadow-sm">
                    <div>
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#9b1c22] to-[#6e1116] text-white flex items-center justify-center mb-3.5 shadow-md">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-base font-bold text-white mb-1.5">{c.title}</h3>
                      <p className="text-xs text-[#cbb0b4] leading-relaxed">{c.desc}</p>
                    </div>
                    <span className="inline-block self-start px-3 py-1 rounded-full bg-[#12263f] text-[#5ea3ff] border border-[#1d3b61] text-xs font-semibold">
                      {c.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {hubTab === 'syllabus' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data?.academicHub?.syllabus?.map((s, i) => (
                <div key={i} className="p-4 rounded-xl bg-[#221115] border border-[#361c21]">
                  <div className="flex justify-between text-xs font-semibold text-white"><span>{s.subject}</span><span className="text-[#5ea3ff]">{s.progress}%</span></div>
                  <div className="text-[11px] text-[#a68589] mt-1">{s.className} · {s.chapter}</div>
                </div>
              ))}
            </div>
          )}

          {hubTab === 'daily-log' && (
            <div className="space-y-2.5">
              {data?.academicHub?.dailyLogs?.map((log, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-[#221115] border border-[#361c21] flex justify-between text-xs">
                  <div><div className="font-semibold text-white">{log.subject} ({log.className}) — {log.topic}</div><div className="text-[#a68589]">{log.teacher}</div></div>
                  <span className="text-[#e8b954]">{log.date}</span>
                </div>
              ))}
            </div>
          )}

          {(hubTab === 'weekly-recap' || hubTab === 'notes') && (
            <div className="p-4 rounded-xl bg-[#221115] border border-[#361c21] text-xs text-[#cba9ad]">
              {hubTab === 'weekly-recap' ? 'Week of 13 Dec — All Sunday–Thursday lesson recaps compiled.' : '7 study files uploaded for Grade 12 - Topaz 12 (T12).'}
            </div>
          )}
        </div>
      )}

      {tab === 'attendance' && (
        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {['1. Biology', '2. Physical Education', '3. Mathematics · yours', '4. English', '5. Arabic', '6. Islamic Studies'].map((l) => (
              <button
                key={l}
                onClick={() => setAttLesson(l)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                  attLesson === l
                    ? 'bg-[#9b1c22] text-white'
                    : 'bg-[#221115] border border-[#361c21] text-[#cba9ad] hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-white">
              Lesson {attLesson} · 09:20 - 10:15
            </div>
            {['teacher', 'administrator', 'vice_principal'].includes(user.role) && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAttStatus(Object.fromEntries(SCHOLARS_T12.map((s) => [s.id, 'P'])))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#221115] border border-[#361c21] text-xs text-[#e4cdd0] hover:text-white"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Mark all present</span>
                </button>
                <button
                  onClick={() => setAttSaved(true)}
                  className="px-4 py-1.5 rounded-lg bg-[#a41d24] hover:bg-[#b8232b] text-xs font-semibold text-white"
                >
                  {attSaved ? 'Saved!' : 'Save attendance for lesson 3'}
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[520px] text-xs">
              <thead>
                <tr className="border-b border-[#361c21] text-[11px] uppercase text-[#a68589]">
                  <th className="py-2.5 pr-3">#</th>
                  <th className="py-2.5 pr-4">Scholar</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">14 Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a1519]">
                {visibleScholars.map((s) => (
                  <tr key={s.id} className="hover:bg-[#231215]">
                    <td className="py-3 pr-3 text-[#a68589]">{s.id}</td>
                    <td className="py-3 pr-4 font-medium text-white">{s.name}</td>
                    <td className="py-3 pr-4">
                      {['teacher', 'administrator', 'vice_principal'].includes(user.role) ? (
                        <div className="inline-flex rounded-lg border border-[#361c21] overflow-hidden">
                          {['P', 'L', 'A', 'E'].map((code) => (
                            <button
                              key={code}
                              onClick={() => {
                                setAttStatus((prev) => ({ ...prev, [s.id]: code }));
                                setAttSaved(false);
                              }}
                              className={`px-2.5 py-1 text-[11px] font-semibold transition ${
                                attStatus[s.id] === code
                                  ? code === 'P'
                                    ? 'bg-[#2bb673] text-[#0d1f16]'
                                    : code === 'A'
                                    ? 'bg-[#a41d24] text-white'
                                    : 'bg-[#e8b954] text-[#261a05]'
                                  : 'bg-[#190d10] text-[#a68589] hover:text-white'
                              }`}
                            >
                              {code}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-[#102e20] text-[#2bb673] text-xs font-medium">
                          {attStatus[s.id] === 'P' ? 'Present' : attStatus[s.id] === 'L' ? 'Late' : attStatus[s.id] === 'A' ? 'Absent' : 'Excused'}
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right text-[#e4cdd0]">{s.rate14}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'gate-passes' && (
        <div className="space-y-5">
          {user.role !== 'parent' && (
            <form onSubmit={handleIssuePass} className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">Issue a pass for your class</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select value={gpScholar} onChange={(e) => setGpScholar(e.target.value)} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs">
                  {SCHOLARS_T12.map((s) => <option key={s.id}>{s.name}</option>)}
                </select>
                <input type="date" value={gpDate} onChange={(e) => setGpDate(e.target.value)} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs" />
                <input type="time" value={gpTime} onChange={(e) => setGpTime(e.target.value)} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs" />
                <select value={gpReason} onChange={(e) => setGpReason(e.target.value)} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs">
                  <option>Medical appointment</option>
                  <option>Family matter</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Who will collect"
                  value={gpCollector}
                  onChange={(e) => setGpCollector(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs"
                />
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#a41d24] hover:bg-[#b8232b] text-white text-xs font-semibold">
                  Issue pass
                </button>
              </div>
            </form>
          )}

          <input
            id="fee-file-upload"
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFeeMsg(`Uploaded fee document: ${f.name}`);
            }}
          />

          {feeMsg && (
            <div className="px-4 py-2.5 rounded-xl bg-[#102e20] border border-[#2bb673]/40 text-xs text-[#2bb673]">
              {feeMsg}
            </div>
          )}

          {showAddFee && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFee.family.trim()) return;
                data?.fees?.unshift({ id: `inv${Date.now()}`, ...newFee });
                setFeeMsg(`Added fee invoice for ${newFee.family}`);
                setNewFee({ family: '', amount: 'OMR 500.000', due: '30 Dec 2026', status: 'Unpaid' });
                setShowAddFee(false);
              }}
              className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
            >
              <input required placeholder="Family / Student Name" value={newFee.family} onChange={(e) => setNewFee({ ...newFee, family: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <input required placeholder="Amount (e.g. OMR 500.000)" value={newFee.amount} onChange={(e) => setNewFee({ ...newFee, amount: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <input placeholder="Due Date" value={newFee.due} onChange={(e) => setNewFee({ ...newFee, due: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#a41d24] text-white font-semibold">Save Fee</button>
            </form>
          )}

          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">Passes</h2>
            {data?.gatePasses?.map((gp) => (
              <div key={gp.id} className="p-4 rounded-xl bg-[#221115] border border-[#361c21] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{gp.studentName}</div>
                  <div className="text-xs text-[#a68589]">
                    {gp.className} · {gp.reason} · {gp.time} · Collected by: {gp.requestedBy}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    gp.status === 'Approved' ? 'bg-[#102e20] text-[#2bb673]' : gp.status === 'Rejected' ? 'bg-[#361115] text-[#ff8a8a]' : 'bg-[#36260d] text-[#e8b954]'
                  }`}>
                    {gp.status}
                  </span>
                  {gp.status === 'Pending' && user.role !== 'parent' && (
                    <>
                      <button onClick={() => updateGatePass(gp.id, 'Approved')} className="px-3 py-1 rounded-lg bg-[#2bb673] text-[#0d1f16] text-xs font-semibold">Approve</button>
                      <button onClick={() => updateGatePass(gp.id, 'Rejected')} className="px-3 py-1 rounded-lg bg-[#361115] text-[#ff8a8a] text-xs font-semibold">Reject</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'exams' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-r from-[#9b1c22] to-[#6e1116] p-5 text-white shadow-md">
            <h2 className="text-base font-bold">Exams &amp; Results Management</h2>
            <p className="text-xs text-white/85 mt-0.5">Results and DateSheet.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#87171c] text-white flex items-center justify-center shadow-md">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">Official Progress and Report Card</h3>
              <p className="text-xs text-[#a68589]">Official Progress Report 2026–2027 with school crest, Term 1 &amp; 2 tests, comments, attendance, and signatures.</p>
              <button onClick={() => onNavigate && onNavigate('report-cards')} className="px-4 py-1.5 rounded-lg bg-[#2a1216] hover:bg-[#3d171d] text-[#ff8a8a] text-xs font-semibold transition">
                Open Report Cards &gt;
              </button>
            </div>

            <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#059669] text-white flex items-center justify-center shadow-md">
                <CalendarDays className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">DateSheet</h3>
              <p className="text-xs text-[#a68589]">Classes schedule management with short tests and term assessments.</p>
              <button onClick={() => onNavigate && onNavigate('timetable')} className="px-4 py-1.5 rounded-lg bg-[#102e20] hover:bg-[#16402d] text-[#2bb673] text-xs font-semibold transition">
                Open Timetable &gt;
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-white">Enter marks · Grade 12 - Topaz 12 (T12) · Mathematics</h2>
            <span className="text-xs text-[#e8b954] font-semibold">Class average: {avgMark}%</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[460px] text-xs">
              <thead>
                <tr className="border-b border-[#361c21] text-[11px] uppercase text-[#a68589]">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 pr-4">Scholar</th>
                  <th className="py-2 pr-4">Mark out of 100</th>
                  <th className="py-2 text-right">Percent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a1519]">
                {visibleScholars.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 text-[#a68589]">{s.id}</td>
                    <td className="py-2.5 pr-4 font-medium text-white">{s.name}</td>
                    <td className="py-2.5 pr-4">
                      {['teacher', 'administrator'].includes(user.role) ? (
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={marks[s.id]}
                          onChange={(e) => {
                            setMarks((prev) => ({ ...prev, [s.id]: e.target.value }));
                            setMarksSaved(false);
                          }}
                          className="w-20 px-2.5 py-1 rounded bg-[#12090b] border border-[#361c21] text-white text-xs"
                        />
                      ) : (
                        <span className="text-white font-semibold">{marks[s.id]} / 100</span>
                      )}
                    </td>
                    <td className="py-2.5 text-right text-[#e4cdd0]">{marks[s.id]}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {['teacher', 'administrator'].includes(user.role) && (
            <button
              onClick={() => setMarksSaved(true)}
              className="px-5 py-2 rounded-lg bg-[#a41d24] hover:bg-[#b8232b] text-white text-xs font-semibold"
            >
              {marksSaved ? 'Marks saved!' : 'Save marks'}
            </button>
          )}
          </div>
        </div>
      )}

      {tab === 'report-cards' && (
        <div className="space-y-5">
          <input
            id="fee-file-upload"
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFeeMsg(`Uploaded fee document: ${f.name}`);
            }}
          />

          {feeMsg && (
            <div className="px-4 py-2.5 rounded-xl bg-[#102e20] border border-[#2bb673]/40 text-xs text-[#2bb673]">
              {feeMsg}
            </div>
          )}

          {showAddFee && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFee.family.trim()) return;
                data?.fees?.unshift({ id: `inv${Date.now()}`, ...newFee });
                setFeeMsg(`Added fee invoice for ${newFee.family}`);
                setNewFee({ family: '', amount: 'OMR 500.000', due: '30 Dec 2026', status: 'Unpaid' });
                setShowAddFee(false);
              }}
              className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
            >
              <input required placeholder="Family / Student Name" value={newFee.family} onChange={(e) => setNewFee({ ...newFee, family: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <input required placeholder="Amount (e.g. OMR 500.000)" value={newFee.amount} onChange={(e) => setNewFee({ ...newFee, amount: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <input placeholder="Due Date" value={newFee.due} onChange={(e) => setNewFee({ ...newFee, due: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#a41d24] text-white font-semibold">Save Fee</button>
            </form>
          )}

          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Signature progress · Term 1</h2>
              <button
                onClick={() => setOpenReport((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-[#9b1c22] text-white text-xs font-medium"
              >
                {openReport ? 'Hide report card' : 'Open Salim Al Harthi Report Card'}
              </button>
            </div>
            {data?.reportCards?.map((rc) => (
              <div key={rc.id} className="p-3.5 rounded-xl bg-[#221115] border border-[#361c21] flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-white">{rc.student}</span>
                  <span className="text-[#a68589] ml-2">{rc.className}</span>
                </div>
                <span className="text-[#2bb673] font-semibold">{rc.average} · {rc.status}</span>
              </div>
            ))}
          </div>

          {openReport && (
            <div className="rounded-2xl bg-white text-[#1a1a1a] p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex items-center gap-4 border-b border-gray-200 pb-4 justify-between">
                <div className="flex items-center gap-4">
                  <img src="/ips-logo.jpg" alt="IPS Logo" className="w-12 h-12 rounded-lg object-contain bg-black p-0.5" />
                  <div>
                    <h3 className="text-lg font-bold text-[#1a1a1a]">International Pioneers School</h3>
                    <p className="text-xs text-gray-500">Student report card · Academic year 2026-2027 · Term 1</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-[#8b1a20] text-white text-xs font-medium print:hidden"
                >
                  Print / Save PDF
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div><span className="text-gray-500 block">SCHOLAR</span><strong>Salim Al Harthi</strong></div>
                <div><span className="text-gray-500 block">CLASS</span><strong>Grade 12 - Topaz 12 (T12)</strong></div>
                <div><span className="text-gray-500 block">OVERALL</span><strong>1243 / 1760 · 71% · B</strong></div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-100 text-gray-600">
                      <th className="p-2">Subject</th>
                      <th className="p-2">Short test 1 /60</th>
                      <th className="p-2">Short test 2 /60</th>
                      <th className="p-2">Term assessment 1 /100</th>
                      <th className="p-2">Total</th>
                      <th className="p-2">%</th>
                      <th className="p-2">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr><td className="p-2 font-medium">Mathematics</td><td className="p-2">45</td><td className="p-2">44</td><td className="p-2">75</td><td className="p-2">164 / 220</td><td className="p-2">75%</td><td className="p-2 font-bold">B</td></tr>
                    <tr><td className="p-2 font-medium">English</td><td className="p-2">48</td><td className="p-2">46</td><td className="p-2">67</td><td className="p-2">161 / 220</td><td className="p-2">73%</td><td className="p-2 font-bold">B</td></tr>
                    <tr><td className="p-2 font-medium">Arabic</td><td className="p-2">48</td><td className="p-2">39</td><td className="p-2">80</td><td className="p-2">167 / 220</td><td className="p-2">76%</td><td className="p-2 font-bold">B</td></tr>
                    <tr><td className="p-2 font-medium">Islamic Studies</td><td className="p-2">45</td><td className="p-2">48</td><td className="p-2">73</td><td className="p-2">166 / 220</td><td className="p-2">75%</td><td className="p-2 font-bold">B</td></tr>
                    <tr><td className="p-2 font-medium">Physics</td><td className="p-2">38</td><td className="p-2">35</td><td className="p-2">72</td><td className="p-2">145 / 220</td><td className="p-2">66%</td><td className="p-2 font-bold">C</td></tr>
                    <tr><td className="p-2 font-medium">Chemistry</td><td className="p-2">38</td><td className="p-2">35</td><td className="p-2">66</td><td className="p-2">139 / 220</td><td className="p-2">63%</td><td className="p-2 font-bold">C</td></tr>
                    <tr><td className="p-2 font-medium">Biology</td><td className="p-2">42</td><td className="p-2">40</td><td className="p-2">70</td><td className="p-2">152 / 220</td><td className="p-2">69%</td><td className="p-2 font-bold">C</td></tr>
                    <tr><td className="p-2 font-medium">Physical Education</td><td className="p-2">38</td><td className="p-2">45</td><td className="p-2">81</td><td className="p-2">164 / 220</td><td className="p-2">75%</td><td className="p-2 font-bold">B</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-gray-200">
                <div><strong>Class teacher:</strong> Ms. Asma Ali Khaja (Digitally signed)</div>
                <div><strong>Principal:</strong> Dr. Fawzia Shakir (Digitally signed)</div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'homework' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { title: 'Upload Homework', sub: 'Select class & subject to upload homework.', icon: Upload, bg: 'bg-[#ea580c]' },
              { title: 'Current Homeworks', sub: 'View current pending homeworks and submissions.', icon: BookOpen, bg: 'bg-[#0d9488]' },
              { title: 'Homework History', sub: 'Browse past homeworks and submission records.', icon: Clock, bg: 'bg-[#7c3aed]' },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.title} className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 flex flex-col items-center text-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl ${c.bg} text-white flex items-center justify-center shadow-md`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="text-sm font-bold text-white">{c.title}</div>
                  <p className="text-xs text-[#a68589]">{c.sub}</p>
                </div>
              );
            })}
          </div>
          {user.role === 'teacher' && (
            <form onSubmit={handlePostHomework} className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">Upload homework</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={hwClass} onChange={(e) => setHwClass(e.target.value)} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs">
                  <option>Grade 12 - Topaz 12 (T12)</option>
                  <option>Grade 10 - Ruby 10 (R10)</option>
                  <option>Grade 7 - Emerald 7 (E7)</option>
                </select>
                <select value={hwSubject} onChange={(e) => setHwSubject(e.target.value)} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs">
                  <option>Mathematics</option>
                  <option>Physics</option>
                  <option>English</option>
                  <option>Chemistry</option>
                </select>
                <input type="date" value={hwDue} onChange={(e) => setHwDue(e.target.value)} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs" />
              </div>
              <input
                type="text"
                placeholder="What students should do"
                value={hwTask}
                onChange={(e) => setHwTask(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs"
              />
              <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#a41d24] hover:bg-[#b8232b] text-white text-xs font-semibold">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
              </button>
            </form>
          )}

          <input
            id="fee-file-upload"
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFeeMsg(`Uploaded fee document: ${f.name}`);
            }}
          />

          {feeMsg && (
            <div className="px-4 py-2.5 rounded-xl bg-[#102e20] border border-[#2bb673]/40 text-xs text-[#2bb673]">
              {feeMsg}
            </div>
          )}

          {showAddFee && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFee.family.trim()) return;
                data?.fees?.unshift({ id: `inv${Date.now()}`, ...newFee });
                setFeeMsg(`Added fee invoice for ${newFee.family}`);
                setNewFee({ family: '', amount: 'OMR 500.000', due: '30 Dec 2026', status: 'Unpaid' });
                setShowAddFee(false);
              }}
              className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
            >
              <input required placeholder="Family / Student Name" value={newFee.family} onChange={(e) => setNewFee({ ...newFee, family: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <input required placeholder="Amount (e.g. OMR 500.000)" value={newFee.amount} onChange={(e) => setNewFee({ ...newFee, amount: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <input placeholder="Due Date" value={newFee.due} onChange={(e) => setNewFee({ ...newFee, due: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#a41d24] text-white font-semibold">Save Fee</button>
            </form>
          )}

          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">Homework you set</h2>
            {data?.homework?.map((hw) => (
              <div key={hw.id} className="p-4 rounded-xl bg-[#221115] border border-[#361c21] flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-white">{hw.title}</div>
                  <div className="text-xs text-[#a68589]">{hw.subject} · {hw.className} · Due {hw.due}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#36260d] text-[#e8b954] text-xs font-medium">{hw.status}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const blob = new Blob([`${hw.subject} - ${hw.title}\nClass: ${hw.className}\nDue: ${hw.due}`], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${hw.subject}-homework.txt`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#281418] hover:bg-[#3d1d22] text-white text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  {user.role === 'student' && (
                    <label className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#9b1c22] hover:bg-[#b8232b] text-white text-xs cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Work</span>
                      <input type="file" className="hidden" onChange={() => alert(`Homework uploaded for ${hw.subject}!`)} />
                    </label>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'timetable' && (
        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Grade 12 - Topaz 12 (T12)</h2>
            <span className="px-3 py-1 rounded-full bg-[#221115] border border-[#361c21] text-[11px] text-[#cba9ad]">
              6 lessons · 55 min each
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px] text-xs">
              <thead>
                <tr className="border-b border-[#361c21] text-[11px] uppercase text-[#a68589]">
                  <th className="py-2.5 pr-3">Lesson</th>
                  <th className="py-2.5 pr-3">Sunday</th>
                  <th className="py-2.5 pr-3">Monday</th>
                  <th className="py-2.5 px-3 bg-[#2a1216] text-white">Tuesday</th>
                  <th className="py-2.5 px-3">Wednesday</th>
                  <th className="py-2.5 pl-3">Thursday</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a1519]">
                {[
                  { n: '1', t: '07:30-08:25', s: ['Mathematics|Asma Ali Khaja', 'Islamic Studies|Moza Al Hajri', 'Biology|Khamis Al Abri', 'English|Khamis Al Abri', 'Physics|Hilal Al Wahaibi'] },
                  { n: '2', t: '08:25-09:20', s: ['English|Khamis Al Abri', 'Physics|Hilal Al Wahaibi', 'Physical Education|Said Al Balushi', 'Arabic|Buthaina Al Shamsi', 'Chemistry|Asma Ali Khaja'] },
                  { n: '3', t: '09:20-10:15', s: ['Arabic|Buthaina Al Shamsi', 'Chemistry|Asma Ali Khaja', 'Mathematics|Asma Ali Khaja', 'Islamic Studies|Moza Al Hajri', 'Biology|Khamis Al Abri'] },
                ].map((r) => (
                  <tr key={r.n}>
                    <td className="py-3 pr-3"><div className="font-bold text-white">{r.n}</div><div className="text-[11px] text-[#a68589]">{r.t}</div></td>
                    {r.s.map((cell, idx) => {
                      const [subj, teach] = cell.split('|');
                      return (
                        <td key={idx} className={`py-3 px-3 ${idx === 2 ? 'bg-[#2a1216]' : ''}`}>
                          <div className="font-semibold text-white">{subj}</div>
                          <div className="text-[11px] text-[#a68589]">{teach}</div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td colSpan={6} className="py-2 text-center text-[11px] text-[#cba9ad] bg-[#221115]">
                    Break 10:15 - 10:35
                  </td>
                </tr>
                {[
                  { n: '4', t: '10:35-11:30', s: ['Islamic Studies|Moza Al Hajri', 'Biology|Khamis Al Abri', 'English|Khamis Al Abri', 'Physics|Hilal Al Wahaibi', 'Physical Education|Said Al Balushi'] },
                  { n: '5', t: '11:30-12:25', s: ['Physics|Hilal Al Wahaibi', 'Physical Education|Said Al Balushi', 'Arabic|Buthaina Al Shamsi', 'Chemistry|Asma Ali Khaja', 'Mathematics|Asma Ali Khaja'] },
                  { n: '6', t: '12:25-13:20', s: ['Chemistry|Asma Ali Khaja', 'Mathematics|Asma Ali Khaja', 'Islamic Studies|Moza Al Hajri', 'Biology|Khamis Al Abri', 'English|Khamis Al Abri'] },
                ].map((r) => (
                  <tr key={r.n}>
                    <td className="py-3 pr-3"><div className="font-bold text-white">{r.n}</div><div className="text-[11px] text-[#a68589]">{r.t}</div></td>
                    {r.s.map((cell, idx) => {
                      const [subj, teach] = cell.split('|');
                      return (
                        <td key={idx} className={`py-3 px-3 ${idx === 2 ? 'bg-[#2a1216]' : ''}`}>
                          <div className="font-semibold text-white">{subj}</div>
                          <div className="text-[11px] text-[#a68589]">{teach}</div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'substitutions' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-4"><div className="text-xs text-[#cba9ad]">Teachers absent</div><div className="text-2xl font-bold text-white mt-1">1</div></div>
            <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-4"><div className="text-xs text-[#cba9ad]">Lessons to cover</div><div className="text-2xl font-bold text-white mt-1">6</div></div>
            <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-4"><div className="text-xs text-[#cba9ad]">Covered</div><div className="text-2xl font-bold text-white mt-1">5</div></div>
            <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-4"><div className="text-xs text-[#cba9ad]">Need a substitute</div><div className="text-2xl font-bold text-[#e8b954] mt-1">1</div></div>
          </div>
          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#a68589] mb-1">Your cover lessons · 1</div>
              <div className="text-sm font-semibold text-white">7 · Science · C4</div>
              <div className="text-xs text-[#a68589]">Tuesday 15 Dec · 11:50 - 12:30 · covering Ms. Moza Al Hajri</div>
            </div>
            <button onClick={() => onNavigate && onNavigate('attendance')} className="px-4 py-2 rounded-lg bg-[#a41d24] hover:bg-[#b8232b] text-white text-xs font-semibold self-start sm:self-center">Take attendance</button>
          </div>
          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 overflow-x-auto">
            <div className="text-sm font-semibold text-white mb-3">Ms. Moza Al Hajri <span className="text-xs font-normal text-[#a68589]">Sick leave · 6 lessons</span></div>
            <table className="w-full text-left border-collapse min-w-[520px] text-xs">
              <thead><tr className="border-b border-[#361c21] text-[11px] uppercase text-[#a68589]"><th className="py-2 pr-3">Lesson</th><th className="py-2 pr-3">Class</th><th className="py-2 pr-3">Subject</th><th className="py-2">Substitute</th></tr></thead>
              <tbody className="divide-y divide-[#2a1519]">
                <tr><td className="py-2.5 pr-3 text-white">3 · 08:50 - 09:30</td><td className="py-2.5 pr-3 text-[#cba9ad]">P2</td><td className="py-2.5 pr-3 text-white">Mathematics</td><td className="py-2.5 text-white">Ms. Salma Al Rawahi</td></tr>
                <tr><td className="py-2.5 pr-3 text-white">4 · 09:30 - 10:10</td><td className="py-2.5 pr-3 text-[#cba9ad]">E7</td><td className="py-2.5 pr-3 text-white">English</td><td className="py-2.5 text-white">Ms. Buthaina Al Shamsi</td></tr>
                <tr><td className="py-2.5 pr-3 text-white">5 · 11:30 - 12:25</td><td className="py-2.5 pr-3 text-[#cba9ad]">R10</td><td className="py-2.5 pr-3 text-white">Arabic</td><td className="py-2.5 text-white">Mr. Hilal Al Wahaibi</td></tr>
                <tr><td className="py-2.5 pr-3 text-white">7 · 11:50 - 12:30</td><td className="py-2.5 pr-3 text-[#cba9ad]">C4</td><td className="py-2.5 pr-3 text-white">Science</td><td className="py-2.5 text-white">Ms. Asma Ali Khaja</td></tr>
                <tr><td className="py-2.5 pr-3 text-white">6 · 12:25 - 13:20</td><td className="py-2.5 pr-3 text-[#cba9ad]">T12</td><td className="py-2.5 pr-3 text-white">Islamic Studies</td><td className="py-2.5 text-white">Mr. Said Al Balushi</td></tr>
                <tr><td className="py-2.5 pr-3 text-white">8 · 12:30 - 13:10</td><td className="py-2.5 pr-3 text-[#cba9ad]">P2</td><td className="py-2.5 pr-3 text-white">Social Studies</td><td className="py-2.5"><span className="px-2 py-0.5 rounded-full bg-[#36260d] text-[#e8b954]">Not assigned yet</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'calendar' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white">December 2026</h2>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-[#12263f] text-[#5ea3ff]">Holiday</span>
                <span className="px-2 py-0.5 rounded-full bg-[#361115] text-[#ff8a8a]">Exam</span>
                <span className="px-2 py-0.5 rounded-full bg-[#102e20] text-[#2bb673]">Activity</span>
                <span className="px-2 py-0.5 rounded-full bg-[#36260d] text-[#e8b954]">Academic</span>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-[#a68589]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-1">{d}</div>)}
              <div /><div />
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                <div key={day} className={`min-h-[54px] p-1.5 rounded-lg border text-left ${day === 15 ? 'border-[#e88a90] bg-[#2a1216]' : 'border-[#2a1519] bg-[#160b0d]'}`}>
                  <div className="text-[11px] font-semibold text-white">{day}</div>
                  {day === 3 && <div className="mt-1 px-1 py-0.5 rounded bg-[#361115] text-[#ff8a8a] text-[9px] truncate">● Term assessment 1</div>}
                  {day === 10 && <div className="mt-1 px-1 py-0.5 rounded bg-[#102e20] text-[#2bb673] text-[9px] truncate">● Science Activity</div>}
                  {day === 17 && <div className="mt-1 px-1 py-0.5 rounded bg-[#36260d] text-[#e8b954] text-[9px] truncate">● Report cards relea...</div>}
                  {day === 21 && <div className="mt-1 px-1 py-0.5 rounded bg-[#361115] text-[#ff8a8a] text-[9px] truncate">● Parent-teacher me...</div>}
                  {day === 24 && <div className="mt-1 px-1 py-0.5 rounded bg-[#12263f] text-[#5ea3ff] text-[9px] truncate">● Winter Break</div>}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-2.5">
            <h3 className="text-sm font-semibold text-white mb-2">Upcoming dates</h3>
            {[
              { t: 'Report cards released', d: 'Thu, 17 December 2026', c: 'bg-[#e8b954]' },
              { t: 'Parent-teacher meeting', d: 'Mon, 21 December 2026', c: 'bg-[#ff8a8a]' },
              { t: 'Grade 12 mock exam', d: 'Sun, 10 January 2027', c: 'bg-[#ff8a8a]' },
              { t: 'Sports day', d: 'Wed, 20 January 2027', c: 'bg-[#2bb673]' },
            ].map((u) => (
              <div key={u.t} className="flex items-center gap-3 py-2 border-b border-[#2a1519] last:border-0 text-xs">
                <span className={`w-2 h-2 rounded-full ${u.c}`} />
                <div><div className="font-semibold text-white">{u.t}</div><div className="text-[11px] text-[#a68589]">{u.d}</div></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'notices' && (
        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white">Notice board</h2>
          {data?.notices?.map((n) => (
            <div key={n.id} className="p-4 rounded-xl bg-[#221115] border border-[#361c21]">
              <div className="flex items-center gap-2 text-[11px] text-[#a68589] mb-1">
                <span className="px-2 py-0.5 rounded-full bg-[#2e181c] text-[#e4cdd0]">{n.audience}</span>
                <span>{n.date}</span>
              </div>
              <div className="text-sm font-semibold text-white">{n.title}</div>
              {n.body && <p className="text-xs text-[#cba9ad] mt-1">{n.body}</p>}
            </div>
          ))}
        </div>
      )}

      {tab === 'messages' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-4 space-y-2.5">
            <div className="flex gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-[#9b1c22] text-white text-xs font-medium">Inbox 1</span>
              <span className="px-3 py-1 rounded-full bg-[#221115] border border-[#361c21] text-[#cba9ad] text-xs">Class oversight (1)</span>
            </div>
            {[
              { n: 'Mr. Badr Al Balushi', sub: 'Parent of Zainab, Anwar · T12, E7', active: true },
              { n: 'Mr. Faisal Al Farsi', sub: 'Parent of Ali, Hind, Dhuha · T12, R10, C4' },
              { n: 'Mr. Hamdan Al Harthi', sub: 'Parent of Salim, Layla · T12, E7' },
              { n: 'Mr. Nasser Al Lawati', sub: 'Parent of Aisha, Hassan · T12, P2' },
            ].map((c) => (
              <div key={c.n} className={`p-3 rounded-xl border text-xs ${c.active ? 'bg-[#2a1216] border-[#9b1c22]' : 'bg-[#160b0d] border-[#2a1519]'}`}>
                <div className="font-semibold text-white">{c.n}</div>
                <div className="text-[11px] text-[#a68589]">{c.sub}</div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-2 rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 flex flex-col justify-between min-h-[320px]">
            <div className="text-xs font-semibold text-white border-b border-[#2a1519] pb-3">
              Mr. Badr Al Balushi <span className="font-normal text-[#a68589]">Parent of Zainab, Anwar · T12, E7</span>
            </div>
            <div className="flex-1 py-4 space-y-2 overflow-y-auto">
              {chatLog.length === 0 ? (
                <div className="text-center text-xs text-[#a68589] my-auto">Start the conversation below.</div>
              ) : (
                chatLog.map((msg, idx) => (
                  <div key={idx} className="ml-auto max-w-xs px-3 py-2 rounded-xl bg-[#9b1c22] text-white text-xs">
                    {msg}
                  </div>
                ))
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                setChatLog((prev) => [...prev, chatInput.trim()]);
                setChatInput('');
              }}
              className="flex gap-2 pt-3 border-t border-[#2a1519]"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Write a message"
                className="flex-1 px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white text-xs"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#a41d24] text-white text-xs font-semibold">Send</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'fees' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-r from-[#87171c] to-[#5e0f13] p-5 flex items-center gap-3 text-white shadow-md">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium">View, register, update, upload, and manage Fee Management &amp; Invoicing records.</p>
          </div>

          {['administrator', 'accountant'].includes(user.role) && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { title: 'View Fees', sub: 'View existing fee & invoicing records', icon: Eye, bg: 'bg-[#0284c7]', onClick: () => setShowAddFee(false) },
                { title: '+ Add New Fee', sub: 'Register new fee', icon: Plus, bg: 'bg-[#10b981]', onClick: () => setShowAddFee((v) => !v) },
                {
                  title: 'Upload File',
                  sub: 'Bulk upload records or documents',
                  icon: Upload,
                  bg: 'bg-[#0d9488]',
                  onClick: () => document.getElementById('fee-file-upload')?.click(),
                },
                {
                  title: 'Download Records',
                  sub: 'Export to CSV / JSON',
                  icon: Download,
                  bg: 'bg-[#87171c]',
                  onClick: () => {
                    const blob = new Blob([JSON.stringify(data?.fees || [], null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'ips-fee-records.json';
                    a.click();
                    URL.revokeObjectURL(url);
                  },
                },
                {
                  title: 'Delete Records',
                  sub: 'Remove selected records',
                  icon: Trash2,
                  bg: 'bg-[#dc2626]',
                  onClick: () => setFeeMsg('Select a record below or use Accountant portal to manage invoices.'),
                },
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <button key={act.title} onClick={act.onClick} className="rounded-2xl bg-[#1b0e11] border border-[#361c21] hover:border-[#9b1c22] p-4 flex flex-col items-center text-center gap-2.5 transition">
                    <div className={`w-11 h-11 rounded-xl ${act.bg} text-white flex items-center justify-center shadow-md`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold text-white">{act.title}</div>
                    <div className="text-[11px] text-[#a68589]">{act.sub}</div>
                  </button>
                );
              })}
            </div>
          )}

          <input
            id="fee-file-upload"
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFeeMsg(`Uploaded fee document: ${f.name}`);
            }}
          />

          {feeMsg && (
            <div className="px-4 py-2.5 rounded-xl bg-[#102e20] border border-[#2bb673]/40 text-xs text-[#2bb673]">
              {feeMsg}
            </div>
          )}

          {showAddFee && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFee.family.trim()) return;
                data?.fees?.unshift({ id: `inv${Date.now()}`, ...newFee });
                setFeeMsg(`Added fee invoice for ${newFee.family}`);
                setNewFee({ family: '', amount: 'OMR 500.000', due: '30 Dec 2026', status: 'Unpaid' });
                setShowAddFee(false);
              }}
              className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
            >
              <input required placeholder="Family / Student Name" value={newFee.family} onChange={(e) => setNewFee({ ...newFee, family: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <input required placeholder="Amount (e.g. OMR 500.000)" value={newFee.amount} onChange={(e) => setNewFee({ ...newFee, amount: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <input placeholder="Due Date" value={newFee.due} onChange={(e) => setNewFee({ ...newFee, due: e.target.value })} className="px-3 py-2 rounded-lg bg-[#12090b] border border-[#361c21] text-white" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#a41d24] text-white font-semibold">Save Fee</button>
            </form>
          )}

          <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-3">
            {data?.fees?.map((f) => (
              <div key={f.id} className="p-4 rounded-xl bg-[#221115] border border-[#361c21] flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-white">{f.family}</div>
                  <div className="text-xs text-[#a68589]">Due: {f.due}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#e8b954]">{f.amount}</div>
                  <div className={`text-[11px] ${f.status === 'Overdue' ? 'text-[#ff8a8a]' : 'text-[#a68589]'}`}>{f.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'people' && (
        <div className="rounded-2xl bg-[#1b0e11] border border-[#361c21] p-5 space-y-3">
          {data?.people?.map((p) => (
            <div key={p.id} className="p-4 rounded-xl bg-[#221115] border border-[#361c21] flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-white">{p.name}</div>
                <div className="text-xs text-[#a68589]">{p.role} · {p.email}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#102e20] text-[#2bb673] text-xs">{p.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
