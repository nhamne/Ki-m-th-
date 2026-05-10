import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { dashboardService } from '../../services';
import toast from 'react-hot-toast';

const StatCard = ({ icon, label, value, color, trend }) => (
  <div className={`rounded-2xl border border-slate-200 bg-white p-4 shadow transition hover:-translate-y-1 hover:shadow-lg ${color === 'purple' ? 'border-purple-200 bg-purple-50' : ''} ${color === 'green' ? 'border-emerald-200 bg-emerald-50' : ''} ${color === 'yellow' ? 'border-amber-200 bg-amber-50' : ''} ${color === 'blue' ? 'border-blue-200 bg-blue-50' : ''}`}>
    <div className="text-2xl">{icon}</div>
    <p className="mt-2 text-sm text-slate-500">{label}</p>
    <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
    {trend && <p className="text-sm text-slate-500">{trend}</p>}
  </div>
);

const StudentDashboard = () => {
  const { user } = useSelector((s) => s.auth);
  const [stats, setStats] = useState({
    availableExamsCount: 0,
    completedExamsCount: 0,
    ongoingExamsCount: 0,
    averageScore: 0,
    upcomingList: [],
    recentResultsList: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await dashboardService.getStudentStats();
        setStats(res.data.data);
      } catch (err) {
        toast.error('Lỗi tải dữ liệu tổng quan');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
         <div className="flex flex-col items-center text-slate-500">
           <box-icon name='loader-alt' animation='spin' color='currentColor' size='40px'></box-icon>
           <p className="mt-4 font-semibold text-[14.5px]">Đang tải từ máy chủ...</p>
         </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 md:p-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#155AFA] to-[#8B5CF6] p-6 sm:p-8 shadow-lg text-white">
        <div className="relative z-10">
          <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight drop-shadow-sm">Xin chào, {user?.fullName}! 👋</h1>
          <div className="mt-3 sm:mt-4 flex flex-col items-start sm:flex-row gap-3 sm:gap-4 text-left">
             {user?.class && <span className="inline-flex items-center rounded-full bg-white/20 px-4 py-1.5 text-[14px] font-bold backdrop-blur-md shadow-sm border border-white/10">Lớp: {user.class.className}</span>}
             <p className="text-[14.5px] font-medium text-white/90">Theo dõi và tham gia các kỳ thi của bạn</p>
          </div>
        </div>
        
        {/* Decorative Background Elements */}
        <div className="absolute -top-20 -right-10 h-[200px] w-[200px] rounded-full bg-white/20 blur-3xl mix-blend-overlay"></div>
        <div className="absolute -bottom-10 right-32 h-[150px] w-[150px] rounded-full bg-white/10 blur-2xl mix-blend-overlay"></div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="📚" label="Bài thi khả dụng" value={stats.availableExamsCount} color="purple" />
        <StatCard icon="✅" label="Đã hoàn thành" value={stats.completedExamsCount} color="green" />
        <StatCard icon="⏱️" label="Đang diễn ra" value={stats.ongoingExamsCount} color="yellow" />
        <StatCard icon="🏆" label="Điểm trung bình" value={stats.averageScore} color="blue" />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
          <h3 className="text-xl font-semibold text-slate-900">📋 Đề thi sắp diễn ra</h3>
          {stats.upcomingList.length === 0 ? (
             <div className="mt-4 p-5 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-500 font-medium text-[13px]">
               Không có đề thi nào sắp diễn ra
             </div>
          ) : (
             <div className="mt-4 space-y-3">
               {stats.upcomingList.map((e, i) => (
                 <div key={i} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                   <div>
                     <p className="font-medium text-slate-800">{e.title}</p>
                     <p className="text-sm text-slate-500">📅 {e.date} • ⏱ {e.duration} phút</p>
                   </div>
                   <span className="rounded-lg bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">Sắp diễn ra</span>
                 </div>
               ))}
             </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
          <h3 className="text-xl font-semibold text-slate-900">📊 Kết quả gần đây</h3>
          {stats.recentResultsList.length === 0 ? (
             <div className="mt-4 p-5 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-500 font-medium text-[13px]">
               Bạn chưa có kết quả làm bài nào
             </div>
          ) : (
            <div className="mt-4 space-y-3">
              {stats.recentResultsList.map((r, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div>
                    <p className="font-medium text-slate-800">{r.title}</p>
                    <p className="text-sm text-slate-500">Điểm số: <strong>{r.score !== null && parseFloat(r.score) !== -1 ? `${parseFloat(r.score).toFixed(2)}/10` : 'Đang xử lý'}</strong></p>
                  </div>
                  {r.score !== null && parseFloat(r.score) !== -1 ? (
                    <span className={`rounded-lg px-3 py-1 text-[11px] font-bold whitespace-nowrap ${r.status ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {r.status ? '✅ Đậu' : '❌ Rớt'}
                    </span>
                  ) : (
                    <span className="rounded-lg px-3 py-1 text-[11px] font-bold whitespace-nowrap bg-amber-100 text-amber-700">
                      ⏳ Chờ chấm
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
