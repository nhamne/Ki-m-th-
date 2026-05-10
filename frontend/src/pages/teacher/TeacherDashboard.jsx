import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { dashboardService } from '../../services';

const TeacherDashboard = () => {
  const { user } = useSelector((s) => s.auth);
  // eslint-disable-next-line
  const [stats, setStats] = useState({
    totalQuestions: 0,
    totalExams: 0,
    ongoingSessions: 0,
    pendingSessions: 0,
  });
  // eslint-disable-next-line
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await dashboardService.getTeacherStats();
        setStats(res.data.data);
      } catch (err) {
        toast.error('Lỗi khi tải dữ liệu thống kê');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const today = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="mx-auto w-full p-6 text-slate-800 font-sans">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Tổng quan</h1>
          <p className="mt-1 text-[14px] text-slate-500">Thống kê và tình hình chung của hệ thống</p>
        </div>
      </div>
      {/* 1. Welcome Gradient Banner */}
      <section className="mb-6 overflow-hidden rounded-[1.25rem] bg-gradient-to-r from-[#215AFA] via-[#913DF9] to-[#E31695] px-10 py-10 shadow-lg shadow-purple-500/20">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="z-10 text-white">
            <h2 className="text-[28px] font-bold tracking-wide">
              Chào mừng, {user?.fullName || 'Giáo viên Demo'}! 👋
            </h2>
            <p className="mt-2 text-[15px] font-medium text-white/90">
              Hệ thống thi online - Dành cho giáo viên
            </p>
            <p className="mt-1.5 text-[13px] font-medium text-white/70">
              Hôm nay là {today}
            </p>
          </div>
          <div className="z-10 mr-4 flex h-[85px] w-[85px] items-center justify-center rounded-full border-[3px] border-white/20 bg-white/20 shadow-sm backdrop-blur-md">
            <box-icon name="book-open" color="#ffffff" size="44px"></box-icon>
          </div>
        </div>
      </section>

      {/* 2. Stats Row (No borders, pure soft color rectangles) */}
      <section className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
        {[
          { title: 'Tổng số câu hỏi', value: stats.totalQuestions, bgCard: 'bg-[#F2FAFD]', icon: 'file', iconColor: '#38A5E8', iconBg: 'bg-[#D8EFFF]' },
          { title: 'Đề thi đã tạo', value: stats.totalExams, bgCard: 'bg-[#EAFDF3]', icon: 'check-circle', iconColor: '#22C55E', iconBg: 'bg-[#D1FAE5]' },
          { title: 'Ca thi đang diễn ra', value: stats.ongoingSessions, bgCard: 'bg-[#FFF9EA]', icon: 'time-five', iconColor: '#F59E0B', iconBg: 'bg-[#FEF3C7]' },
          { title: 'Ca thi sắp diễn ra', value: stats.pendingSessions, bgCard: 'bg-[#F8F5FF]', icon: 'calendar-event', iconColor: '#A855F7', iconBg: 'bg-[#F3E8FF]' },
        ].map((item) => (
          <div key={item.title} className={`${item.bgCard} flex flex-col justify-center rounded-[12px] p-6 cursor-pointer transition-shadow duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]`}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[14.5px] font-semibold text-slate-700">{item.title}</p>
              <div className={`flex h-[44px] w-[44px] items-center justify-center rounded-[12px] ${item.iconBg}`}>
                <box-icon name={item.icon} color={item.iconColor} size="22px"></box-icon>
              </div>
            </div>
            <h3 className="text-[32px] font-black text-slate-800 tracking-tight">{loading ? '-' : item.value}</h3>
          </div>
        ))}
      </section>

      {/* 3. Action Cards Row */}
      <section className="mb-6 grid gap-4 md:grid-cols-3">
        {[
          {
            title: 'Ngân hàng câu hỏi', desc: 'Tạo và quản lý câu hỏi thi trắc nghiệm và tự luận', href: '/teacher/questions',
            icon: 'server', borderColor: 'border-[#9AC0F5]', textColor: 'text-[#215AFA]', linkText: 'Quản lý câu hỏi →'
          },
          {
            title: 'Quản lý đề thi', desc: 'Xây dựng đề thi từ ngân hàng câu hỏi', href: '/teacher/exams/create',
            icon: 'check-shield', borderColor: 'border-[#94E2B1]', textColor: 'text-[#059669]', linkText: 'Tạo đề thi →'
          },
          {
            title: 'Ca thi', desc: 'Tạo và quản lý ca thi cho học sinh', href: '/teacher/exams',
            icon: 'calendar', borderColor: 'border-[#D8A8FF]', textColor: 'text-[#A22FF9]', linkText: 'Quản lý ca thi →'
          },
        ].map((item) => (
          <div key={item.title} className={`rounded-[8px] border-2 bg-white px-6 py-7 cursor-pointer shadow-sm transition hover:-translate-y-1 ${item.borderColor}`}>
            <div className={`flex items-center gap-2.5 text-[17px] font-bold tracking-tight ${item.textColor}`}>
              <box-icon name={item.icon} color="currentColor" size="22px"></box-icon>
              {item.title}
            </div>
            <p className="mt-2.5 text-[13.5px] text-slate-500 leading-relaxed block overflow-hidden min-h-[40px]">{item.desc}</p>
            <Link to={item.href} className={`mt-4 inline-block text-[13.5px] font-bold ${item.textColor} hover:opacity-80 transition-opacity`}>
              {item.linkText}
            </Link>
          </div>
        ))}
      </section>

      {/* 4. "Tính năng nổi bật" Section */}
      <section className="mb-6 overflow-hidden rounded-[1.25rem] border border-[#E9ECFB] bg-[#FDFDFF] shadow-sm">
        <div className="border-b border-[#F0F2FD] bg-[#F7F8FC] px-7 py-4">
          <h3 className="flex items-center gap-2 text-[16px] font-bold text-[#38385A]">
            <box-icon name="trending-up" color="#38385A" size="20px"></box-icon>
            Tính năng nổi bật
          </h3>
        </div>
        <div className="grid gap-x-6 gap-y-7 p-7 md:grid-cols-2">
          {[
            { title: 'Ngân hàng câu hỏi đa dạng', desc: 'Tạo câu hỏi trắc nghiệm và tự luận, phân loại theo môn học và độ khó', icon: 'file', iconBg: 'bg-[#EEF2FF]', color: '#4F46E5' },
            { title: 'Xây dựng đề thi linh hoạt', desc: 'Tổ hợp câu hỏi từ ngân hàng để tạo đề thi phù hợp', icon: 'check-circle', iconBg: 'bg-[#ECFDF5]', color: '#10B981' },
            { title: 'Quản lý ca thi chặt chẽ', desc: 'Tạo ca thi với thời gian, sinh viên, theo dõi tiến độ làm bài', icon: 'calendar-alt', iconBg: 'bg-[#FAF5FF]', color: '#9333EA' },
            { title: 'Chia sẻ dễ dàng', desc: 'Tạo link thi và mã QR để học sinh truy cập nhanh chóng', icon: 'group', iconBg: 'bg-[#FFF5ED]', color: '#F97316' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4">
              <div className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[0.65rem] ${item.iconBg}`}>
                <box-icon name={item.icon} color={item.color} size="20px"></box-icon>
              </div>
              <div>
                <h4 className="text-[14.5px] font-bold text-slate-800">{item.title}</h4>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. "Mẹo sử dụng hiệu quả" Section */}
      <section className="rounded-2xl border border-[#FCE6B1] bg-[#FFFBF0] px-7 py-6 shadow-sm">
        <div className="flex gap-4">
          <div className="mt-1 flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-full bg-[#FEF3C7]">
            <box-icon name="bulb" type="solid" color="#F59E0B" size="20px"></box-icon>
          </div>
          <div>
            <h4 className="text-[16px] font-bold text-[#A16100]">Mẹo sử dụng hiệu quả</h4>
            <ul className="mt-3 space-y-2 text-[13.5px] font-medium text-[#A16100]/80">
              <li>• Tạo ngân hàng câu hỏi phong phú trước khi xây dựng đề thi</li>
              <li>• Sử dụng mã QR để học sinh truy cập ca thi nhanh chóng</li>
              <li>• Thiết lập thời gian thi hợp lý để đảm bảo chất lượng bài làm</li>
              <li>• Theo dõi tiến độ làm bài của học sinh trong thời gian thực</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TeacherDashboard;
