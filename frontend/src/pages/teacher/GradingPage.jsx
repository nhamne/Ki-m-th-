import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { submissionService } from '../../services';

const GradingPage = () => {
  const { user } = useSelector((s) => s.auth);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Grading Modal
  const [selectedSub, setSelectedSub] = useState(null);
  const [newScore, setNewScore] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [grading, setGrading] = useState(false);
  const [submissionDetail, setSubmissionDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [maxEssayPoints, setMaxEssayPoints] = useState(10);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const res = await submissionService.getAll();
      setSubmissions(res.data.data || []);
    } catch (error) {
      toast.error('Lỗi tải danh sách bài chấm');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
    
    const socketUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api/v1', '') : 'http://localhost:5000';
    const socket = io(socketUrl);

    socket.on('connect', () => {
      if (user && user.id) {
         socket.emit('join_teacher_room', user.id);
      }
    });

    socket.on('new_submission', (data) => {
       toast.success(data.message || 'Học sinh vừa nộp bài!', {
         duration: 6000,
         icon: '🔔',
       });
       fetchSubmissions();
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const handleOpenGradeModal = async (sub) => {
     setSelectedSub(sub);
     setNewScore('');
     setIsModalOpen(true);
     setMaxEssayPoints(10);
     
     try {
       setLoadingDetail(true);
       setSubmissionDetail(null);
       const res = await submissionService.getById(sub.id);
       const detail = res.data.data;
       setSubmissionDetail(detail);

       const totalQ = detail.questions?.length || 1;
       const essayQ = detail.questions?.filter(q => q.type === 'Essay').length || 0;
       const essayMax = (essayQ / totalQ) * 10;
       setMaxEssayPoints(essayMax);

       if (sub.score !== null && parseFloat(sub.score) !== -1) {
          const mcPoints = (detail.correctCount || 0) * (10 / totalQ);
          let eScore = parseFloat(sub.score) - mcPoints;
          if (eScore < 0) eScore = 0;
          setNewScore(eScore.toFixed(2));
       } else {
          setNewScore('');
       }
     } catch (error) {
       toast.error('Lỗi tải chi tiết bài làm');
     } finally {
       setLoadingDetail(false);
     }
  };

  const handleGrade = async () => {
    if (!selectedSub) return;
    const scoreVal = parseFloat(newScore);
    if (isNaN(scoreVal) || scoreVal < 0 || scoreVal > maxEssayPoints + 0.01) {
       toast.error(`Điểm tự luận phải từ 0 đến ${maxEssayPoints.toFixed(2)}`);
       return;
    }

    setGrading(true);
    try {
      await submissionService.grade(selectedSub.id, { score: scoreVal });
      toast.success('Chấm điểm thành công!');
      setIsModalOpen(false);
      fetchSubmissions();
      setSelectedSub(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi chấm điểm');
    } finally {
      setGrading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString('vi-VN', {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  };

  return (
    <div className="mx-auto w-full p-6 font-sans">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500">
            Chấm bài
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">Theo dõi bài nộp realtime và chấm điểm.</p>
        </div>
        <button
          onClick={fetchSubmissions}
          className="flex items-center gap-2 rounded-lg bg-pink-50 px-4 py-2 text-[14px] font-bold text-pink-600 transition hover:bg-pink-100"
        >
          <box-icon name="refresh" color="currentColor" size="18px"></box-icon> Làm mới
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px] text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-700">
              <tr>
                <th className="px-5 py-4 font-bold">Học sinh</th>
                <th className="px-5 py-4 font-bold">Ca thi / Đề thi</th>
                <th className="px-5 py-4 font-bold">Thời gian nộp</th>
                <th className="px-5 py-4 font-bold">Trạng thái</th>
                <th className="px-5 py-4 font-bold">Điểm số</th>
                <th className="px-5 py-4 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-slate-500">
                    <box-icon name="loader-alt" animation="spin" color="#94a3b8" size="24px"></box-icon>
                    <p className="mt-2 text-[13px]">Đang tải danh sách bài nộp...</p>
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">
                    <div className="flex justify-center mb-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400">
                        <box-icon name="folder-open" color="currentColor" size="24px"></box-icon>
                      </div>
                    </div>
                    Không có bài nộp nào
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-[13px] font-bold text-indigo-600">
                          {sub.student?.fullName ? sub.student.fullName.charAt(0).toUpperCase() : '?'}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800">{sub.student?.fullName}</div>
                          <div className="text-[12px] text-slate-500">{sub.student?.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-700">{sub.session?.sessionName}</div>
                      <div className="text-[12px] text-slate-500 line-clamp-1">{sub.session?.exam?.title}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[13.5px] font-medium">{formatDate(sub.submitTime)}</span>
                    </td>
                    <td className="px-5 py-4">
                      {sub.status === 'Submitted' ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[12px] font-bold text-emerald-600">
                          Đã nộp bài
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-1 text-[12px] font-bold text-amber-600">
                          Đang làm
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {sub.score !== undefined && sub.score !== null && parseFloat(sub.score) !== -1 ? (
                        <span className="font-bold text-lg text-slate-800">{parseFloat(sub.score).toFixed(2)} / 10</span>
                      ) : (
                        <span className="font-bold text-slate-500 text-[13.5px] italic">Chờ chấm</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {sub.status === 'Submitted' && (
                        sub.hasEssay ? (
                          <button
                            onClick={() => handleOpenGradeModal(sub)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-pink-200 bg-pink-50 px-3 py-1.5 text-[13px] font-bold text-pink-600 hover:bg-pink-100 transition"
                          >
                            <box-icon name="edit-alt" color="currentColor" size="16px"></box-icon>
                            Chấm điểm
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[13px] font-bold text-emerald-600">
                            <box-icon name="check-shield" color="currentColor" size="16px"></box-icon>
                            Chấm tự động
                          </span>
                        )
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grade Modal */}
      {isModalOpen && selectedSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md scale-100 transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all">
            <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">Chấm điểm bài làm</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition">
                <box-icon name="x" size="24px"></box-icon>
              </button>
            </div>
            
            <div className="p-6 space-y-4 text-sm">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="mb-2"><span className="text-slate-500 font-semibold inline-block w-24">Học sinh:</span> <span className="font-bold text-slate-800">{selectedSub.student?.fullName}</span></p>
                <p className="mb-2"><span className="text-slate-500 font-semibold inline-block w-24">Ca thi:</span> <span className="font-bold text-slate-800">{selectedSub.session?.sessionName}</span></p>
                <p><span className="text-slate-500 font-semibold inline-block w-24">Nộp lúc:</span> <span className="font-bold text-slate-800">{formatDate(selectedSub.submitTime)}</span></p>
              </div>

              {loadingDetail ? (
                <div className="py-8 text-center text-slate-500">
                   <box-icon name="loader-alt" animation="spin" color="#94a3b8" size="24px"></box-icon>
                   <p className="mt-2 text-[13px] font-medium">Đang tải chi tiết bài làm...</p>
                </div>
              ) : submissionDetail && submissionDetail.questions && submissionDetail.questions.length > 0 ? (
                <div className="max-h-80 overflow-y-auto pr-2 space-y-4 rounded-xl border border-slate-200 p-4 bg-slate-50/50" style={{ scrollbarWidth: 'thin' }}>
                   {submissionDetail.questions.map((q, idx) => {
                      const studentAns = submissionDetail.studentAnswers.find(a => a.questionId === q.id);
                      return (
                         <div key={q.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                            <div className="mb-2 font-bold text-[13px] text-pink-600 flex justify-between">
                               <span>Câu hỏi {idx + 1} ({q.type === 'Essay' ? 'Tự luận' : 'Trắc nghiệm'})</span>
                            </div>
                            <div className="text-[14px] text-slate-800 font-medium mb-3" dangerouslySetInnerHTML={{ __html: q.content }}></div>
                            
                            {q.type === 'Essay' ? (
                               <div className="bg-amber-50 rounded-lg p-3 border border-amber-100 relative mt-2">
                                  <span className="absolute -top-2.5 left-3 bg-amber-100 text-amber-700 px-2 py-0.5 text-[10px] uppercase font-bold rounded">Bài làm của học sinh</span>
                                  <div className="text-[14px] text-slate-700 mt-2 whitespace-pre-wrap">{studentAns?.textAnswer || <span className="text-slate-400 italic">Học sinh để trống</span>}</div>
                               </div>
                            ) : (
                               <div className="space-y-2">
                                  {q.answers.map(ans => {
                                      const isSelected = studentAns?.selectedAnswerId === ans.id;
                                      return (
                                        <div key={ans.id} className={`flex items-start gap-2 p-2 rounded-lg text-sm border ${isSelected ? 'border-pink-200 bg-pink-50 text-pink-700 font-medium' : 'border-slate-100 bg-slate-50 text-slate-600'} ${ans.isCorrect && !isSelected ? 'border-emerald-200 bg-emerald-50 text-emerald-700 font-medium' : ''}`}>
                                           <div className={`mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center border ${isSelected ? 'border-pink-500 bg-pink-500 text-white' : 'border-slate-300'} ${ans.isCorrect && !isSelected ? 'border-emerald-500 bg-emerald-500 text-white' : ''}`}>
                                              {isSelected || ans.isCorrect ? <span className="text-[10px] leading-none w-full text-center">✓</span> : ''}
                                           </div>
                                           <div dangerouslySetInnerHTML={{ __html: ans.content }} />
                                        </div>
                                      );
                                  })}
                               </div>
                            )}
                         </div>
                      );
                   })}
                </div>
              ) : null}

              <div>
                <label className="mb-2 block font-semibold text-slate-700">Điểm phần tự luận (Tối đa {maxEssayPoints.toFixed(2)})</label>
                <input
                  type="number"
                  min="0"
                  max={maxEssayPoints}
                  step="0.1"
                  value={newScore}
                  onChange={(e) => setNewScore(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-2.5 outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 text-base font-semibold"
                  placeholder="Nhập điểm tự luận..."
                />
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3 border-t border-slate-100">
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg px-4 py-2 text-[14px] font-bold text-slate-600 hover:bg-slate-200 transition"
                disabled={grading}
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleGrade}
                disabled={grading}
                className="flex items-center justify-center gap-2 rounded-lg bg-pink-600 px-6 py-2 text-[14px] font-bold text-white hover:bg-pink-700 disabled:opacity-50 transition"
              >
                {grading ? <box-icon name="loader-alt" animation="spin" color="#ffffff" size="18px"></box-icon> : 'Lưu điểm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GradingPage;
