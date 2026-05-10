import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sessionService } from '../../services';
import toast from 'react-hot-toast';

const MonitorSessionPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
     session: {},
     students: []
  });

  const fetchData = async () => {
    try {
      const res = await sessionService.getMonitorData(id);
      setData(res.data.data);
    } catch (error) {
      toast.error('Lỗi khi tải dữ liệu. ' + (error.response?.data?.message || ''));
      if (error.response?.status === 404 || error.response?.status === 403) {
         navigate('/teacher/exams');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // real-time refresh every 5 seconds for anti-cheat tracking
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading && !data.session.sessionName) {
    return (
      <div className="flex justify-center items-center py-20">
         <div className="flex flex-col items-center text-slate-500">
           <box-icon name='loader-alt' animation='spin' color='currentColor' size='40px'></box-icon>
           <p className="mt-4 font-semibold text-[14.5px]">Đang tải dữ liệu...</p>
         </div>
      </div>
    );
  }

  const { session, students } = data;

  const getStatusBadge = (status) => {
     if (status === 'Đã nộp bài') {
        return <span className="rounded-lg bg-emerald-100 px-3 py-1 font-bold text-emerald-700 text-[12px]">Đã nộp bài</span>;
     }
     if (status === 'Đang làm bài') {
        return <span className="rounded-lg bg-blue-100 px-3 py-1 font-bold text-blue-700 text-[12px]">Đang làm bài</span>;
     }
     return <span className="rounded-lg bg-slate-100 px-3 py-1 font-bold text-slate-500 text-[12px]">Chưa tham gia</span>;
  };

  return (
    <div className="mx-auto w-full p-6 font-sans">
      <div className="mb-6 flex max-md:flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/teacher/exams')} className="flex shrink-0 h-10 w-10 items-center justify-center rounded-[50%] bg-white border border-slate-200 hover:bg-slate-50 transition-colors">
            <box-icon name='arrow-back' size='20px' color='#64748B'></box-icon>
          </button>
          <div>
            <h1 className="text-[20px] md:text-[24px] font-bold tracking-tight text-[#1e293b] flex items-center gap-2">
               Theo dõi ca thi
            </h1>
            <p className="mt-1 text-[13px] md:text-sm text-slate-500 font-medium">
              {session.sessionName} • {session.className} • {session.duration} phút
            </p>
          </div>
        </div>
        
        <div className="flex items-center rounded-lg bg-blue-600 px-4 py-2 font-bold text-white text-[14px]">
           <box-icon name='user' color='white' size='18px' className='mr-2'></box-icon>
           {students.filter(s => s.status !== 'Chưa tham gia').length}/{students.length}
        </div>
      </div>

      <div className="rounded-[1.25rem] border border-[#EBECEF] bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50 p-4">
           <h2 className="text-[16px] font-bold text-blue-700">Danh sách học sinh</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[13px] font-semibold text-slate-500">
                <th className="p-4 font-bold w-[70px] text-center">STT</th>
                <th className="p-4 font-bold min-w-[180px]">Họ tên</th>
                <th className="p-4 font-bold min-w-[120px]">Trạng thái</th>
                <th className="p-4 font-bold min-w-[200px]">Tiến độ</th>
                <th className="p-4 font-bold text-center">Số lần vi phạm</th>
                <th className="p-4 font-bold text-center">Điểm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {students.length === 0 ? (
                 <tr>
                    <td colSpan="6" className="p-6 text-center text-slate-500">
                       Lớp học này chưa có học sinh nào.
                    </td>
                 </tr>
               ) : (
                 students.map((st, index) => (
                   <tr key={st.id} className="hover:bg-slate-50 transition-colors">
                     <td className="p-4 text-center font-medium text-slate-600">{index + 1}</td>
                     <td className="p-4 font-bold text-slate-800">{st.fullName}</td>
                     <td className="p-4">{getStatusBadge(st.status)}</td>
                     <td className="p-4">
                        <div className="flex items-center gap-3 w-content">
                           <div className="h-2 w-32 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full transition-all duration-500 ${st.progress === 100 ? 'bg-emerald-500' : 'bg-[#215AFA]'}`} style={{width: `${st.progress}%`}}></div>
                           </div>
                           <span className="text-[13px] font-bold text-slate-600">{st.progress}%</span>
                        </div>
                     </td>
                     <td className="p-4 text-center">
                        <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-[12px] font-bold ${st.violationCount > 0 ? 'bg-red-50 text-red-600 border border-red-100' : 'text-slate-400'}`}>
                           {st.violationCount}
                        </span>
                     </td>
                     <td className="p-4 text-center">
                        {st.score !== null ? (
                           <span className="font-bold text-blue-700 text-[15px]">{st.score}</span>
                        ) : (
                           <span className="text-slate-300">-</span>
                        )}
                     </td>
                   </tr>
                 ))
               )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MonitorSessionPage;
