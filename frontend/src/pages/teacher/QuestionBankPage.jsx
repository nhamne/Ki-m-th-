import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { questionService } from '../../services';
import CreateQuestionModal from './CreateQuestionModal';
import EditQuestionModal from './EditQuestionModal';
import DeleteConfirmModal from './DeleteConfirmModal';

const QuestionBankPage = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingQuestionId, setDeletingQuestionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [expandedQuestions, setExpandedQuestions] = useState(new Set());

  const handleCreateQuestion = async (payloads) => {
    try {
      const payloadsArray = Array.isArray(payloads) ? payloads : [payloads];
      const resList = await Promise.all(payloadsArray.map(p => questionService.create(p)));
      const newQuestions = resList.map(r => r.data.data);

      toast.success(`Đã thêm thành công ${newQuestions.length} câu hỏi`);
      setIsCreateModalOpen(false);
      setQuestions(prev => [...newQuestions, ...prev]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi tạo câu hỏi');
    }
  };

  const handleUpdateQuestion = async (id, payload) => {
    try {
      const res = await questionService.update(id, payload);
      toast.success('Cập nhật câu hỏi thành công');
      setIsEditModalOpen(false);
      setEditingQuestion(null);
      setQuestions(questions.map(q => q.id === id ? res.data.data : q));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi cập nhật câu hỏi');
    }
  };

  const confirmDelete = (id) => {
    setDeletingQuestionId(id);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteQuestion = async () => {
    if (!deletingQuestionId) return;
    try {
      await questionService.delete(deletingQuestionId);
      toast.success('Xóa câu hỏi thành công');
      setQuestions(questions.filter(q => q.id !== deletingQuestionId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi xóa câu hỏi');
    } finally {
      setIsDeleteModalOpen(false);
      setDeletingQuestionId(null);
    }
  };

  const toggleExpand = (id) => {
    setExpandedQuestions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('Tất cả môn');
  const [selectedLevel, setSelectedLevel] = useState('Tất cả mức độ');

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await questionService.getAll();
        setQuestions(res.data.data);
      } catch (err) {
        toast.error('Lỗi khi tải ngân hàng câu hỏi');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  // Compute unique subjects and levels for filters
  const subjects = ['Tất cả môn', ...new Set(questions.map((q) => q.subject))].filter(Boolean);
  const levels = ['Tất cả mức độ', 'Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];

  const filteredQuestions = questions.filter((q) => {
    const matchSearch = q.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchSubject = selectedSubject === 'Tất cả môn' || q.subject === selectedSubject;
    const matchLevel = selectedLevel === 'Tất cả mức độ' || q.level === selectedLevel;
    return matchSearch && matchSubject && matchLevel;
  });

  return (
    <div className="mx-auto w-full p-6 font-sans">
      <div className="mb-6 flex items-center justify-between max-md:flex-col">
        <div className='max-md:w-full'>
          <h1 className="text-[24px] font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">Ngân hàng câu hỏi</h1>
          <p className="mt-1 text-sm text-slate-500">Quản lý kho câu hỏi trắc nghiệm và tự luận của bạn</p>
        </div>
        <button
          className="max-md:w-full max-md:mt-[10px] flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:from-blue-600 hover:to-purple-600"
          onClick={() => setIsCreateModalOpen(true)}
        >
          <box-icon name="plus" color="#ffffff" size="20px"></box-icon>
          Tạo câu hỏi
        </button>
      </div>

      {/* Azota-style Filter & Search Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[250px]">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <box-icon name="search" color="#A0AAB4" size="20px"></box-icon>
          </div>
          <input
            type="text"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-[14px] text-slate-800 placeholder-[#A0AAB4] focus:border-[#155AFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#155AFA]"
            placeholder="Tìm kiếm câu hỏi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4 max-md:flex-col">
          <select
            className=" min-w-[160px] cursor-pointer rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3 text-[14px] font-medium text-slate-700 outline-none hover:bg-slate-100 focus:border-[#155AFA]"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            className=" min-w-[160px] cursor-pointer rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3 text-[14px] font-medium text-slate-700 outline-none hover:bg-slate-100 focus:border-[#155AFA]"
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
          >
            {levels.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-slate-500 flex flex-col items-center">
            <box-icon name='loader-alt' animation='spin' color='#A0AAB4' size='32px'></box-icon>
            <p className="mt-2 text-sm">Đang tải câu hỏi...</p>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <box-icon name="folder-open" color="#D1D5DB" size="64px"></box-icon>
            <p className="mt-3 text-[16px] font-bold text-slate-700">Không tìm thấy câu hỏi nào</p>
            <p className="mt-1 text-sm text-slate-500">Thử thay đổi bộ lọc hoặc thêm câu hỏi mới.</p>
          </div>
        ) : (
          filteredQuestions.map((q, idx) => (
            <div key={q.id} className="group relative flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md hover:border-[#155AFA]">
              <div className="flex gap-4 cursor-pointer" onClick={() => toggleExpand(q.id)}>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[15px] font-bold text-[#155AFA]">
                  {idx + 1}
                </div>
                <div className="flex-1 pr-32">
                  <p className={`text-[15px] text-slate-800 leading-relaxed font-medium ${expandedQuestions.has(q.id) ? '' : 'line-clamp-2'}`}>
                    {q.content}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[12px] font-semibold text-slate-600">
                      {q.type === 'MultipleChoice' ? 'Trắc nghiệm' : 'Tự luận'}
                    </span>
                    <span className="rounded-md bg-purple-50 px-2 py-1 text-[12px] font-semibold text-purple-600">
                      {q.subject}
                    </span>
                    <span className="rounded-md bg-orange-50 px-2 py-1 text-[12px] font-semibold text-orange-600">
                      {q.level}
                    </span>
                  </div>
                </div>
                <div className="absolute right-5 top-5 flex items-center gap-3 opacity-0 transition-opacity max-md:opacity-100 group-hover:opacity-100">
                  <button
                    className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-50 text-slate-600 hover:bg-slate-200"
                    title={expandedQuestions.has(q.id) ? "Thu gọn" : "Xem chi tiết"}
                    onClick={(e) => { e.stopPropagation(); toggleExpand(q.id); }}
                  >
                    <box-icon name={expandedQuestions.has(q.id) ? "hide" : "show"} color="currentColor" size="18px"></box-icon>
                  </button>
                  <button 
                    className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-50 text-[#155AFA] hover:bg-blue-100" 
                    title="Sửa" 
                    onClick={(e) => { e.stopPropagation(); setEditingQuestion(q); setIsEditModalOpen(true); }}
                  >
                    <box-icon name="edit-alt" color="currentColor" size="18px"></box-icon>
                  </button>
                  <button 
                    className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-50 text-red-500 hover:bg-red-100" 
                    title="Xóa" 
                    onClick={(e) => { e.stopPropagation(); confirmDelete(q.id); }}
                  >
                    <box-icon name="trash" color="currentColor" size="18px"></box-icon>
                  </button>
                </div>
              </div>

              {/* Expanded Details section */}
              {expandedQuestions.has(q.id) && (
                <div className="mt-3 border-t border-slate-100 pt-4 pl-14 cursor-default" onClick={(e) => e.stopPropagation()}>
                  <h4 className="text-[14px] font-semibold text-slate-700 mb-3">Đáp án chi tiết:</h4>
                  {q.answers && q.answers.length > 0 ? (
                    <div className="space-y-2">
                      {q.answers.map((ans, aIdx) => (
                        <div
                          key={ans.id || aIdx}
                          className={`flex items-start gap-3 p-3 rounded-lg border ${ans.isCorrect ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}
                        >
                          <div className={`mt-0.5 flex shrink-0 h-5 w-5 items-center justify-center rounded-full text-[12px] font-bold ${ans.isCorrect ? 'bg-green-500 text-white' : 'bg-slate-300 text-slate-600'}`}>
                            {String.fromCharCode(65 + aIdx)}
                          </div>
                          <div className={`text-[14px] ${ans.isCorrect ? 'text-green-800 font-medium' : 'text-slate-600'}`}>
                            {ans.content}
                          </div>
                          {ans.isCorrect && (
                            <div className="ml-auto flex items-center text-green-500 shrink-0">
                              <box-icon name="check-circle" type="solid" color="currentColor" size="20px"></box-icon>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 rounded-lg text-sm text-slate-500 text-center border border-slate-100">
                      Chưa có đáp án cho câu hỏi này.
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
      <CreateQuestionModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateQuestion}
        subjects={subjects}
      />
      <EditQuestionModal 
        isOpen={isEditModalOpen}
        onClose={() => { setIsEditModalOpen(false); setEditingQuestion(null); }}
        onSubmit={handleUpdateQuestion}
        question={editingQuestion}
        subjects={subjects}
      />
      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setDeletingQuestionId(null); }}
        onConfirm={handleDeleteQuestion}
        itemName="câu hỏi này"
      />
    </div>
  );
};

export default QuestionBankPage;
