import React, { useState, useEffect } from 'react';
import { examService } from '../../services';

/**
 * PreviewSessionModal – hiển thị thông tin ca thi (tên, thời gian, lớp, cấu hình)
 * kèm danh sách câu hỏi của đề thi đã chọn.
 *
 * Props:
 *  isOpen          – boolean
 *  onClose         – fn
 *  sessionData     – { session_name, exam_id, class_id, start_time, end_time,
 *                      password, shuffle_questions, shuffle_answers,
 *                      anti_cheat, show_result_after, answers_visible,
 *                      explanations_visible, notes }
 *  exams           – array of exam objects (đã tải sẵn trong form)
 *  classes         – array of class objects (đã tải sẵn trong form)
 *  actions         – JSX nút footer (Hoàn tất tạo…)
 */
const PreviewSessionModal = ({ isOpen, onClose, sessionData, exams, classes, actions }) => {
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !sessionData?.exam_id) return;

    const fetchExam = async () => {
      setLoading(true);
      setExam(null);
      try {
        const res = await examService.getById(sessionData.exam_id);
        let examData = res.data.data;

        // Apply shuffle nếu được bật
        if (examData.questions?.length > 0) {
          let qs = [...examData.questions];
          if (sessionData.shuffle_questions) {
            for (let i = qs.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [qs[i], qs[j]] = [qs[j], qs[i]];
            }
          }
          if (sessionData.shuffle_answers) {
            qs = qs.map(q => {
              if (q.type === 'MultipleChoice' && q.answers) {
                const ans = [...q.answers];
                for (let i = ans.length - 1; i > 0; i--) {
                  const j = Math.floor(Math.random() * (i + 1));
                  [ans[i], ans[j]] = [ans[j], ans[i]];
                }
                return { ...q, answers: ans };
              }
              return q;
            });
          }
          examData = { ...examData, questions: qs };
        }

        setExam(examData);
      } catch (e) {
        console.error('PreviewSessionModal fetch error:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchExam();
  }, [isOpen, sessionData?.exam_id, sessionData?.shuffle_questions, sessionData?.shuffle_answers]);

  if (!isOpen) return null;

  // Helper format datetime
  const formatDT = (dt) => {
    if (!dt) return '—';
    const d = new Date(dt);
    if (isNaN(d)) return dt;
    return d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
  };

  const selectedClass = classes?.find(c => c.id?.toString() === sessionData?.class_id?.toString());

  const configs = [
    { label: 'Xáo trộn câu hỏi', value: sessionData?.shuffle_questions },
    { label: 'Xáo trộn đáp án', value: sessionData?.shuffle_answers },
    { label: 'Chống gian lận', value: sessionData?.anti_cheat },
    { label: 'Công bố điểm sau khi làm', value: sessionData?.show_result_after },
    { label: 'Cho xem đáp án đúng', value: sessionData?.answers_visible },
    { label: 'Cho xem lời giải', value: sessionData?.explanations_visible },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-xl animate-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 shrink-0">
          <div className="flex items-center gap-2">
            <box-icon name="layer-plus" color="#215AFA" size="22px"></box-icon>
            <h2 className="text-[20px] font-bold text-slate-800">Xem trước ca thi</h2>
          </div>
          <button type="button" onClick={onClose} className="w-[30px] h-[30px] flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition">
            <box-icon name="x" color="currentColor" size="22px"></box-icon>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-5">

          {/* ── PHẦN 1: Thông tin ca thi ── */}
          <div className="bg-white rounded-xl border border-[#E9ECFB] shadow-sm p-5 space-y-4">
            <h3 className="font-bold text-slate-700 text-[15px] border-b border-slate-100 pb-2 flex items-center gap-2">
              <box-icon name="info-circle" color="#215AFA" size="18px"></box-icon>
              Thông tin ca thi
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tên ca thi */}
              <div className="col-span-2">
                <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wide">Tên ca thi</span>
                <p className="mt-0.5 text-[16px] font-bold text-slate-800">{sessionData?.session_name || '—'}</p>
              </div>

              {/* Đề thi */}
              <div>
                <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wide">Đề thi</span>
                <p className="mt-0.5 font-semibold text-slate-700">
                  {loading ? 'Đang tải...' : (exam?.title || '—')}
                </p>
                {exam && (
                  <span className="text-[12px] text-slate-500">Thời gian: {exam.duration} phút · {exam.questions?.length || 0} câu</span>
                )}
              </div>

              {/* Lớp học */}
              <div>
                <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wide">Lớp học tham gia</span>
                <p className="mt-0.5 font-semibold text-slate-700">{selectedClass?.className || '—'}</p>
              </div>

              {/* Giờ bắt đầu */}
              <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50/60 border border-blue-100">
                <box-icon name="time" color="#215AFA" size="20px"></box-icon>
                <div>
                  <span className="text-[12px] font-bold text-slate-500">Giờ bắt đầu</span>
                  <p className="font-bold text-[#215AFA]">{formatDT(sessionData?.start_time)}</p>
                </div>
              </div>

              {/* Giờ kết thúc */}
              <div className="flex items-start gap-3 p-3 rounded-lg bg-red-50/60 border border-red-100">
                <box-icon name="time-five" color="#ef4444" size="20px"></box-icon>
                <div>
                  <span className="text-[12px] font-bold text-slate-500">Giờ kết thúc</span>
                  <p className="font-bold text-red-500">{formatDT(sessionData?.end_time)}</p>
                </div>
              </div>

              {/* Mật khẩu */}
              {sessionData?.password && (
                <div className="col-span-2 flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-100">
                  <box-icon name="lock" color="#d97706" size="18px"></box-icon>
                  <span className="text-[13px] font-semibold text-amber-700">Mật khẩu phòng thi: <strong>{sessionData.password}</strong></span>
                </div>
              )}

              {/* Ghi chú */}
              {sessionData?.notes && (
                <div className="col-span-2">
                  <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wide">Ghi chú cho sinh viên</span>
                  <p className="mt-0.5 text-[14px] text-slate-600 whitespace-pre-wrap">{sessionData.notes}</p>
                </div>
              )}
            </div>

            {/* Cấu hình */}
            <div>
              <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wide block mb-2">Cấu hình làm bài</span>
              <div className="flex flex-wrap gap-2">
                {configs.map(cfg => (
                  <span
                    key={cfg.label}
                    className={`inline-flex  gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold ${
                      cfg.value
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-400 border border-slate-200 line-through'
                    }`}
                  >
                    {cfg.value
                      ? <box-icon name="check" color="#059669" size="13px"></box-icon>
                      : <box-icon name="x" color="#94a3b8" size="13px"></box-icon>
                    }
                    {cfg.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ── PHẦN 2: Danh sách câu hỏi ── */}
          <div>
            <h3 className="font-bold text-slate-800 text-[16px] mb-3 flex items-center gap-2">
              <box-icon name="list-ul" color="#475569" size="18px"></box-icon>
              Nội dung đề thi
              {exam && (
                <span className="ml-2 text-[13px] font-normal text-slate-500">
                  ({exam.questions?.length || 0} câu · {exam.subject})
                </span>
              )}
            </h3>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <box-icon name="loader-alt" animation="spin" color="#215AFA" size="36px"></box-icon>
                <p className="mt-2 text-[14px] text-slate-500">Đang tải đề thi...</p>
              </div>
            ) : !exam ? (
              <div className="text-center text-slate-400 py-10">Không thể tải nội dung đề thi</div>
            ) : (
              <div className="space-y-4">
                {exam.questions?.map((q, idx) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-start gap-4 mb-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[13px] font-bold text-slate-600">
                        {idx + 1}
                      </span>
                      <div className="w-full">
                        <div className="mb-2 flex gap-2">
                          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-600">{q.level}</span>
                          <span className={`rounded-md px-2.5 py-1 text-[12px] font-semibold ${q.type === 'MultipleChoice' ? 'bg-purple-50 text-purple-600' : 'bg-orange-50 text-orange-600'}`}>
                            {q.type === 'MultipleChoice' ? 'Trắc nghiệm' : 'Tự luận'}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap text-[15px] font-medium text-slate-800">{q.content}</p>
                      </div>
                    </div>

                    {q.type === 'MultipleChoice' && (
                      <div className="ml-11 mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                        {q.answers?.map((ans, aIdx) => {
                          const isCorrect = ans.is_correct === true || ans.isCorrect === true || ans.is_correct === 1 || ans.isCorrect === 1;
                          return (
                            <div key={ans.id} className={`flex items-start gap-3 rounded-lg border p-3 ${isCorrect ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-100 bg-slate-50/50'}`}>
                              <span className={`font-bold ${isCorrect ? 'text-emerald-600' : 'text-slate-500'}`}>
                                {String.fromCharCode(65 + aIdx)}.
                              </span>
                              <span className={`text-[14px] ${isCorrect ? 'text-emerald-700 font-semibold' : 'text-slate-700'}`}>
                                {ans.content}
                              </span>
                              {isCorrect && (
                                <div className="ml-auto flex items-center justify-center h-5 w-5 rounded-full bg-emerald-100 text-emerald-600">
                                  <box-icon name="check" color="currentColor" size="16px"></box-icon>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        {actions && (
          <div className="border-t border-slate-100 p-5 bg-white flex justify-end items-center gap-3 rounded-b-2xl shrink-0">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl text-[14px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition">
              Quay lại chỉnh sửa
            </button>
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewSessionModal;
