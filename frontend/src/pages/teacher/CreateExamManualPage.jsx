import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { examService } from '../../services';
import ConfirmPublishModal from './ConfirmPublishModal';
import ViewExamModal from './ViewExamModal';

const CreateExamManualPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    duration: 45,
  });

  const [questions, setQuestions] = useState([]);
  const [rawText, setRawText] = useState('');

  const handleParseQuestions = () => {
    if (!rawText.trim()) {
      toast.error('Vui lòng nhập nội dung đề thi');
      return;
    }

    const lines = rawText.split('\n');
    let currentQuestion = null;
    const newQuestions = [];

    // Câu hỏi BẮT BUỘC bắt đầu bằng "Câu" hoặc "Bai/Bài"
    const questionRegex = /^(?:Câu|Cau|Bài|Bai)\s+(\d+)[^:.\d]*[.:]\s*(.*)/i;
    // Đáp án: chữ cái đơn (A-Z) đứng ĐẦU DÒNG ngay, theo sau dấu . : )
    const answerRegex = /^(\*?)\s*([A-Za-z])\s*[.:)]\s*(.*)/;
    const levelPattern = /[\(\[<](Nhận biết|Thông hiểu|Vận dụng cao|Vận dụng)[\)\]>]/i;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();
      if (!line) continue;

      // Kiểm tra câu hỏi trước
      const qMatch = line.match(questionRegex);
      if (qMatch) {
        if (currentQuestion) newQuestions.push(currentQuestion);

        let qContent = qMatch[2] ? qMatch[2].trim() : '';
        let qLevel = 'Nhận biết';

        const lMatch = qContent.match(levelPattern);
        if (lMatch) {
          const lv = lMatch[1].toLowerCase();
          if (lv === 'vận dụng cao') qLevel = 'Vận dụng cao';
          else if (lv === 'thông hiểu') qLevel = 'Thông hiểu';
          else if (lv === 'vận dụng') qLevel = 'Vận dụng';
          qContent = qContent.replace(levelPattern, '').trim();
        }

        currentQuestion = {
          id: Date.now() + i,
          questionNumber: parseInt(qMatch[1]),
          content: qContent,
          type: 'MultipleChoice',
          level: qLevel,
          answers: [],
        };
        continue;
      }

      // Kiểm tra đáp án: chỉ match nếu đang trong một câu hỏi
      if (currentQuestion) {
        const aMatch = line.match(answerRegex);
        // Đảm bảo đây thực sự là đáp án (không phải câu hỏi bị miss):
        // Ký tự đầu phải là * hoặc chữ cái đơn A-Z, KHÔNG phải từ dài
        const firstToken = line.replace(/^\*\s*/, '').charAt(0);
        const isAnswer = aMatch && /^[A-Za-z]$/.test(firstToken);

        if (isAnswer) {
          const isCorrect = line.trimStart().charAt(0) === '*';
          const content = aMatch[3] ? aMatch[3].trim() : '';
          currentQuestion.answers.push({
            id: Date.now() + i * 10,
            content,
            is_correct: isCorrect,
          });
          continue;
        }

        // Nối dòng vào câu hỏi hoặc đáp án cuối
        if (currentQuestion.answers.length === 0) {
          currentQuestion.content += (currentQuestion.content ? '\n' : '') + line;
        } else {
          currentQuestion.answers[currentQuestion.answers.length - 1].content += '\n' + line;
        }
      }
    }

    if (currentQuestion) newQuestions.push(currentQuestion);

    if (newQuestions.length === 0) {
      toast.error('Không tìm thấy câu hỏi nào! Vui lòng kiểm tra lại định dạng (Câu 1: ...)');
      return;
    }

    // ── Validation từng câu ──
    for (let i = 0; i < newQuestions.length; i++) {
      const q = newQuestions[i];
      const num = q.questionNumber ?? (i + 1);
      const qLabel = `Câu ${num}`;

      // 1. Nội dung không được rỗng
      if (!q.content || !q.content.trim()) {
        toast.error(`${qLabel}: Thiếu nội dung câu hỏi! Phải có nội dung sau dấu hai chấm, ví dụ: "Câu ${num}: <nội dung>"`);
        return;
      }

      if (q.answers.length > 0) {
        // 2. Trắc nghiệm phải có đúng 1 đáp án dấu *
        const correctCount = q.answers.filter(a => a.is_correct === true).length;
        if (correctCount === 0) {
          toast.error(`${qLabel} (Trắc nghiệm): Chưa có đáp án đúng! Thêm dấu * trước đáp án đúng, ví dụ: "*A. Nội dung đáp án đúng"`);
          return;
        }
        if (correctCount > 1) {
          toast.error(`${qLabel} (Trắc nghiệm): Có ${correctCount} đáp án dấu * — chỉ được 1 đáp án đúng.`);
          return;
        }
      } else {
        q.type = 'Essay';
      }
    }

    setQuestions([...questions, ...newQuestions]);
    toast.success(`Đã nhận diện thành công ${newQuestions.length} câu hỏi`);
    setRawText('');
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const addQuestion = (type) => {
    const newQuestion = {
      id: Date.now(),
      content: '',
      type,
      level: 'Nhận biết',
      answers: type === 'MultipleChoice' ? [
        { id: Date.now() + 1, content: '', is_correct: true },
        { id: Date.now() + 2, content: '', is_correct: false },
        { id: Date.now() + 3, content: '', is_correct: false },
        { id: Date.now() + 4, content: '', is_correct: false },
      ] : [],
    };
    setQuestions([...questions, newQuestion]);
  };

  const removeQuestion = (id) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const updateQuestion = (id, field, value) => {
    setQuestions(questions.map((q) => (q.id === id ? { ...q, [field]: value } : q)));
  };

  const updateAnswer = (qId, aId, field, value) => {
    setQuestions(questions.map((q) => {
      if (q.id === qId) {
        let updatedAnswers = q.answers.map((a) => (a.id === aId ? { ...a, [field]: value } : a));
        if (field === 'is_correct' && value === true) {
          // If setting an answer to correct, make others incorrect
          updatedAnswers = updatedAnswers.map((a) => (a.id === aId ? { ...a, is_correct: true } : { ...a, is_correct: false }));
        }
        return { ...q, answers: updatedAnswers };
      }
      return q;
    }));
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Tên đề thi bắt buộc";
    if (!formData.subject.trim()) newErrors.subject = "Môn học bắt buộc";
    if (formData.duration <= 0) newErrors.duration = "Thời gian thi phải lớn hơn 0";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }
    return true;
  };

  const validateQuestions = () => {
    if (questions.length === 0) {
      toast.error('Đề thi phải có ít nhất 1 câu hỏi');
      return false;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.content.trim()) {
        toast.error(`Câu ${i + 1} chưa có nội dung`);
        return false;
      }
      if (q.type === 'MultipleChoice') {
        const hasCorrect = q.answers.some(a => a.is_correct);
        if (!hasCorrect) {
          toast.error(`Câu ${i + 1} chưa chọn đáp án đúng`);
          return false;
        }
        for (let j = 0; j < q.answers.length; j++) {
          if (!q.answers[j].content.trim()) {
            toast.error(`Câu ${i + 1} có đáp án trống`);
            return false;
          }
        }
      }
    }
    return true;
  };

  const handleSubmit = async (isPublish = false) => {
    if (!validateForm() || !validateQuestions()) return;

    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        subject: formData.subject,
        duration: parseInt(formData.duration),
        manualQuestions: questions.map(q => ({
          content: q.content,
          type: q.type,
          level: q.level,
          answers: q.answers.map(a => ({ content: a.content, is_correct: a.is_correct }))
        }))
      };
      const createdExam = await examService.createManual(payload);
      if (isPublish) {
         await examService.publish(createdExam.data.data.id);
         toast.success('Tạo và Xuất bản đề thi thành công!');
      } else {
         toast.success('Tạo đề thi thành công!');
      }
      navigate('/teacher/exams/create');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi tạo đề thi');
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    if (!validateForm() || !validateQuestions()) return;

    setPreviewing(true);
    try {
      const payload = {
        title: formData.title,
        subject: formData.subject,
        duration: parseInt(formData.duration),
        manualQuestions: questions.map(q => ({
          content: q.content,
          type: q.type,
          level: q.level,
          answers: q.answers.map(a => ({ content: a.content, is_correct: a.is_correct }))
        }))
      };
      const res = await examService.previewManual(payload);
      setPreviewData(res.data.data);
      setIsPreviewOpen(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi xem trước');
    } finally {
      setPreviewing(false);
    }
  };

  return (
    <div className="mx-auto w-full p-6 font-sans">
      <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 md:justify-start w-full">
          <button onClick={() => navigate('/teacher/exams/create')} className="flex shrink-0 h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200 hover:bg-slate-50 transition-colors">
            <box-icon name='arrow-back' color='#64748B'></box-icon>
          </button>
          <div>
            <h1 className="text-[20px] md:text-[24px] font-bold tracking-tight text-slate-800">Tạo đề thi thủ công</h1>
            <p className="mt-1 text-[13px] md:text-sm text-slate-500">Nhập thông tin và tạo câu hỏi cho đề thi</p>
          </div>
        </div>
        <div className="md:justify-end flex flex-wrap md:flex-nowrap items-center gap-2.5 w-full md:w-auto mt-2 md:mt-0">
          <button
            onClick={handlePreview}
            disabled={previewing || questions.length === 0}
            className="flex-1 md:flex-none flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-50 px-3 md:px-6 py-2 md:py-2.5 text-[13px] md:text-[15px] font-bold text-indigo-600 shadow-sm transition hover:bg-indigo-100 disabled:opacity-50"
          >
            {previewing ? <box-icon name='loader-alt' animation='spin' color='#4f46e5'></box-icon> : <box-icon name='show' color="#4f46e5" size="18px"></box-icon>}
            Xem trước
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <box-icon name="info-circle" color="#155AFA" size="20px"></box-icon> Thông tin chung
            </h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Tên đề thi <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  className={`w-full rounded-lg border py-2.5 px-3 text-[14px] focus:outline-none ${errors.title ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                  placeholder="VD: Kiểm tra Giữa Kì 1"
                />
                {errors.title && <p className="text-[12px] text-red-500 mt-1">{errors.title}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Môn học <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleFormChange}
                  className={`w-full rounded-lg border py-2.5 px-3 text-[14px] focus:outline-none ${errors.subject ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                  placeholder="VD: Toán học"
                />
                {errors.subject && <p className="text-[12px] text-red-500 mt-1">{errors.subject}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Thời gian (Phút) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleFormChange}
                  className={`w-full rounded-lg border py-2.5 px-3 text-[14px] focus:outline-none ${errors.duration ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                />
                {errors.duration && <p className="text-[12px] text-red-500 mt-1">{errors.duration}</p>}
              </div>
            </div>
          </div>
          
          {/* <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4">Thêm câu hỏi</h3>
            <div className="space-y-3">
              <button onClick={() => addQuestion('MultipleChoice')} className="w-full flex items-center justify-center gap-2 rounded-lg border border-[#155AFA] bg-blue-50/50 px-4 py-2.5 text-[14px] font-semibold text-[#155AFA] hover:bg-blue-50 transition">
                <box-icon name='plus-circle' color='#155AFA' size='18px'></box-icon> Câu hỏi trắc nghiệm
              </button>
              <button onClick={() => addQuestion('Essay')} className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-[14px] font-semibold text-slate-600 hover:bg-slate-100 transition">
                <box-icon name='plus-circle' color='#475569' size='18px'></box-icon> Câu hỏi tự luận
              </button>
            </div>
          </div> */}
        </div>

        {/* Right Col: Questions */}
        <div className="lg:col-span-2 space-y-4">

          <div className="bg-white p-5 rounded-2xl border border-[#E9ECFB] shadow-sm relative group mb-6">
            <h3 className="font-bold text-[#155AFA] mb-2 flex items-center gap-2">
              <box-icon name='scan' color='#155AFA' size='20px'></box-icon>
              Soạn đề thi nhanh
            </h3>
            <p className="text-[13px] text-slate-500 mb-4 leading-relaxed">
              Dán nội dung đề thi vào đây. Bắt đầu câu hỏi bằng <b>Câu 1:</b> hoặc <b>Câu 1.</b>.<br/>
              Có thể kèm mức độ trong ngoặc: <b>Câu 1 (Vận dụng cao):</b>, hoặc <b>Câu 1: [Nhận biết]</b> ...<br/>
              Đáp án bắt đầu bằng <b>A. B. C. D.</b> và đánh dấu <b className="text-red-500">*</b> ở đầu đáp án đúng.
            </p>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={8}
              className="w-full rounded-xl border border-slate-200 p-4 text-[14px] focus:border-[#155AFA] focus:outline-none focus:ring-1 focus:ring-[#155AFA] resize-none font-mono bg-slate-50 leading-relaxed"
              placeholder={'Câu 1: SQL Server là gì?\nA. Trình duyệt web\n*B. Hệ quản trị cơ sở dữ liệu\nC. Ngôn ngữ lập trình\nD. Hệ điều hành'}
            />
            <div className="mt-4 flex justify-end">
               <button
                  onClick={handleParseQuestions}
                  className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-[14px] font-bold text-white transition hover:bg-emerald-600 shadow-sm"
                >
                  <box-icon name='check-double' color='#ffffff' size='18px'></box-icon>
                  Nhận diện câu hỏi
                </button>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-800 text-[18px] mb-2">Danh sách câu hỏi</h3>
            {questions.length > 0 && (
              <div className="flex flex-wrap gap-3 mb-2">
                <span className="inline-flex  gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[13px] font-semibold">
                  <box-icon name='list-ul' color='#475569' size='14px'></box-icon>
                  Tổng số câu hỏi: <strong>{questions.length}</strong>
                </span>
                <span className="inline-flex gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-[13px] font-semibold">
                  <box-icon name='check-square' color='#7c3aed' size='14px'></box-icon>
                  Trắc nghiệm: <strong>{questions.filter(q => q.type === 'MultipleChoice').length}</strong>
                </span>
                <span className="inline-flex gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-[13px] font-semibold">
                  <box-icon name='edit' color='#c2410c' size='14px'></box-icon>
                  Tự luận: <strong>{questions.filter(q => q.type === 'Essay').length}</strong>
                </span>
              </div>
            )}
          </div>

          {questions.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 border-dashed flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <box-icon name='task' color="#94a3b8" size="32px"></box-icon>
              </div>
              <h3 className="font-bold text-slate-700 mb-1">Chưa có câu hỏi nào</h3>
              <p className="text-sm text-slate-500">Nhập đề thi vào ô trên để tự động nhận diện hoặc tạo thủ công</p>
            </div>
          ) : (
            questions.map((q, idx) => (
              <div key={q.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative group">
                <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => removeQuestion(q.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg flex items-center">
                    <box-icon name='trash' color="currentColor" size="18px"></box-icon>
                  </button>
                </div>
                
                <div className="flex gap-4 items-center mb-4 pr-10">
                  <span className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-sm">{idx + 1}</span>
                  <select
                    value={q.level}
                    onChange={(e) => updateQuestion(q.id, 'level', e.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-[13px] font-semibold text-slate-700 focus:outline-[#155AFA]"
                  >
                    <option value="Nhận biết">Nhận biết</option>
                    <option value="Thông hiểu">Thông hiểu</option>
                    <option value="Vận dụng">Vận dụng</option>
                    <option value="Vận dụng cao">Vận dụng cao</option>
                  </select>
                  <span className={`px-2.5 py-1 rounded-md text-[12px] whitespace-nowrap font-bold ${q.type === 'MultipleChoice' ? 'bg-purple-50 text-purple-600' : 'bg-orange-50 text-orange-600'}`}>
                    {q.type === 'MultipleChoice' ? 'Trắc nghiệm' : 'Tự luận'}
                  </span>
                </div>

                <div className="space-y-4 text-sm mt-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1.5">Nội dung câu hỏi</label>
                    <textarea 
                      value={q.content} 
                      onChange={(e) => updateQuestion(q.id, 'content', e.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-slate-200 p-3 text-[14px] focus:outline-[#155AFA] resize-none"
                      placeholder="Nhập nội dung câu hỏi..."
                    />
                  </div>

                  {q.type === 'MultipleChoice' && (
                    <div className="space-y-3">
                      <label className="font-semibold text-slate-700 block mb-1.5">Các đáp án</label>
                      {q.answers.map((ans, aIdx) => (
                        <div key={ans.id} className={`flex items-center gap-3 p-3 rounded-lg border ${ans.is_correct ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                          <input 
                            type="radio" 
                            name={`correct-${q.id}`} 
                            checked={ans.is_correct}
                            onChange={() => updateAnswer(q.id, ans.id, 'is_correct', true)}
                            className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-slate-300"
                          />
                          <span className="font-bold text-slate-500 w-5">{String.fromCharCode(65 + aIdx)}.</span>
                          <input 
                            type="text" 
                            value={ans.content}
                            onChange={(e) => updateAnswer(q.id, ans.id, 'content', e.target.value)}
                            className="flex-1 bg-transparent border-none text-[14px] focus:outline-none"
                            placeholder="Nhập nội dung đáp án..."
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ConfirmPublishModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onConfirm={() => handleSubmit(true)}
      />
      <ViewExamModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        initialData={previewData}
        actions={
          <>
            <button
              onClick={() => { setIsPreviewOpen(false); handleSubmit(false); }}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#155AFA] px-6 py-2.5 text-[14px] font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? <box-icon name='loader-alt' animation='spin' color='#ffffff'></box-icon> : <box-icon name='save' color="#ffffff" size="18px"></box-icon>}
              Lưu bản nháp
            </button>
            <button
              onClick={() => { setIsPreviewOpen(false); setIsPublishModalOpen(true); }}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-2.5 text-[14px] font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-50"
            >
              <box-icon name='cloud-upload' color="#ffffff" size="18px"></box-icon>
              Lưu & Xuất bản
            </button>
          </>
        }
      />
    </div>
  );
};

export default CreateExamManualPage;
