import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { questionService, examService } from "../../services";
import ConfirmPublishModal from './ConfirmPublishModal';
import ViewExamModal from './ViewExamModal';

const CreateExamModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    duration: 45,
  });

  const [questions, setQuestions] = useState([]);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      fetchQuestions();
      setFormData({ title: "", subject: "", duration: 45 });
      setSelectedQuestionIds(new Set());
    }
  }, [isOpen]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await questionService.getAll();
      setQuestions(res.data.data || []);
    } catch (err) {
      toast.error("Lỗi khi tải ngân hàng câu hỏi");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const handleToggleQuestion = (id) => {
    const newSet = new Set(selectedQuestionIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedQuestionIds(newSet);
  };

  const handleSelectAll = () => {
    if (selectedQuestionIds.size === questions.length) {
      setSelectedQuestionIds(new Set());
    } else {
      setSelectedQuestionIds(new Set(questions.map((q) => q.id)));
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault?.();
    let newErrors = {};

    if (!formData.title.trim()) newErrors.title = "Tên đề thi bắt buộc";
    if (!formData.subject.trim()) newErrors.subject = "Môn học bắt buộc";
    if (formData.duration <= 0) newErrors.duration = "Thời gian thi phải lớn hơn 0";
    if (selectedQuestionIds.size === 0) newErrors.questions = "Vui lòng chọn ít nhất 1 câu hỏi";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      if (newErrors.questions) toast.error(newErrors.questions);
      return false;
    }

    const payload = {
      ...formData,
      questions: Array.from(selectedQuestionIds),
    };
    return payload; 
  };

  const submitDraft = (e) => {
     const payload = handleSubmit(e);
     if (payload) onSubmit(payload, false);
  }

  const handlePreview = async () => {
    const payload = handleSubmit({ preventDefault: () => {} });
    if (!payload) return;
    
    setPreviewing(true);
    try {
      const res = await examService.previewBank(payload);
      setPreviewData(res.data.data);
      setIsPreviewOpen(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi xem trước');
    } finally {
      setPreviewing(false);
    }
  };

  const selectedCount = selectedQuestionIds.size;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity">
      <div
        className="w-full max-w-5xl h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden font-sans"
      >
        {/* Header */}
        <div className="border-b border-slate-100 bg-white shrink-0 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-[20px] font-bold text-slate-800">
              Tạo đề thi mới
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Lựa chọn câu hỏi từ Ngân hàng để đưa vào đề thi
            </p>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
          >
            <box-icon name="x" size="24px" color="currentColor"></box-icon>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row bg-slate-50/50">
          {/* Left panel: Info */}
          <div className="w-full md:w-[350px] border-r border-slate-100 bg-white px-6 py-3 shrink-0">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <box-icon
                name="info-circle"
                color="#155AFA"
                size="20px"
              ></box-icon>{" "}
              Thông tin chung
            </h3>
            <div className="space-y-1.5">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  Tên đề thi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`w-full rounded-lg border py-2.5 px-3 text-[14px] focus:outline-none ${errors.title ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                  placeholder="VD: Kiểm tra Giữa Kì 1..."
                />
                {errors.title && <p className="text-[12px] text-red-500 mt-1">{errors.title}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  Môn học <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className={`w-full rounded-lg border py-2.5 px-3 text-[14px] focus:outline-none ${errors.subject ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                  placeholder="VD: Toán học..."
                />
                {errors.subject && <p className="text-[12px] text-red-500 mt-1">{errors.subject}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  Thời gian làm bài (Phút){" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className={`w-full rounded-lg border py-2.5 px-3 text-[14px] focus:outline-none ${errors.duration ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                />
                {errors.duration && <p className="text-[12px] text-red-500 mt-1">{errors.duration}</p>}
              </div>

              <div className=" mt-4 rounded-xl bg-[#F4F7FF] px-4 py-2 border border-[#E9ECFB]">
                <h4 className="font-bold text-[#155AFA] mb-1">
                  Tóm tắt cấu trúc
                </h4>
                <div className="flex items-center justify-between">
                  <div className=" text-[14px] text-slate-600 flex gap-5">
                    <span>Tổng số câu:</span>{" "}
                    <span className="font-bold text-slate-800">
                      {selectedCount}
                    </span>
                  </div>
                  <div className="mt-1 text-[14px] text-slate-600 flex gap-5">
                    <span>Thang điểm:</span>{" "}
                    <span className="font-bold text-slate-800">10 điểm</span>
                  </div>

                  <div className=" text-[13px] text-slate-500 italic">
                    (Mỗi câu ~{(10 / (selectedCount || 1)).toFixed(2)} điểm)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Questions selection */}
          <div className="flex-1 flex flex-col">
            <div className="px-6 pb-4 border-b border-slate-100 bg-white flex justify-between items-center shrink-0">
              <h3 className="font-bold text-slate-800">
                Chọn câu hỏi từ Ngân Hàng
              </h3>
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-sm font-semibold text-[#155AFA] hover:text-blue-700 hover:underline"
              >
                {selectedQuestionIds.size === questions.length &&
                questions.length > 0
                  ? "Bỏ chọn tất cả"
                  : "Chọn tất cả"}
              </button>
            </div>

            <div className="h-[300px] overflow-y-auto px-4 py-2 space-y-3">
              {loading ? (
                <div className="py-10 text-center text-slate-500">
                  <box-icon
                    name="loader-alt"
                    animation="spin"
                    color="#A0AAB4"
                    size="32px"
                  ></box-icon>
                </div>
              ) : questions.length === 0 ? (
                <div className="text-center text-slate-500 py-10">
                  Ngân hàng câu hỏi trống. Vui lòng tạo câu hỏi thông qua mục
                  Ngân hàng câu hỏi trước.
                </div>
              ) : (
                questions.map((q, idx) => (
                  <div
                    key={q.id}
                    onClick={() => handleToggleQuestion(q.id)}
                    className={`flex gap-4 items-start px-3 py-2 rounded-lg border cursor-pointer transition-all ${selectedQuestionIds.has(q.id) ? "border-[#155AFA] bg-blue-50/30 shadow-md ring-1 ring-[#155AFA]" : "border-slate-200 bg-white hover:border-blue-200 hover:shadow-sm"}`}
                  >
                    <div className="pt-0.5">
                      <div
                        className={`h-5 w-5 rounded flex items-center justify-center border-2 transition-colors ${selectedQuestionIds.has(q.id) ? "bg-[#155AFA] border-[#155AFA]" : "border-slate-300"}`}
                      >
                        {selectedQuestionIds.has(q.id) && (
                          <box-icon
                            name="check"
                            color="#ffffff"
                            size="18px"
                          ></box-icon>
                        )}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex gap-2 items-center mb-1.5 flex-wrap">
                        <span className="font-bold text-slate-700 text-[14px]">
                          Câu {idx + 1}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-500">
                          {q.subject}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-orange-50 text-orange-600">
                          {q.level}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-600">
                          {q.type === "MultipleChoice"
                            ? "Trắc nghiệm"
                            : "Tự luận"}
                        </span>
                      </div>
                      <p className="text-[14px] text-slate-800 line-clamp-2 leading-relaxed">
                        {q.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-white shrink-0 px-6 py-4 flex justify-end gap-3 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-6 py-2.5 text-[14px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={handlePreview}
            disabled={previewing}
            className="flex items-center gap-2 rounded-lg bg-indigo-50 px-6 py-2.5 text-[14px] font-bold text-indigo-600 shadow-sm hover:bg-indigo-100 transition-all focus:ring-4 focus:ring-indigo-50"
          >
            {previewing ? <box-icon name='loader-alt' animation='spin' color='#4f46e5' size='18px'></box-icon> : <box-icon name='show' color='#4f46e5' size='18px'></box-icon>}
            Xem trước
          </button>
          <button
            type="button"
            onClick={submitDraft}
            className="rounded-lg bg-[#155AFA] px-6 py-2.5 text-[14px] font-bold text-white shadow-sm hover:bg-blue-700 transition-all focus:ring-4 focus:ring-blue-100"
          >
            Lưu đề thi ({selectedCount} câu)
          </button>
          <button
            type="button"
            onClick={() => setIsPublishModalOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-2.5 text-[14px] font-bold text-white shadow-sm hover:bg-amber-600 transition-all focus:ring-4 focus:ring-amber-100"
          >
            <box-icon name='cloud-upload' color="#ffffff" size="18px"></box-icon>
            Lưu & Xuất bản ({selectedCount})
          </button>
        </div>
      </div>

      <ConfirmPublishModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onConfirm={(e) => {
           const payload = handleSubmit(e || { preventDefault: () => {} });
           if(payload) onSubmit(payload, true);
        }}
      />
      <ViewExamModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        initialData={previewData}
      />
    </div>
  );
};

export default CreateExamModal;
