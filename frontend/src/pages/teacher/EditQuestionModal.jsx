import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const EditQuestionModal = ({ isOpen, onClose, onSubmit, question, subjects }) => {
  const [formData, setFormData] = useState({
    type: 'MultipleChoice',
    level: 'Nhận biết',
    subject: '',
    chapter: '',
    content: ''
  });

  const [answers, setAnswers] = useState([]);
  const [errors, setErrors] = useState({});

  const levels = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];

  useEffect(() => {
    if (question && isOpen) {
      setFormData({
        type: question.type || 'MultipleChoice',
        level: question.level || 'Nhận biết',
        subject: question.subject || '',
        chapter: question.chapter || '',
        content: question.content || ''
      });
      // Parse answers if exists
      if (question.answers && question.answers.length > 0) {
        setAnswers(question.answers.map(a => ({
          ...a,
          id: a.id || Date.now() + Math.random() // Ensure unique ID for rendering if missing
        })));
      } else {
        setAnswers([]);
      }
      setErrors({});
    }
  }, [question, isOpen]);

  if (!isOpen || !question) return null;

  const handleAddAnswer = () => {
    setAnswers([
      ...answers,
      { id: Date.now(), content: '', isCorrect: false }
    ]);
  };

  const handleRemoveAnswer = (id) => {
    if (answers.length <= 2) {
      toast.error('Cần ít nhất 2 đáp án cho câu hỏi trắc nghiệm');
      return;
    }
    const newAnswers = answers.filter(a => a.id !== id);
    if (answers.find(a => a.id === id)?.isCorrect && newAnswers.length > 0) {
      newAnswers[0].isCorrect = true;
    }
    setAnswers(newAnswers);
  };

  const handleCorrectAnswerSelect = (id) => {
    setAnswers(answers.map(a => ({
      ...a,
      isCorrect: a.id === id
    })));
  };

  const handleAnswerChange = (id, newContent) => {
    setAnswers(answers.map(a => 
      a.id === id ? { ...a, content: newContent } : a
    ));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let newErrors = {};

    if (!formData.subject.trim()) newErrors.subject = "Vui lòng chọn hoặc nhập môn học";
    if (!formData.chapter.trim()) newErrors.chapter = "Vui lòng nhập chương / bài học";
    if (!formData.content.trim()) newErrors.content = "Vui lòng nhập nội dung câu hỏi";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = { ...formData };

    if (formData.type === 'MultipleChoice') {
      const validAnswers = answers.filter(a => a.content.trim() !== '');
      if (validAnswers.length < 2) {
        toast.error('Cần ít nhất 2 đáp án (có nội dung)');
        return;
      }
      if (!validAnswers.some(a => a.isCorrect)) {
        toast.error('Vui lòng chọn ít nhất 1 đáp án đúng');
        return;
      }
      payload.answers = validAnswers.map(({ content, isCorrect }) => ({ content, isCorrect }));
    } else {
      payload.answers = [];
    }

    onSubmit(question.id, payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden font-sans">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div>
            <h2 className="text-[20px] font-bold text-slate-800">Chỉnh sửa câu hỏi</h2>
            <p className="text-sm text-slate-500 mt-1">Cập nhật thông tin chi tiết</p>
          </div>
          <button 
            onClick={onClose}
            className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <box-icon name="x" size="24px" color="currentColor"></box-icon>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          <form id="edit-question-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Môn học <span className="text-red-500">*</span></label>
                  <input 
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    list="edit-subject-list"
                    className={`w-full rounded-lg border bg-slate-50 py-2.5 px-3 text-[14px] text-slate-800 focus:bg-white focus:outline-none ${errors.subject ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                    placeholder="Nhập môn học..."
                  />
                  {errors.subject && <p className="mt-1 text-[12px] text-red-500">{errors.subject}</p>}
                  <datalist id="edit-subject-list">
                    {subjects.filter(s => s !== 'Tất cả môn').map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Chương / Bài <span className="text-red-500">*</span></label>
                  <input 
                    type="text"
                    name="chapter"
                    value={formData.chapter}
                    onChange={handleChange}
                    className={`w-full rounded-lg border bg-slate-50 py-2.5 px-3 text-[14px] text-slate-800 focus:bg-white focus:outline-none ${errors.chapter ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                    placeholder="Nhập tên chương hoặc bài học..."
                  />
                  {errors.chapter && <p className="mt-1 text-[12px] text-red-500">{errors.chapter}</p>}
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Mức độ <span className="text-red-500">*</span></label>
                  <select 
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3 text-[14px] font-medium text-slate-700 outline-none hover:bg-slate-100 focus:border-[#155AFA] focus:bg-white"
                  >
                    {levels.map(l => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 flex justify-between">
                  <span>Nội dung câu hỏi <span className="text-red-500">*</span></span>
                </label>
                <textarea 
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  rows="4"
                  className={`w-full rounded-lg border bg-white py-3 px-4 text-[15px] leading-relaxed text-slate-800 placeholder-[#A0AAB4] focus:outline-none resize-none ${errors.content ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-200 focus:border-[#155AFA] focus:ring-1 focus:ring-[#155AFA]'}`}
                  placeholder="Nhập nội dung câu hỏi tại đây..."
                ></textarea>
                {errors.content && <p className="mt-1 text-[12px] text-red-500">{errors.content}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Loại câu hỏi</label>
                <select 
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full md:w-1/3 rounded-lg border border-slate-200 bg-white py-2.5 px-3 text-[14px] font-medium text-slate-700 outline-none hover:bg-slate-50 focus:border-[#155AFA]"
                >
                  <option value="MultipleChoice">Trắc nghiệm</option>
                  <option value="Essay">Tự luận</option>
                </select>
              </div>

              {formData.type === 'MultipleChoice' && (
                <div className="space-y-3 pt-2 border-t border-slate-200 border-dashed">
                  <div className="flex items-center justify-between">
                    <label className="text-[15px] font-bold text-slate-800">Danh sách đáp án <span className="text-red-500">*</span></label>
                    <button 
                      type="button" 
                      onClick={handleAddAnswer}
                      className="flex items-center gap-1.5 text-[13px] font-semibold text-[#155AFA] hover:text-blue-700 transition lg:px-4 lg:py-1.5 lg:bg-blue-50 lg:rounded-md"
                    >
                      <box-icon name="plus" size="16px" color="currentColor"></box-icon>
                      Thêm đáp án
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {answers.map((ans, idx) => (
                      <div key={ans.id} className={`flex gap-3 items-start p-4 rounded-xl border ${ans.isCorrect ? 'border-green-400 bg-green-50/30' : 'border-slate-200 bg-white'} transition-colors`}>
                        <div className="flex flex-col items-center gap-2 shrink-0 pt-2">
                          <label className="relative flex cursor-pointer items-center rounded-full p-1" title="Đánh dấu đáp án đúng">
                            <input 
                              type="radio" 
                              name={`edit_correct_answer_${question.id}`} 
                              checked={ans.isCorrect} 
                              onChange={() => handleCorrectAnswerSelect(ans.id)}
                              className="peer h-5 w-5 cursor-pointer appearance-none rounded-full border-2 border-slate-300 checked:border-green-500 transition-all"
                            />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-green-500 opacity-0 transition-opacity peer-checked:opacity-100 flex items-center justify-center">
                              <box-icon name="check-circle" type="solid" size="20px" color="currentColor"></box-icon>
                            </div>
                          </label>
                          <span className="text-xs font-semibold text-slate-500">{String.fromCharCode(65 + idx)}</span>
                        </div>
                        
                        <div className="flex-1">
                          <textarea
                            value={ans.content}
                            onChange={(e) => handleAnswerChange(ans.id, e.target.value)}
                            rows="2"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3 text-[14px] leading-relaxed text-slate-800 focus:border-[#155AFA] focus:bg-white focus:outline-none resize-none"
                            placeholder={`Nhập đáp án ${String.fromCharCode(65 + idx)}...`}
                          ></textarea>
                        </div>

                        <button 
                          type="button"
                          onClick={() => handleRemoveAnswer(ans.id)}
                          className="h-8 w-8 shrink-0 flex items-center justify-center rounded-md bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors mt-2"
                          title="Xóa đáp án"
                        >
                          <box-icon name="trash" size="18px" color="currentColor"></box-icon>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-white shrink-0 flex justify-end gap-3 rounded-bl-2xl rounded-br-2xl">
          <button 
            type="button"
            onClick={onClose}
            className="rounded-lg px-6 py-2.5 text-[14px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Hủy bỏ
          </button>
          <button 
            form="edit-question-form"
            type="submit"
            className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 px-8 py-2.5 text-[14px] font-bold text-white shadow-sm transition hover:from-blue-600 hover:to-purple-600"
          >
            Lưu thay đổi
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditQuestionModal;
