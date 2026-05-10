import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { resultService } from '../../services';

const ResultsPage = () => {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await resultService.getMyResults();
        setResults(res.data.data);
      } catch (error) {
        toast.error('Lỗi khi tải lịch sử bài thi');
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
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

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
         <div className="flex flex-col items-center text-slate-500">
           <box-icon name='loader-alt' animation='spin' color='currentColor' size='40px'></box-icon>
           <p className="mt-4 font-semibold text-[14.5px]">Đang tải dữ liệu...</p>
         </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 font-sans">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3 tracking-tight">
          <box-icon name="bar-chart-alt-2" color="#215AFA" size="30px"></box-icon>
          Kết quả của tôi
        </h1>
        <p className="mt-1 text-[14px] text-slate-500">Xem lại lịch sử điểm số các bài thi bạn đã hoàn thành</p>
      </div>
      
      {results.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 border-dashed bg-slate-50 p-12 text-center shadow-sm">
           <box-icon name='folder-open' color='#94a3b8' size='48px'></box-icon>
           <h3 className="mt-4 text-[16px] font-bold text-slate-700">Chưa có kết quả nào</h3>
           <p className="mt-1 text-[13px] text-slate-500">Bạn chưa hoàn thành bài thi nào. Kết quả sẽ hiện ra sau khi bạn nộp bài.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#F7F8FC] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-700 whitespace-nowrap">Ca thi</th>
                  <th className="px-6 py-4 font-bold text-slate-700 whitespace-nowrap">Thời gian nộp</th>
                  {/* <th className="px-6 py-4 text-center font-bold text-slate-700 whitespace-nowrap">Câu đúng</th> */}
                  <th className="px-6 py-4 text-center font-bold text-slate-700 whitespace-nowrap">Điểm số</th>
                  <th className="px-6 py-4 text-center font-bold text-slate-700 whitespace-nowrap">Trạng thái</th>
                  <th className="px-6 py-4 text-center font-bold text-slate-700 whitespace-nowrap">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r) => {
                  const isPending = parseFloat(r.score) === -1 || r.score === null || r.score === undefined;
                  const isPass = !isPending && parseFloat(r.score) >= 5;

                  const mcCorrect = r.correctCount ?? 0;

                  return (
                    <tr key={r.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-semibold text-slate-800">
                         {r.session?.exam?.title || r.session?.sessionName || 'Không xác định'}
                         <div className="text-[12px] font-medium text-slate-500 mt-1 font-normal">
                            Môn: {r.session?.exam?.subject || 'Không phân loại'}
                         </div>
                      </td>
                      <td className="px-6 py-4 text-[13.5px] font-medium text-slate-600">
                         {formatDate(r.submitTime || r.updatedAt)}
                      </td>
                      {/* <td className="px-6 py-4 text-center font-medium text-slate-700">
                         {isPending
                           ? <span className="text-amber-500 font-semibold">{mcCorrect}</span>
                           : <span>{mcCorrect}</span>
                         }
                      </td> */}
                      <td className="px-6 py-4 text-center font-black text-[#215AFA] text-[16px]">
                         {r.score !== undefined && r.score !== null && parseFloat(r.score) !== -1 ? parseFloat(r.score).toFixed(2) : '-.--'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {r.score !== undefined && r.score !== null && parseFloat(r.score) !== -1 ? (
                          <span className={`inline-block rounded-[6px] px-3 py-1 text-[11px] font-bold ${isPass ? 'bg-[#ECFDF5] text-[#10B981]' : 'bg-[#FEF2F2] text-[#EF4444]'}`}>
                            {isPass ? 'ĐẠT' : 'KHÔNG ĐẠT'}
                          </span>
                        ) : (
                          <span className="inline-block rounded-[6px] bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-600 whitespace-nowrap">
                            Chờ chấm điểm
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {r.session?.showResultAfter !== false && r.session?.explanationsVisible !== false ? (
                          <button 
                            onClick={() => navigate(`/student/results/${r.id}`)}
                            className="rounded-lg bg-blue-50 px-3.5 py-2 text-[13.5px] font-bold text-[#215AFA] hover:bg-blue-100 transition whitespace-nowrap"
                          >
                            Xem chi tiết
                          </button>
                        ) : (
                          <span className="text-[12px] text-slate-400 font-medium">Đã ẩn kết quả chi tiết</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsPage;
