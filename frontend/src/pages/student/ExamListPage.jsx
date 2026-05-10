import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { sessionService } from '../../services';

const ExamListPage = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await sessionService.getStudentSessions();
        setSessions(res.data.data);
      } catch (error) {
        toast.error('Lỗi khi tải danh sách ca thi');
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const dtStr = dateString.endsWith('Z') ? dateString.slice(0, -1) : dateString;
      const date = new Date(dtStr);
      return date.toLocaleString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
        hour12: false
      });
    } catch {
      return dateString;
    }
  };

  const getStatusBadge = (session) => {
    if (session.status === 'Cancelled') return <span className="rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-700">Đã hủy</span>;
    
    const now = new Date();
    const startTime = new Date(session.startTime.endsWith('Z') ? session.startTime.slice(0, -1) : session.startTime);
    const endTime = new Date(session.endTime.endsWith('Z') ? session.endTime.slice(0, -1) : session.endTime);
    
    if (now < startTime) {
      return <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-700">Sắp diễn ra</span>;
    } else if (now > endTime) {
      return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">Đã kết thúc</span>;
    } else {
      return <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Đang diễn ra</span>;
    }
  };

  const isOngoing = (session) => {
    if (session.status === 'Cancelled') return false;
    const now = new Date();
    const startTime = new Date(session.startTime.endsWith('Z') ? session.startTime.slice(0, -1) : session.startTime);
    const endTime = new Date(session.endTime.endsWith('Z') ? session.endTime.slice(0, -1) : session.endTime);
    return now >= startTime && now <= endTime;
  };

  const hasEnded = (session) => {
    if (session.status === 'Cancelled') return false;
    const now = new Date();
    const endTime = new Date(session.endTime.endsWith('Z') ? session.endTime.slice(0, -1) : session.endTime);
    return now > endTime;
  };

  const isCompleted = (session) => {
    return session.results && session.results.length > 0 && session.results.some(r => r.status === 'Submitted');
  };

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
    <div className="container mx-auto p-4 md:p-8 font-sans">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3 tracking-tight">
          <box-icon name="layer" color="#215AFA" size="30px"></box-icon>
          Danh sách ca thi
        </h1>
        <p className="mt-1 text-[14px] text-slate-500">Xem và chọn các ca thi được phân công cho lớp của bạn</p>
      </div>
      
      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 border-dashed bg-slate-50 p-12 text-center shadow-sm">
           <box-icon name='folder-open' color='#94a3b8' size='48px'></box-icon>
           <h3 className="mt-4 text-[16px] font-bold text-slate-700">Không có ca thi nào</h3>
           <p className="mt-1 text-[13px] text-slate-500">Lớp học của bạn hiện tại chưa có lịch thi nào được xếp.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sessions.map((session) => (
            <div key={session.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] flex flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  {getStatusBadge(session)}
                  <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-blue-50 text-blue-600 shrink-0">
                    <box-icon name="detail" color="#215AFA" size="20px"></box-icon>
                  </div>
                </div>
                <h3 className="text-[17px] font-bold text-slate-800 leading-tight block mb-2">{session.sessionName || session.exam?.title}</h3>
                <div className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-[12px] font-bold text-slate-600 mb-4 truncate max-w-full">
                  Môn: {session.exam?.subject || 'Không phân loại'}
                </div>
                
                <div className="space-y-2 mt-1">
                   <p className="flex items-center gap-2.5 text-[13.5px] font-medium text-slate-600">
                     <box-icon name="time" color="#94a3b8" size="18px"></box-icon> 
                     Thời gian làm bài: <strong className="text-slate-800">{session.exam?.duration || 0} phút</strong>
                   </p>
                   <p className="flex items-center gap-2.5 text-[13.5px] font-medium text-slate-600">
                     <box-icon name="calendar-check" color="#94a3b8" size="18px"></box-icon> 
                     Bắt đầu: <span className="text-slate-800 font-semibold">{formatDate(session.startTime)}</span>
                   </p>
                   <p className="flex items-center gap-2.5 text-[13.5px] font-medium text-slate-600">
                     <box-icon name="calendar-x" color="#94a3b8" size="18px"></box-icon> 
                     Kết thúc: <span className="text-slate-800">{formatDate(session.endTime)}</span>
                   </p>
                </div>
              </div>
              
              {isCompleted(session) ? (
                <button 
                  onClick={() => navigate(`/student/results`)}
                  className="mt-6 w-full flex justify-center items-center gap-2 rounded-xl bg-emerald-500 p-3 text-[14px] font-bold text-white shadow-md transition-all hover:bg-emerald-600"
                >
                  <box-icon name='bar-chart-alt-2' color='currentColor' size='18px'></box-icon>
                  Xem kết quả
                </button>
              ) : hasEnded(session) ? (
                <button 
                  disabled
                  className="mt-6 w-full flex justify-center items-center gap-2 rounded-xl bg-slate-300 p-3 text-[14px] font-bold text-slate-500 cursor-not-allowed"
                >
                  Vào làm bài
                  <box-icon name='right-arrow-alt' color='currentColor' size='18px'></box-icon>
                </button>
              ) : (
                <button 
                  disabled={!isOngoing(session)}
                  onClick={() => navigate(`/student/exams/${session.id}/take`)}
                  className="mt-6 w-full flex justify-center items-center gap-2 rounded-xl bg-[#215AFA] p-3 text-[14px] font-bold text-white shadow-md transition-all hover:bg-blue-700 disabled:opacity-50 disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
                >
                  {isOngoing(session) && session.results && session.results.length > 0 ? 'Tiếp tục làm bài' : 'Vào làm bài'}
                  <box-icon name='right-arrow-alt' color='currentColor' size='18px'></box-icon>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExamListPage;
