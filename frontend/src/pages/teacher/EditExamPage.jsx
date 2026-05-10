import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { examService } from '../../services';
import ConfirmPublishModal from './ConfirmPublishModal';

const EditExamPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    duration: 45,
  });

  const [questions, setQuestions] = useState([]);
  const [rawText, setRawText] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchExam = async () => {
      try {
        const res = await examService.getById(id);
        const exam = res.data.data;
        setFormData({
          title: exam.title,
          subject: exam.subject || '',
          duration: exam.duration,
        });

        if (exam.questions) {
          const formattedQuestions = exam.questions.map(q => ({
            id: q.id, // preserve ID so backend knows it's existing
            content: q.content,
            type: q.type,
            level: q.level,
            answers: q.answers ? q.answers.map(a => ({
              id: a.id,
              content: a.content,
              is_correct: a.is_correct || a.isCorrect || false
            })) : []
          }));
          setQuestions(formattedQuestions);
        }
      } catch (error) {
        toast.error('Lỗi khi tải thông tin đề thi');
        navigate('/teacher/exams/create'); // fallback
      } finally {
        setInitialLoading(false);
      }
    };
    fetchExam();
  }, [id, navigate]);

  const handleParseQuestions = () => {
    if (!rawText.trim()) {
      toast.error('Vui lòng nhập nội dung đề thi');
      return;
    }

    const lines = rawText.split('\n');
    let currentQuestion = null;
    const newQuestions = [];

    const questionRegex = /^(?:Câu|Bài)?\s*(\d+)(.*?)[.:]\s*(.*)/i;
    const answerRegex = /^(\*)?\s*([A-Za-z])\s*[.:)]\s*(.*)/i;
    const levelPattern = /[\(\[\<](Nhận biết|Thông hiểu|Vận dụng cao|Vận dụng)[\)\]\>]/i;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();
      if (!line) continue;

      const qMatch = line.match(questionRegex);
      if (qMatch) {
        if (currentQuestion) {
          newQuestions.push(currentQuestion);
        }
        
        let tagPart = qMatch[2] || '';
        let qContent = qMatch[3] ? qMatch[3].trim() : '';
        let qLevel = 'Nhận biết';
        
        const lMatch = tagPart.match(levelPattern) || qContent.match(levelPattern);
        if (lMatch) {
           const lowerMatch = lMatch[1].toLowerCase();
           if (lowerMatch === 'vận dụng cao') qLevel = 'Vận dụng cao';
           else if (lowerMatch === 'nhận biết') qLevel = 'Nhận biết';
           else if (lowerMatch === 'thông hiểu') qLevel = 'Thông hiểu';
           else if (lowerMatch === 'vận dụng') qLevel = 'Vận dụng';
           
           qContent = qContent.replace(levelPattern, '').trim();
        }

        currentQuestion = {
          id: Date.now() + i, // New ID for freshly parsed questions!
          content: qContent,
          type: 'MultipleChoice',
          level: qLevel,
          answers: [],
        };
        continue;
      }

      const aMatch = line.match(answerRegex);
      if (aMatch && currentQuestion) {
        const isCorrect = !!aMatch[1];
        const content = aMatch[3] ? aMatch[3].trim() : '';
        currentQuestion.answers.push({
          id: Date.now() + i * 10,
          content: content,
          is_correct: isCorrect,
        });
        continue;
      }

      if (currentQuestion) {
        if (currentQuestion.answers.length === 0) {
          currentQuestion.content += (currentQuestion.content ? '\n' : '') + line;
        } else {
          currentQuestion.answers[currentQuestion.answers.length - 1].content += '\n' + line;
        }
      }
    }

    if (currentQuestion) {
      newQuestions.push(currentQuestion);
    }

    newQuestions.forEach(q => {
      if (q.answers.length === 0) {
        q.type = 'Essay';
      }
    });

    if (newQuestions.length === 0) {
      toast.error('Không tìm thấy câu hỏi nào! Vui lòng kiểm tra lại định dạng (Câu 1: ...)');
    } else {
      setQuestions([...questions, ...newQuestions]);
      toast.success(`Đã nhận diện thành công ${newQuestions.length} câu hỏi`);
      setRawText('');
    }
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const addQuestion = (type) => {
    const newQuestion = {
      id: Date.now(), // New ID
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

  const removeQuestion = (qId) => {
    setQuestions(questions.filter((q) => q.id !== qId));
  };

  const updateQuestion = (qId, field, value) => {
    setQuestions(questions.map((q) => (q.id === qId ? { ...q, [field]: value } : q)));
  };

  const updateAnswer = (qId, aId, field, value) => {
    setQuestions(questions.map((q) => {
      if (q.id === qId) {
        let updatedAnswers = q.answers.map((a) => (a.id === aId ? { ...a, [field]: value } : a));
        if (field === 'is_correct' && value === true) {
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

  const handleSubmit = async (isPublish = false) => {
    if (!validateForm()) return;
    
    if (questions.length === 0) {
      toast.error('Đề thi phải có ít nhất 1 câu hỏi');
      return;
    }

    // Validate
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.content.trim()) {
        toast.error(`Câu ${i + 1} chưa có nội dung`);
        return;
      }
      if (q.type === 'MultipleChoice') {
        const hasCorrect = q.answers.some(a => a.is_correct || a.isCorrect);
        if (!hasCorrect) {
          toast.error(`Câu ${i + 1} chưa chọn đáp án đúng`);
          return;
        }
        for (let j = 0; j < q.answers.length; j++) {
          if (!q.answers[j].content.trim()) {
            toast.error(`Câu ${i + 1} có đáp án trống`);
            return;
          }
        }
      }
    }

    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        subject: formData.subject,
        duration: parseInt(formData.duration),
        manualQuestions: questions.map(q => ({
          id: typeof q.id === 'string' || q.id > 1000000000000 ? null : q.id, // Only send valid DB IDs, drop generated Date.now()
          content: q.content,
          type: q.type,
          level: q.level,
          answers: q.answers.map(a => ({ 
             id: typeof a.id === 'string' || a.id > 1000000000000 ? null : a.id,
             content: a.content, 
             is_correct: a.is_correct || a.isCorrect 
          })) 
        }))
      };
      await examService.update(id, payload);
      if (isPublish) {
         await examService.publish(id);
         toast.success('Cập nhật và Xuất bản đề thi thành công!');
      } else {
         toast.success('Cập nhật đề thi thành công!');
      }
      navigate('/teacher/exams/create');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi cập nhật đề thi');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="flex flex-col items-center">
          <box-icon name='loader-alt' animation='spin' color='#155AFA' size='40px'></box-icon>
          <p className="mt-4 font-semibold text-slate-500">Đang tải đề thi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl p-6 font-sans">
      <div className="mb-6 flex items-center justify-between max-md:flex-col">
        <div className="max-md:w-full flex items-center gap-4">
          <button onClick={() => navigate('/teacher/exams/create')} className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200 hover:bg-slate-50 transition-colors">
            <box-icon name='arrow-back' color='#64748B'></box-icon>
          </button>
          <div>
            <h1 className="text-[24px] font-bold tracking-tight text-slate-800">Chỉnh sửa đề thi</h1>
            <p className="mt-1 text-sm text-slate-500">Cập nhật thông tin và câu hỏi</p>
          </div>
        </div>
        <div className="max-md:mt-[10px] max-md:w-full flex items-center gap-3">
          <button
            onClick={() => handleSubmit(false)}
            disabled={loading}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-500 max-md:px-3 px-6 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-50"
          >
            {loading ? <box-icon name='loader-alt' animation='spin' color='#ffffff'></box-icon> : <box-icon name='save' color="#ffffff" size="20px"></box-icon>}
            Lưu thay đổi
          </button>
          <button
            onClick={() => setIsPublishModalOpen(true)}
            disabled={loading}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-amber-500 max-md:px-4  px-6 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-50"
          >
            <box-icon name='cloud-upload' color="#ffffff" size="20px"></box-icon>
            Lưu & Xuất bản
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
          
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4">Thêm câu hỏi</h3>
            <div className="space-y-3">
              <button type="button" onClick={() => addQuestion('MultipleChoice')} className="w-full flex items-center justify-center gap-2 rounded-lg border border-[#155AFA] bg-blue-50/50 px-4 py-2.5 text-[14px] font-semibold text-[#155AFA] hover:bg-blue-50 transition">
                <box-icon name='plus-circle' color='#155AFA' size='18px'></box-icon> Trắc nghiệm mới
              </button>
              <button type="button" onClick={() => addQuestion('Essay')} className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-[14px] font-semibold text-slate-600 hover:bg-slate-100 transition">
                <box-icon name='plus-circle' color='#475569' size='18px'></box-icon> Tự luận mới
              </button>
            </div>
          </div>
        </div>

        {/* Right Col: Questions */}
        <div className="lg:col-span-2 space-y-4">

          <div className="bg-white p-5 rounded-2xl border border-[#E9ECFB] shadow-sm relative group mb-6">
            <h3 className="font-bold text-[#155AFA] mb-2 flex items-center gap-2">
              <box-icon name='scan' color='#155AFA' size='20px'></box-icon>
              Bổ sung nhanh
            </h3>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-slate-200 p-4 text-[14px] focus:border-[#155AFA] focus:outline-none focus:ring-1 focus:ring-[#155AFA] resize-none font-mono bg-slate-50 leading-relaxed"
              placeholder="Câu 1 (Vận dụng): Copy thêm các câu hỏi mới vào đây nếu muốn thêm..."
            />
            <div className="mt-4 flex justify-end">
               <button
                  type="button"
                  onClick={handleParseQuestions}
                  className="flex items-center gap-2 rounded-lg bg-[#155AFA] px-6 py-2.5 text-[14px] font-bold text-white transition hover:bg-blue-700 shadow-sm"
                >
                  <box-icon name='check-double' color='#ffffff' size='18px'></box-icon>
                  Nhận diện câu hỏi bổ sung
                </button>
            </div>
          </div>

          <h3 className="font-bold text-slate-800 text-[18px]">Danh sách câu hỏi ({questions.length})</h3>

          {questions.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 border-dashed flex flex-col items-center justify-center text-center">
              <p className="text-sm text-slate-500">Chưa có câu hỏi nào trong đề thi.</p>
            </div>
          ) : (
            questions.map((q, idx) => (
              <div key={q.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative group">
                <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button type="button" onClick={() => removeQuestion(q.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg flex items-center">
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
                  <span className={`px-2.5 py-1 rounded-md text-[12px] font-bold ${q.type === 'MultipleChoice' ? 'bg-purple-50 text-purple-600' : 'bg-orange-50 text-orange-600'}`}>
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
                        <div key={ans.id} className={`flex items-center gap-3 p-3 rounded-lg border ${(ans.is_correct || ans.isCorrect) ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200'}`}>
                          <input 
                            type="radio" 
                            name={`correct-${q.id}`} 
                            checked={ans.is_correct === true || ans.isCorrect === true || ans.is_correct === 1 || ans.isCorrect === 1}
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
    </div>
  );
};

export default EditExamPage;
