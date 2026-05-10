const AdminDashboard = () => (
  <div className="space-y-6 p-4 md:p-8">
    <div>
      <h1 className="text-3xl font-bold text-slate-900">⚡ Admin Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">Quản lý toàn bộ hệ thống thi trực tuyến</p>
    </div>

    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {[
        { icon: '👥', label: 'Tổng người dùng', value: 1250 },
        { icon: '📝', label: 'Tổng đề thi', value: 85 },
        { icon: '🏫', label: 'Môn học', value: 12 },
        { icon: '📊', label: 'Lượt thi hôm nay', value: 47 },
      ].map((s, i) => (
        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 cursor-pointer text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="text-4xl mb-2">{s.icon}</div>
          <h2 className="text-3xl font-extrabold text-slate-900">{s.value}</h2>
          <p className="mt-1 text-sm text-slate-500">{s.label}</p>
        </div>
      ))}
    </div>
  </div>
);
export default AdminDashboard;
