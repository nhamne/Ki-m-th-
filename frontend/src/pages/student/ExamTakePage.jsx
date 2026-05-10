import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { sessionService, submissionService } from '../../services';

const ExamTakePage = () => {
  const { id: sessionId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedAnswerId }
  const [timeLeft, setTimeLeft] = useState(null);
  
  const targetEndTimeRef = useRef(null);
  const answersRef = useRef(answers);
  const submittingRef = useRef(false);

  // Keep refs in sync with state
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    submittingRef.current = submitting;
  }, [submitting]);

  useEffect(() => {
    const startExam = async () => {
      try {
        const res = await sessionService.startSession(sessionId);
        const { session: sessData, result } = res.data.data;
        setSession(sessData);
        
        let qList = sessData.exam?.questions || [];
        setQuestions(qList);

        const now = new Date();
        const endTimeStr = sessData.endTime.endsWith('Z') ? sessData.endTime.slice(0, -1) : sessData.endTime;
        const sessionEndTime = new Date(endTimeStr);
        const maxSessionTimeSecs = Math.max(0, Math.floor((sessionEndTime - now) / 1000));
        
        const durationSecs = (sessData.exam?.duration || 0) * 60;
        
        const startStr = result.startTime.endsWith('Z') ? result.startTime.slice(0, -1) : result.startTime;
        const startTime = new Date(startStr);
        const elapsedSecs = Math.max(0, Math.floor((now - startTime) / 1000));
        
        const remainingDurationSecs = Math.max(0, durationSecs - elapsedSecs);
        const totalRemainingSecs = Math.min(remainingDurationSecs, maxSessionTimeSecs);
        
        targetEndTimeRef.current = new Date(Date.now() + totalRemainingSecs * 1000);
        setTimeLeft(totalRemainingSecs);

      } catch (error) {
        toast.error(error.response?.data?.message || 'Không thể bắt đầu ca thi');
        navigate('/student/exams');
      } finally {
        setLoading(false);
      }
    };
    
    startExam();
  }, [sessionId, navigate]);

  const confirmSubmit = async () => {
    if (submittingRef.current) return;
    setSubmitting(true);
    try {
      const payloadAnswers = Object.entries(answersRef.current).map(([qId, val]) => {
        const isEssay = typeof val === 'string';
        return {
          questionId: parseInt(qId),
          selectedAnswerId: isEssay ? null : parseInt(val),
          textAnswer: isEssay ? val : null
        };
      });

      await submissionService.submit({
        sessionId: parseInt(sessionId),
        answers: payloadAnswers
      });
      
      toast.success('Nộp bài thi thành công!');
      navigate('/student/results');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi nộp bài');
      setSubmitting(false);
      setShowConfirmModal(false);
    }
  };

  useEffect(() => {
    if (loading) return;

    const interval = setInterval(() => {
      if (!targetEndTimeRef.current) return;

      const now = new Date();
      const remainingSecs = Math.max(0, Math.floor((targetEndTimeRef.current - now) / 1000));
      
      setTimeLeft(remainingSecs);

      if (remainingSecs <= 0) {
        clearInterval(interval);
        if (!submittingRef.current) {
           toast.error('Hết thời gian! Hệ thống tự động nộp bài...');
           confirmSubmit();
        }
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [loading]); // Only reset interval when loading state finishes

  const violationProcessing = useRef(false);

  useEffect(() => {
    if (!session?.antiCheat || submitting) return;

    const handleViolation = async (reason) => {
       if (violationProcessing.current || submittingRef.current) return;
       violationProcessing.current = true;
       
       try {
         const res = await sessionService.recordViolation(session.id);
         const count = res.data.data.violationCount;
         
         if (count >= 3) {
            toast.error(`Gian lận: ${reason} (lần ${count}). HỂ THỐNG TỰ ĐỘNG NỘP BÀI!`);
            confirmSubmit();
         } else {
            toast.error(`CẢNH BÁO GIAN LẬN: ${reason}. Vi phạm lần ${count}/3!`, { duration: 5000 });
         }
       } catch (error) {
         console.error('Lỗi khi ghi nhận vi phạm:', error);
       } finally {
         setTimeout(() => { violationProcessing.current = false; }, 2000);
       }
    };

    const handleContextMenu = (e) => {
      e.preventDefault();
      handleViolation('Mở menu chuột phải');
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleViolation('Rời / Thoát tab thi');
      }
    };

    const handleKeyDown = (e) => {
      const isF12 = e.key === 'F12';
      const isInspect = e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c');
      const isCopy = e.ctrlKey && (e.key === 'C' || e.key === 'c');
      const isPaste = e.ctrlKey && (e.key === 'V' || e.key === 'v');
      const isPrint = e.ctrlKey && (e.key === 'P' || e.key === 'p');

      if (isF12 || isInspect || isCopy || isPaste || isPrint) {
        e.preventDefault();
        let reason = 'Dùng phím tắt bị cấm';
        if (isF12 || isInspect) reason = 'Mở công cụ lập trình viên (F12)';
        else if (isCopy) reason = 'Copy đề thi';
        else if (isPaste) reason = 'Paste văn bản';
        
        handleViolation(reason);
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [session, submitting]);

  const handleSelectAnswer = (qId, ansId) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: ansId
    }));
  };

  const handleTextAnswer = (qId, text) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: text
    }));
  };

  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleSubmitExam = () => {
     setShowConfirmModal(true);
  };

  const formatTime = (secs) => {
    if (secs === null || secs === undefined) return '00:00';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
     return (
       <div className="flex justify-center items-center py-20">
          <div className="flex flex-col items-center text-slate-500">
            <box-icon name='loader-alt' animation='spin' color='currentColor' size='40px'></box-icon>
            <p className="mt-4 font-semibold text-[14.5px]">Đang khởi tạo bài thi...</p>
          </div>
       </div>
     );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="container mx-auto max-w-5xl p-4 text-center mt-10">
        <h2 className="text-xl font-bold text-slate-700">Ca thi này chưa có cấu hình câu hỏi hợp lệ.</h2>
        <button onClick={() => navigate('/student/exams')} className="mt-4 text-blue-600 underline">Quay lại</button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className={`container mx-auto max-w-5xl p-4 md:p-8 font-sans ${session?.antiCheat ? 'select-none' : ''}`}>
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex md:items-center md:justify-between">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900 leading-tight">📝 {session?.sessionName || session?.exam?.title}</h1>
          <p className="text-[13px] font-medium text-slate-500 mt-1">Môn học: {session?.exam?.subject} • Tổng số câu: {questions.length}</p>
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2 font-mono text-rose-600 md:mt-0 shadow-sm border border-rose-100">
          <box-icon name="time-five" color="#E11D48" size="22px" />
          <span className="text-[20px] font-bold tracking-tight">{formatTime(timeLeft)}</span>
        </div>
      </div>
      
      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-[16px] font-bold text-slate-800">Câu hỏi {currentIndex + 1} / {questions.length}</h2>
              <span className="rounded-lg bg-blue-100 px-3 py-1 text-[12px] font-bold text-blue-700">
                {currentQ.level === 'Easy' ? 'Nhận biết' : currentQ.level === 'Medium' ? 'Thông hiểu' : 'Vận dụng'}
              </span>
            </div>
            
            <div className="mb-8 text-[16px] font-medium text-slate-800 leading-relaxed" dangerouslySetInnerHTML={{ __html: currentQ.content }}></div>
            
            <div className="space-y-3">
              {currentQ.type === 'Essay' ? (
                <div className="mt-4">
                  <textarea
                    className="w-full h-48 p-4 rounded-xl border border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 resize-y text-[15px] text-slate-700 placeholder:text-slate-400"
                    placeholder="Nhập câu trả lời tự luận của bạn vào đây..."
                    value={answers[currentQ.id] || ''}
                    onChange={(e) => handleTextAnswer(currentQ.id, e.target.value)}
                  ></textarea>
                </div>
              ) : (
                currentQ.answers?.map((ans, i) => {
                  const isSelected = answers[currentQ.id] === ans.id;
                  return (
                    <label key={ans.id} className={`flex cursor-pointer border items-center gap-3 rounded-xl p-4 transition-colors ${isSelected ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}`}>
                      <input 
                        type="radio" 
                        name={`answer-${currentQ.id}`} 
                        className="h-5 w-5 accent-blue-600 shrink-0" 
                        checked={isSelected}
                        onChange={() => handleSelectAnswer(currentQ.id, ans.id)}
                      />
                      <span className="text-slate-700 font-medium text-[15px] flex gap-2">
                         <strong className="shrink-0">{String.fromCharCode(65 + i)}.</strong> 
                         <span dangerouslySetInnerHTML={{ __html: ans.content }} />
                      </span>
                    </label>
                  );
                })
              )}
            </div>
            
            <div className="mt-8 flex flex-col-reverse sm:flex-row gap-3 sm:justify-between border-t border-slate-100 pt-6">
              <button 
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(c => c - 1)}
                className="w-full sm:w-auto rounded-lg border border-slate-200 px-5 py-2.5 text-[14.5px] font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:bg-slate-100 transition-colors"
              >
                Câu trước
              </button>
              <button 
                disabled={currentIndex === questions.length - 1}
                onClick={() => setCurrentIndex(c => c + 1)}
                className="w-full sm:w-auto rounded-lg bg-[#215AFA] px-5 py-2.5 text-[14.5px] font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
              >
                Câu tiếp theo
              </button>
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-1 border border-slate-200 bg-white rounded-2xl p-5 shadow-sm self-start">
          <h3 className="mb-4 text-center font-bold text-slate-800 text-[15px]">Bảng câu hỏi</h3>
          <div className="grid grid-cols-5 gap-2.5">
            {questions.map((q, i) => {
              const answered = !!answers[q.id];
              const isActive = currentIndex === i;
              
              let btnClass = "border-slate-200 text-slate-600 hover:bg-slate-50 bg-white";
              if (isActive) btnClass = "border-blue-600 bg-blue-600 text-white shadow-sm ring-2 ring-blue-600/20";
              else if (answered) btnClass = "border-[#10B981] bg-[#10B981]/10 text-[#10B981] font-bold";
              
              return (
                <button 
                  key={q.id} 
                  onClick={() => setCurrentIndex(i)}
                  className={`flex h-10 w-full items-center justify-center rounded-lg border text-[13.5px] font-semibold transition-all ${btnClass}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <button 
            disabled={submitting}
            onClick={handleSubmitExam}
            className="mt-6 w-full rounded-xl bg-emerald-600 p-3.5 text-[14.5px] font-bold text-white shadow-sm hover:bg-emerald-700 transition"
          >
            {submitting ? 'Đang nộp...' : 'Nộp bài thi'}
          </button>
        </div>
      </div>

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 mb-4">
              <box-icon name='check-shield' color='#10B981' size='32px'></box-icon>
            </div>
            <h3 className="mb-2 text-center text-[18px] font-bold text-slate-800">Xác nhận nộp bài</h3>
            <p className="mb-6 text-center text-[14px] leading-relaxed text-slate-600">
              Bạn có chắc chắn muốn nộp bài thi ngay bây giờ? Sau khi nộp, bạn sẽ không thể thay đổi đáp án.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                Tiếp tục làm
              </button>
              <button 
                onClick={confirmSubmit}
                disabled={submitting}
                className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 shadow-md disabled:opacity-70 disabled:shadow-none"
              >
                {submitting ? 'Đang xử lý...' : 'Nộp bài ngay'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamTakePage;
