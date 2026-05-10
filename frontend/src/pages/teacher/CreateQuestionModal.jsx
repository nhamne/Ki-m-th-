import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CreateQuestionModal = ({ isOpen, onClose, onSubmit, subjects }) => {
  const [activeTab, setActiveTab] = useState('manual');
  const [rawText, setRawText] = useState('');
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    type: 'MultipleChoice',
    level: 'Nhận biết',
    subject: subjects.length > 1 && subjects[1] !== 'Tất cả môn' ? subjects[1] : 'Toán học',
    chapter: '',
    content: ''
  });

  const [answers, setAnswers] = useState([
    { id: 1, content: '', isCorrect: true },
    { id: 2, content: '', isCorrect: false },
    { id: 3, content: '', isCorrect: false },
    { id: 4, content: '', isCorrect: false },
  ]);

  const levels = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];

  useEffect(() => {
    if (!isOpen) {
      setFormData({
        type: 'MultipleChoice',
        level: 'Nhận biết',
        subject: subjects && subjects.length > 1 && subjects[1] !== 'Tất cả môn' ? subjects[1] : 'Toán học',
        chapter: '',
        content: ''
      });
      setAnswers([
        { id: 1, content: '', isCorrect: true },
        { id: 2, content: '', isCorrect: false },
        { id: 3, content: '', isCorrect: false },
        { id: 4, content: '', isCorrect: false },
      ]);
      setRawText('');
      setActiveTab('manual');
      setErrors({});
    }
  }, [isOpen, subjects]);

  if (!isOpen) return null;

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
    if (answers.find(a => a.id === id)?.isCorrect) {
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

  const handleRawTextChange = (e) => {
    setRawText(e.target.value);
    if (errors.rawText) setErrors(prev => ({ ...prev, rawText: null }));
  };

  const parseRawText = (text) => {
    if (!text.trim()) return [];
    const lines = text.split('\n');
    let currentQuestion = null;
    const questions = [];

    const questionRegex = /^(?:Câu|Bài)\s*(\d+)(.*?)[.:]\s*(.*)/i;
    const answerRegex = /^(\*)?\s*([A-Za-z])\s*[.:)]\s*(.*)/i;
    const levelPattern = /[\(\[\<](Nhận biết|Thông hiểu|Vận dụng cao|Vận dụng)[\)\]\>]/i;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();
      if (!line) continue;

      const qMatch = line.match(questionRegex);
      if (qMatch) {
        if (currentQuestion) {
          questions.push(currentQuestion);
        }
        
        let tagPart = qMatch[2] || '';
        let qContent = qMatch[3] ? qMatch[3].trim() : '';
        let qLevel = null;
        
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
          content: qContent,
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
          content: content,
          isCorrect: isCorrect,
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
      questions.push(currentQuestion);
    }
    
    // KHÔNG tự động set đáp án A = đúng nữa — để validation bắt lỗi

    return questions;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let newErrors = {};

    if (!formData.subject.trim()) newErrors.subject = "Vui lòng chọn hoặc nhập môn học";
    if (!formData.chapter.trim()) newErrors.chapter = "Vui lòng nhập chương / bài học";

    if (activeTab === 'manual') {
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

      onSubmit([payload]); // Array wrapping for common logic

    } else {
      if (!rawText.trim()) newErrors.rawText = "Vui lòng nhập văn bản hoặc dán câu hỏi";

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      const parsedQuestions = parseRawText(rawText);
      if (parsedQuestions.length === 0) {
        toast.error('Không nhận diện được câu hỏi nào. Đảm bảo đúng định dạng "Câu X:"');
        return;
      }

      // Validate từng câu sau khi parse
      for (let i = 0; i < parsedQuestions.length; i++) {
        const q = parsedQuestions[i];
        const qLabel = `Câu ${i + 1}`;

        // 1. Nội dung không được rỗng
        if (!q.content || !q.content.trim()) {
          toast.error(`${qLabel}: Thiếu nội dung câu hỏi! Phải có nội dung sau dấu hai chấm, ví dụ: "Câu ${i + 1}: <nội dung>"`);
          return;
        }

        // 2. Nếu có đáp án (trắc nghiệm) thì phải có đúng 1 đáp án dấu *
        if (q.answers.length > 0) {
          const correctCount = q.answers.filter(a => a.isCorrect).length;
          if (correctCount === 0) {
            toast.error(`${qLabel} (Trắc nghiệm): Chưa có đáp án đúng! Thêm dấu * trước đáp án đúng, ví dụ: "*A. Nội dung đáp án đúng"`);
            return;
          }
          if (correctCount > 1) {
            toast.error(`${qLabel} (Trắc nghiệm): Có ${correctCount} đáp án dấu * — chỉ được 1 đáp án đúng.`);
            return;
          }
        }
      }

      const payloads = parsedQuestions.map(q => {
        const type = q.answers.length > 0 ? 'MultipleChoice' : 'Essay';
        return {
          ...formData, // uses shared subject, level, chapter
          level: q.level || formData.level,
          type: type,
          content: q.content,
          answers: type === 'MultipleChoice' ? q.answers : []
        };
      });

      onSubmit(payloads);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden font-sans">

        {/* Header with Tabs */}
        <div className="border-b border-slate-100 bg-white shrink-0">
          <div className="px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-[20px] font-bold text-slate-800">Thêm mới câu hỏi</h2>
              <p className="text-sm text-slate-500 mt-1">Tạo câu hỏi trắc nghiệm hoặc thủ công vào ngân hàng dữ liệu</p>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <box-icon name="x" size="24px" color="currentColor"></box-icon>
            </button>
          </div>
          <div className="px-6 flex gap-6 mt-2">
            <button
              className={`pb-3 text-[14px] font-bold border-b-2 transition-colors ${activeTab === 'manual' ? 'border-[#155AFA] text-[#155AFA]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
              onClick={() => setActiveTab('manual')}
            >
              Tạo thủ công (1 câu)
            </button>
            <button
              className={`pb-3 text-[14px] font-bold border-b-2 transition-colors ${activeTab === 'text' ? 'border-[#155AFA] text-[#155AFA]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
              onClick={() => setActiveTab('text')}
            >
              Nhập từ văn bản (Hàng loạt)
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          <form id="question-form" onSubmit={handleSubmit} className="space-y-6">

            {/* Thuộc tính chung (Môn học, Chương, Mức độ, v.v) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Môn học <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    list="subject-list"
                    className={`w-full rounded-lg border bg-slate-50 py-2.5 px-3 text-[14px] text-slate-800 focus:bg-white focus:outline-none ${errors.subject ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                    placeholder="Nhập môn học..."
                  />
                  {errors.subject && <p className="mt-1 text-[12px] text-red-500">{errors.subject}</p>}
                  <datalist id="subject-list">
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
                  <label className="text-sm font-semibold text-slate-700">Mức độ (khuyến nghị cho hàng loạt) <span className="text-red-500">*</span></label>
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

            {/* TAB CONTENT: KÊNH TẠO THỦ CÔNG */}
            {activeTab === 'manual' && (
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
                                name="correct_answer"
                                checked={ans.isCorrect}
                                onChange={() => handleCorrectAnswerSelect(ans.id)}
                                className="peer h-5 w-5 cursor-pointer appearance-none rounded-full border-2 border-slate-300 checked:border-green-500 transition-all"
                              />
                              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-green-500 opacity-0 transition-opacity peer-checked:opacity-100 flex items-center justify-center">
                                <box-icon name="check-circle" type="solid" size="22px" color="currentColor"></box-icon>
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
            )}

            {/* TAB CONTENT: KÊNH NHẬP TỪ VĂN BẢN */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl">
                  <h4 className="flex items-center gap-2 text-[14px] font-bold text-orange-800 mb-2">
                    <box-icon name="info-circle" solid color="#9a3412" size="20px"></box-icon> Hướng dẫn định dạng
                  </h4>
                  <ul className="text-[13px] text-orange-800 space-y-1 list-disc list-inside">
                    <li>Bắt đầu câu hỏi bằng <b>Câu 1:</b> , <b>Câu 2:</b> ...</li>
                    <li>Có thể kèm mức độ trong ngoặc: <b>Câu 1 (Vận dụng cao):</b>, hoặc <b>Câu 1: [Nhận biết]</b> ...</li>
                    <li>Các đáp án trắc nghiệm bắt đầu bằng <b>A.</b>, <b>B.</b>, <b>C.</b>, <b>D.</b></li>
                    <li>Đáp án đúng thêm dấu sao <b>*</b> phía trước. Ví dụ: <b>*B. Hà Nội</b></li>
                    <li>Không có đáp án A, B, C, D đi kèm, hệ thống sẽ tự coi đó là <b>Câu tự luận</b></li>
                  </ul>
                </div>

                <div className=" space-y-1.5 focus-within:ring-2 focus-within:ring-[#155AFA] rounded-xl overflow-hidden shadow-sm">
                  <div className="flex bg-gray-200 text-slate-800 text-xs py-2 px-4 shadow-inner border-b border-slate-400">
                    Khu vực dán Text (Terminal-style)
                  </div>
                  <textarea
                    value={rawText}
                    onChange={handleRawTextChange}
                    rows="15"
                    className={`w-full font-mono text-sm leading-relaxed border bg-white/20 text-slate-900 py-3 px-4 placeholder-gray focus:outline-none resize-y ${errors.rawText ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' : 'border-transparent text-slate-900'}`}
                    placeholder={`Câu 1: Thủ đô của Việt Nam là gì?\nA. Đà Nẵng\n*B. Hà Nội\nC. Hồ Chí Minh\nD. Vũng Tàu\n\nCâu 2: Năm 1010, Lý Thái Tổ dời đô về đâu?\nA. Hoa Lư\nB. Cổ Loa\n*C. Thăng Long\n\nCâu 3: Phân tích nguyên nhân chiến tranh thế giới thứ nhất?`}
                  ></textarea>
                  {errors.rawText && <p className="px-4 pb-2 text-[12px] text-red-500 bg-white">{errors.rawText}</p>}
                </div>
              </div>
            )}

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
            form="question-form"
            type="submit"
            className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 px-8 py-2.5 text-[14px] font-bold text-white shadow-sm transition hover:from-blue-600 hover:to-purple-600 focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {activeTab === 'manual' ? 'Lưu 1 câu hỏi' : 'Trích xuất & Lưu hàng loạt'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateQuestionModal;
