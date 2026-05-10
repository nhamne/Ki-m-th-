import React, { useState, useEffect } from 'react';
import { examService } from '../../services';

const ViewExamModal = ({ isOpen, onClose, examId, initialData, shuffleQuestions, shuffleAnswers, actions }) => {
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      
      const applyShuffle = (data) => {
        let examData = JSON.parse(JSON.stringify(data)); // deep copy

        if (examData.questions && examData.questions.length > 0) {
           let questionsToModify = examData.questions;

           if (shuffleQuestions) {
              for (let i = questionsToModify.length - 1; i > 0; i--) {
                 const j = Math.floor(Math.random() * (i + 1));
                 [questionsToModify[i], questionsToModify[j]] = [questionsToModify[j], questionsToModify[i]];
              }
           }

           if (shuffleAnswers) {
              questionsToModify = questionsToModify.map(q => {
                 if (q.type === 'MultipleChoice' && q.answers) {
                    for (let i = q.answers.length - 1; i > 0; i--) {
                       const j = Math.floor(Math.random() * (i + 1));
                       [q.answers[i], q.answers[j]] = [q.answers[j], q.answers[i]];
                    }
                 }
                 return q;
              });
           }
           examData.questions = questionsToModify;
        }
        return examData;
      };

      if (initialData) {
        setExam(applyShuffle(initialData));
        setLoading(false);
      } else if (examId) {
        const fetchExam = async () => {
          setLoading(true);
          try {
            const res = await examService.getById(examId);
            setExam(applyShuffle(res.data.data));
          } catch (error) {
            console.error("Error fetching exam:", error);
          } finally {
            setLoading(false);
          }
        };
        setExam(null);
        fetchExam();
      }
    }
  }, [isOpen, examId, initialData, shuffleQuestions, shuffleAnswers]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="text-[20px] font-bold text-slate-800">
            {loading ? 'Đang tải thông tin...' : `Chi tiết đề thi: ${exam?.title || ''}`}
          </h2>
          <button type="button" onClick={onClose} className="w-[30px] h-[30px] flex items-center justify-center rounded-full !bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200">
            <box-icon name="x" color="currentColor" size="24px"></box-icon>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <box-icon name='loader-alt' animation='spin' color='#155AFA' size='40px'></box-icon>
            </div>
          ) : !exam ? (
            <div className="text-center text-slate-500">Không thể tải nội dung đề thi</div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-white p-4">
                 <div>
                    <span className="text-slate-500 text-sm">Môn học</span>
                    <p className="font-bold text-slate-800">{exam.subject || 'Chưa xác định'}</p>
                 </div>
                 <div>
                    <span className="text-slate-500 text-sm">Thời gian làm bài</span>
                    <p className="font-bold text-slate-800">{exam.duration} phút</p>
                 </div>
                 <div>
                    <span className="text-slate-500 text-sm">Trạng thái</span>
                    <p className="font-bold text-emerald-600">{exam.status}</p>
                 </div>
                 <div>
                    <span className="text-slate-500 text-sm">Số câu hỏi</span>
                    <p className="font-bold text-indigo-600">{exam.questions?.length || 0} câu</p>
                 </div>
              </div>

              <div>
                 <h3 className="font-bold text-slate-800 text-[16px] mb-4">Nội dung câu hỏi</h3>
                 <div className="space-y-4">
                   {exam.questions?.map((q, idx) => (
                     <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                       <div className="flex items-start gap-4 mb-3">
                         <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[13px] font-bold text-slate-600">
                           {idx + 1}
                         </span>
                         <div className="w-full">
                           <div className="mb-2 flex items-center justify-between">
                             <div className="flex gap-2">
                               <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-600">
                                 {q.level}
                               </span>
                               <span className={`rounded-md px-2.5 py-1 text-[12px] font-semibold ${q.type === 'MultipleChoice' ? 'bg-purple-50 text-purple-600' : 'bg-orange-50 text-orange-600'}`}>
                                 {q.type === 'MultipleChoice' ? 'Trắc nghiệm' : 'Tự luận'}
                               </span>
                             </div>
                           </div>
                           <p className="whitespace-pre-wrap text-[15px] font-medium text-slate-800">
                             {q.content}
                           </p>
                         </div>
                       </div>
                       
                       {q.type === 'MultipleChoice' && (
                         <div className="ml-11 mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                           {q.answers?.map((ans, aIdx) => {
                             const isCorrect = ans.is_correct === true || ans.isCorrect === true || ans.is_correct === 1 || ans.isCorrect === 1;
                             return (
                               <div
                                 key={ans.id}
                                 className={`flex items-start gap-3 rounded-lg border p-3 ${
                                   isCorrect
                                     ? 'border-emerald-500 bg-emerald-50/50'
                                     : 'border-slate-100 bg-slate-50/50'
                                 }`}
                               >
                                 <span className={`font-bold ${isCorrect ? 'text-emerald-600' : 'text-slate-500'}`}>
                                   {String.fromCharCode(65 + aIdx)}.
                                 </span>
                                 <span className={`text-[14px] ${isCorrect ? 'text-emerald-700 font-semibold' : 'text-slate-700'}`}>
                                   {ans.content}
                                 </span>
                                 {isCorrect && (
                                   <div className="ml-auto flex items-center justify-center h-5 w-5 rounded-full bg-emerald-100 text-emerald-600">
                                     <box-icon name='check' color='currentColor' size='16px'></box-icon>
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
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {actions && (
          <div className="border-t border-slate-100 p-5 bg-white flex justify-end items-center gap-3 rounded-b-2xl">
            <button
               type="button"
               onClick={onClose}
               className="px-5 py-2.5 rounded-xl text-[14px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
             >
               Hủy bỏ
             </button>
             {actions}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewExamModal;
