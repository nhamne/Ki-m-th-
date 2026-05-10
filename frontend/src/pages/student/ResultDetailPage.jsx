import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { resultService } from '../../services';

const ResultDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await resultService.getById(id);
        setResult(res.data.data);
      } catch (error) {
        toast.error('Lỗi tải chi tiết kết quả');
        navigate('/student/results');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id, navigate]);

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

  const getDurationString = () => {
    if (!result || !result.startTime || !result.submitTime) return '0ph';
    const start = new Date(result.startTime.endsWith('Z') ? result.startTime.slice(0, -1) : result.startTime);
    const end = new Date(result.submitTime.endsWith('Z') ? result.submitTime.slice(0, -1) : result.submitTime);
    const diffMs = end - start;
    if (diffMs <= 0) return 'Dưới 1 phút';
    const minutes = Math.floor(diffMs / 60000);
    const seconds = Math.floor((diffMs % 60000) / 1000);
    if (minutes === 0) return `${seconds}s`;
    return `${minutes}ph ${seconds}s`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
         <div className="flex flex-col items-center text-slate-500">
           <box-icon name='loader-alt' animation='spin' color='currentColor' size='40px'></box-icon>
           <p className="mt-4 font-semibold text-[14.5px]">Đang tải chi tiết...</p>
         </div>
      </div>
    );
  }

  if (!result) return null;

  let totalQuestions = result.questionsDetails?.length || 0;
  
  if (totalQuestions === 0) {
     try {
       totalQuestions = result.paperSnapshot ? JSON.parse(result.paperSnapshot).length : 0;
     } catch (e) {
       totalQuestions = result.paperSnapshot?.length || 0;
     }
  }

  return (
    <div className="container mx-auto p-4 md:p-8 font-sans">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
           <button onClick={() => navigate('/student/results')} className="flex shrink-0 h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200 shadow-sm border border-slate-200">
             <box-icon name="arrow-back" color="#475569" size="22px"></box-icon>
           </button>
           <div>
             <h1 className="text-2xl font-bold text-slate-900 leading-tight">
               📃 Chi tiết: {result.session?.exam?.title || result.session?.sessionName || 'Không xác định'}
             </h1>
             <p className="text-[13.5px] font-medium text-slate-500 mt-1">Nộp bài lúc {formatDate(result.submitTime)}</p>
           </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        {/* Tính tổng câu trắc nghiệm và số câu trắc nghiệm đúng */}
        {(() => {
          const mcQuestions = result.questionsDetails?.filter(q => q.type === 'MultipleChoice') || [];
          const essayQuestions = result.questionsDetails?.filter(q => q.type === 'Essay') || [];
          const mcCorrect = mcQuestions.filter(q => q.isCorrect).length;
          const isPending = parseFloat(result.score) === -1 || result.score === null || result.score === undefined;
          return (
            <>
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-6 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
                <p className="text-[13.5px] font-bold uppercase text-slate-600 relative z-10">Điểm tổng kết</p>
                {isPending ? (
                  <p className="mt-2 text-[22px] font-black text-amber-500 tracking-tight relative z-10">Chờ chấm điểm</p>
                ) : (
                  <p className="mt-2 text-[44px] font-black text-blue-600 tracking-tight relative z-10">{parseFloat(result.score).toFixed(2)}</p>
                )}
                <box-icon name="award" size="100px" color="rgba(33,90,250,0.05)" className="absolute -right-4 -bottom-4 z-0" style={{position: 'absolute', right: '-1rem', bottom: '-1rem'}}></box-icon>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-6 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
                <p className="text-[13.5px] font-bold uppercase text-slate-600 relative z-10">Số câu đúng</p>
                <p className="mt-2 text-[44px] font-black text-emerald-600 tracking-tight relative z-10">
                  {mcCorrect}<span className="text-xl text-slate-400 font-bold">/{mcQuestions.length + essayQuestions.length}</span>
                  {essayQuestions.length > 0 && (
                    <span className="block text-[13px] font-semibold text-amber-500 mt-1">(+{essayQuestions.length} tự luận chờ chấm)</span>
                  )}
                </p>
                <box-icon name="check-circle" size="100px" color="rgba(16,185,129,0.05)" className="absolute -right-4 -bottom-4 z-0" style={{position: 'absolute', right: '-1rem', bottom: '-1rem'}}></box-icon>
              </div>
            </>
          );
        })()}
        <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-6 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
          <p className="text-[13.5px] font-bold uppercase text-slate-600 relative z-10">Thời gian làm bài</p>
          <p className="mt-2 text-[32px] font-black text-amber-600 tracking-tight relative z-10">{getDurationString()}</p>
          <box-icon name="timer" size="100px" color="rgba(245,158,11,0.05)" className="absolute -right-4 -bottom-4 z-0" style={{position: 'absolute', right: '-1rem', bottom: '-1rem'}}></box-icon>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-[18px] font-bold text-slate-800 flex items-center gap-2">
          <box-icon name="list-ul" color="#215AFA"></box-icon>
          Chi tiết bài làm từng câu
        </h2>
        {result.session?.answersVisible === false && result.session?.explanationsVisible === false ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-slate-500 font-medium">
             <box-icon name='hide' size='40px' color='#cbd5e1'></box-icon>
             <p className="mt-3">Giáo viên đã cấu hình không cho phép xem lịch sử làm bài chi tiết của ca thi này.</p>
          </div>
        ) : result.questionsDetails && result.questionsDetails.length > 0 ? (
          <div className="space-y-4">
            {result.questionsDetails.map((q, qIndex) => {
               const answersVisible = result.session?.answersVisible !== false;
               const explanationsVisible = result.session?.explanationsVisible !== false;
               const isEssay = q.type === 'Essay';
               const isCorrect = q.isCorrect;
               
               let headerColorClass = "border-slate-200 bg-slate-50";
               let iconName = "time";
               let iconColor = "#F59E0B";
               let resultText = "Chờ chấm";
               
               if (isEssay) {
                 // Câu tự luận luôn hiện "Chờ chấm"
                 headerColorClass = "border-amber-200 bg-amber-50";
                 iconName = "time";
                 iconColor = "#F59E0B";
                 resultText = "Chờ chấm";
               } else if (answersVisible) {
                  if (isCorrect) {
                     headerColorClass = "border-emerald-200 bg-emerald-50";
                     iconName = "check-circle";
                     iconColor = "#10B981";
                     resultText = "Đúng";
                  } else {
                     headerColorClass = "border-rose-200 bg-rose-50";
                     iconName = "x-circle";
                     iconColor = "#EF4444";
                     resultText = "Sai";
                  }
               } else {
                 headerColorClass = "border-slate-200 bg-slate-50";
                 iconName = "minus";
                 iconColor = "#64748b";
                 resultText = "Kết quả bị ẩn";
               }
               
               return (
                 <div key={q.id} className={`rounded-xl border p-5 ${headerColorClass}`}>
                   <div className="mb-3 flex items-center justify-between border-b pb-3 border-black/5">
                     <span className="font-bold text-slate-800 text-[15px]">Câu {qIndex + 1}:{isEssay && <span className="ml-2 text-[12px] font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">Tự luận</span>}</span>
                     {(isEssay || answersVisible) && (
                       <span className={`flex items-center gap-1.5 text-[14px] font-bold ${isEssay ? 'text-amber-600' : isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                         <box-icon name={iconName} type="solid" color={iconColor} size="18px"/>
                         {resultText}{!isEssay && ` (${q.level === 'Easy' ? 'Nhận biết' : q.level === 'Medium' ? 'Thông hiểu' : q.level || 'Vận dụng'})`}
                       </span>
                     )}
                   </div>
                   <p className="mb-4 text-[15px] text-slate-700 font-medium" dangerouslySetInnerHTML={{ __html: q.content }}></p>
                   
                   {/* Câu tự luận: hiện nội dung trả lời của học sinh */}
                   {isEssay ? (
                     <div className="mt-2">
                       <p className="text-[13px] font-semibold text-slate-500 mb-1">Bài làm của bạn:</p>
                       <div className="rounded-lg border border-amber-200 bg-white p-3 text-[14px] text-slate-700 min-h-[60px]">
                         {(() => {
                           const sa = result.questionsDetails && q.studentAnswerId === null
                             ? null : q.studentAnswerId;
                           const textAns = q.textAnswer;
                           if (textAns) return <p>{textAns}</p>;
                           return <p className="text-slate-400 italic">Không có câu trả lời</p>;
                         })()}
                       </div>
                       <p className="mt-2 text-[12px] text-amber-600 font-semibold">⏳ Đang chờ giáo viên chấm điểm</p>
                     </div>
                   ) : (
                   <div className="space-y-2.5">
                     {q.answers.map((a, aIndex) => {
                       const isSelected = q.studentAnswerId === a.id;
                       
                       let baseClass = "rounded-lg border p-3 text-[14px] text-slate-700 transition ";
                       let spanLabel = "";
                       
                       if (!answersVisible) {
                         if (isSelected) {
                            baseClass += "border-blue-400 bg-blue-50 font-semibold";
                            spanLabel = "(Bạn đã chọn)";
                         } else {
                            baseClass += "border-slate-200 bg-white";
                         }
                       } else {
                         if (a.isCorrect && isSelected) {
                            baseClass += "border-emerald-400 bg-emerald-100 font-bold text-emerald-900 shadow-sm";
                            spanLabel = "(Bạn chọn đúng)";
                         } else if (a.isCorrect && !isSelected) {
                            baseClass += "border-emerald-500 bg-emerald-50 font-bold text-emerald-700";
                            spanLabel = "(Đáp án đúng)";
                         } else if (!a.isCorrect && isSelected) {
                            baseClass += "border-rose-300 bg-rose-100 font-bold text-rose-800 line-through decoration-rose-400/50 shadow-sm";
                            spanLabel = "(Bạn đã chọn sai)";
                         } else {
                            baseClass += "border-slate-200 bg-white/60 opacity-60";
                         }
                       }
                       
                       return (
                         <div key={a.id} className={baseClass}>
                           <div className="flex gap-3">
                              <span className="font-bold shrink-0">{String.fromCharCode(65 + aIndex)}.</span>
                              <div className="flex-1" dangerouslySetInnerHTML={{__html: a.content}}></div>
                           </div>
                           {spanLabel && <p className={`mt-1 text-[12px] font-bold ${answersVisible ? (a.isCorrect ? 'text-emerald-600' : 'text-rose-600') : 'text-blue-600'}`}>{spanLabel}</p>}
                         </div>
                       );
                     })}
                   </div>
                   )}
                   
                   {explanationsVisible && q.explanation && answersVisible && !isCorrect && (
                      <div className="mt-4 p-4 rounded-lg bg-indigo-50 border border-indigo-100">
                         <h4 className="flex items-center gap-2 text-[13.5px] font-bold text-indigo-700 mb-2">
                           <box-icon name="bulb" type="solid" color="#4338ca" size="18px"></box-icon> Lời giải chi tiết:
                         </h4>
                         <div className="text-[13.5px] text-indigo-900 leading-relaxed" dangerouslySetInnerHTML={{__html: q.explanation}}></div>
                      </div>
                   )}
                 </div>
               );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-slate-500 font-medium">
             <box-icon name='data' size='40px' color='#cbd5e1'></box-icon>
             <p className="mt-3">Không có thông tin nội dung phiếu trả lời của ca thi này. Vui lòng liên hệ giáo viên.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultDetailPage;
