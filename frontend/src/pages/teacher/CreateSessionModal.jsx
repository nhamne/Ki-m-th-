import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { classService, sessionService, examService } from '../../services';
import PreviewSessionModal from './PreviewSessionModal';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';

const CreateSessionModal = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [errors, setErrors] = useState({});

  const [createdSessionData, setCreatedSessionData] = useState(null);
  const [showQR, setShowQR] = useState(false);

  const [formData, setFormData] = useState({
    session_name: '',
    exam_id: '',
    class_id: '',
    start_time: '',
    end_time: '',
    password: '',
    shuffle_questions: false,
    shuffle_answers: false,
    anti_cheat: false,
    show_result_after: true,
    answers_visible: true,
    explanations_visible: true,
    notes: ''
  });

  useEffect(() => {
    if (isOpen) {
      setCreatedSessionData(null);
      setShowQR(false);
      fetchFormData();
    } else {
      setFormData({
        session_name: '',
        exam_id: '',
        class_id: '',
        start_time: '',
        end_time: '',
        password: '',
        shuffle_questions: false,
        shuffle_answers: false,
        anti_cheat: false,
        show_result_after: true,
        answers_visible: true,
        explanations_visible: true,
        notes: ''
      });
      setErrors({});
    }
  }, [isOpen]);

  const fetchFormData = async () => {
    setInitLoading(true);
    try {
      const [examRes, classRes] = await Promise.all([
        examService.getMyExams(),
        classService.getAll()
      ]);
      setExams(examRes.data.data.filter(e => e.status === 'Published'));
      setClasses(classRes.data.data);
    } catch (error) {
      toast.error('Lỗi khi tải thông tin tạo ca thi');
    } finally {
      setInitLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    let newErrors = {};

    if (!formData.session_name.trim()) newErrors.session_name = "Tên ca thi bắt buộc";
    if (!formData.exam_id) newErrors.exam_id = "Đề thi bắt buộc";
    if (!formData.class_id) newErrors.class_id = "Lớp học bắt buộc";
    if (!formData.start_time) newErrors.start_time = "Giờ bắt đầu bắt buộc";
    if (!formData.end_time) newErrors.end_time = "Giờ kết thúc bắt buộc";
    
    // Allow up to 2 minutes in the past to account for typing delays
    const now = new Date();
    now.setMinutes(now.getMinutes() - 2);

    if (formData.start_time && new Date(formData.start_time) < now) {
      newErrors.start_time = "Giờ bắt đầu không được nằm trong quá khứ";
    }

    if (formData.end_time && new Date(formData.end_time) < now) {
      newErrors.end_time = "Giờ kết thúc không được nằm trong quá khứ";
    }

    if (formData.start_time && formData.end_time) {
      const sTime = new Date(formData.start_time);
      const eTime = new Date(formData.end_time);
      if (sTime >= eTime) {
        newErrors.end_time = "Giờ kết thúc phải lớn hơn giờ bắt đầu";
      } else {
        const selectedExam = exams.find(e => e.id.toString() === formData.exam_id.toString());
        if (selectedExam) {
          const diffInMinutes = (eTime - sTime) / (1000 * 60);
          if (diffInMinutes < selectedExam.duration) {
            newErrors.end_time = `Thời gian ca thi (${Math.round(diffInMinutes)} phút) không đủ để làm đề thi này (${selectedExam.duration} phút)`;
          }
        }
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    // Format datetime string for MS SQL Server
    const formatDBDate = (dt) => {
      let str = dt;
      if (str.length === 16) str += ':00';
      return str;
    };

    const payload = {
      ...formData,
      start_time: formatDBDate(formData.start_time),
      end_time: formatDBDate(formData.end_time)
    };

    setLoading(true);
    try {
      const response = await sessionService.create(payload);
      toast.success("Tạo ca thi thành công!");
      setCreatedSessionData(response.data.data);
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || "Tạo ca thi thất bại");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  if (createdSessionData) {
    const sessionLink = `${window.location.origin}/join/${createdSessionData.id}`;
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-all">
        <div className="flex w-full max-w-md max-h-[90vh] flex-col rounded-2xl bg-white shadow-xl animate-in zoom-in-95 duration-200 overflow-hidden">
          {/* Header */}
          <div className="bg-[#059669] p-5 flex items-center justify-center relative shrink-0">
             <div className="absolute right-4 top-4">
               <button onClick={onClose} className="flex items-center justify-center h-8 w-8 rounded-full bg-black/10 text-white hover:bg-black/20 transition">
                  <box-icon name="x" size="20px" color="#ffffff"></box-icon>
               </button>
             </div>
             <div className="flex flex-col items-center">
                <div className="h-14 w-14 rounded-full bg-white flex justify-center items-center mb-3 shadow-sm text-[#059669]">
                   <box-icon name='check' size='36px' color='currentColor'></box-icon>
                </div>
                <h2 className="text-[20px] font-bold text-white">Tạo ca thi thành công!</h2>
             </div>
          </div>

          <div className="p-6 bg-slate-50/50 flex flex-col items-center text-center overflow-y-auto">
            <p className="text-[14.5px] text-slate-600 mb-2 font-medium">Ca thi <strong className="text-slate-800">{createdSessionData.sessionName}</strong> đã được lưu thành công. Học sinh có thể tham gia qua link hoặc mã QR dưới đây.</p>
            
            <div className="w-full bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-2">
              <label className="block text-[13px] font-bold text-slate-500 mb-2 text-left">Link tham gia:</label>
              <div className="flex items-center gap-2">
                 <input type="text" readOnly value={sessionLink} className="flex-1 w-full rounded-lg border border-[#E9ECFB] bg-slate-50 py-2 px-3 text-[13px] text-slate-600 focus:outline-none" />
                 <button className="flex shrink-0 items-center justify-center p-2.5 rounded-lg bg-[#059669] text-white hover:bg-[#047857] transition" onClick={() => { navigator.clipboard.writeText(sessionLink); toast.success('Đã copy link!'); }}>
                    <box-icon name="copy" color="#ffffff" size="18px"></box-icon>
                 </button>
              </div>
            </div>

            <div className="mt-2 mb-2 p-5 w-full bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col items-center animate-in fade-in duration-300">
               <QRCodeCanvas id="qr-canvas" value={sessionLink} size={160} level="H" includeMargin={true} />
               <p className="mt-3 text-[13px] font-bold text-slate-500">Quét mã để vào thi</p>
               <button onClick={() => {
                 const canvas = document.getElementById('qr-canvas');
                 if (canvas) {
                   const pngUrl = canvas.toDataURL("image/png");
                   let link = document.createElement("a");
                   link.href = pngUrl;
                   link.download = `QR_${createdSessionData?.sessionName || 'CaThi'}.png`;
                   document.body.appendChild(link);
                   link.click();
                   document.body.removeChild(link);
                 }
               }} className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-[13px] font-bold text-indigo-600 transition hover:bg-indigo-100 w-full">
                 <box-icon name="download" color="currentColor" size="18px"></box-icon>
                 Tải mã QR
               </button>
            </div>
          </div>
          
          <div className="border-t border-slate-100 p-5 bg-white flex justify-center shrink-0">
            <button onClick={onClose} className="w-full md:w-auto px-8 py-2.5 rounded-xl text-[14px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition">
              Đóng và Quay lại danh sách
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-all">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="border-b border-slate-100 p-5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#215AFA]">
            <box-icon name="layer-plus" color="currentColor" size="24px"></box-icon>
            <h2 className="text-[20px] font-bold text-slate-800">Tạo ca thi mới</h2>
          </div>
          <button onClick={onClose} className="w-[30px] h-[30px] flex items-center justify-center rounded-[50%] bg-slate-50 p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition">
            <box-icon name="x" size="20px"></box-icon>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {initLoading ? (
            <div className="flex flex-col items-center py-10 text-slate-500">
               <box-icon name='loader-alt' animation='spin' color='currentColor' size='32px'></box-icon>
               <p className="mt-2 font-medium">Đang tải dữ liệu gốc...</p>
            </div>
          ) : (
            <form id="createSessionForm" onSubmit={handleSubmit} className="space-y-5">
              
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-700 text-[15px] border-b border-slate-100 pb-2 mb-4">1. Thông tin cơ bản</h3>
                
                <div>
                  <label className="mb-1 block text-[13px] font-bold text-slate-600">Tên ca thi <span className="text-red-500">*</span></label>
                  <input type="text" name="session_name" value={formData.session_name} onChange={handleChange} className={`w-full rounded-lg border px-3 py-2 text-[14px] focus:outline-none ${errors.session_name ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#215AFA]'}`} placeholder="VD: Ca thi Toán Giữa Kì 1" />
                  {errors.session_name && <p className="mt-1 text-[12px] text-red-500">{errors.session_name}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="mb-1 block text-[13px] font-bold text-slate-600 whitespace-nowrap">Đề thi(Đã xuất bản) <span className="text-red-500">*</span></label>
                     <select name="exam_id" value={formData.exam_id} onChange={handleChange} className={`w-full rounded-lg border px-3 py-2 text-[14px] focus:outline-none bg-white ${errors.exam_id ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#215AFA]'}`}>
                        <option value="">-- Chọn đề thi --</option>
                        {exams.length === 0 ? <option disabled>Chưa có đề thi nào được xuất bản</option> : exams.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
                     </select>
                     {errors.exam_id && <p className="mt-1 text-[12px] text-red-500">{errors.exam_id}</p>}
                  </div>
                  <div>
                     <label className="mb-1 block text-[13px] font-bold text-slate-600">Lớp học tham gia <span className="text-red-500">*</span></label>
                     <select name="class_id" value={formData.class_id} onChange={handleChange} className={`w-full rounded-lg border px-3 py-2 text-[14px] focus:outline-none bg-white ${errors.class_id ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#215AFA]'}`}>
                        <option value="">-- Chọn lớp học --</option>
                        {classes.length === 0 ? <option disabled>Chưa có lớp học nào</option> : classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                     </select>
                     {errors.class_id && <p className="mt-1 text-[12px] text-red-500">{errors.class_id}</p>}
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-700 text-[15px] border-b border-slate-100 pb-2 mb-4">2. Thời gian & Bảo mật</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="mb-1 block text-[13px] font-bold text-slate-600">Giờ bắt đầu <span className="text-red-500">*</span></label>
                     <input type="datetime-local" name="start_time" value={formData.start_time} onChange={handleChange} className={`w-full rounded-lg border px-3 py-2 text-[14px] focus:outline-none ${errors.start_time ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#215AFA]'}`} />
                     {errors.start_time && <p className="mt-1 text-[12px] text-red-500">{errors.start_time}</p>}
                  </div>
                  <div>
                     <label className="mb-1 block text-[13px] font-bold text-slate-600">Giờ kết thúc <span className="text-red-500">*</span></label>
                     <input type="datetime-local" name="end_time" value={formData.end_time} onChange={handleChange} className={`w-full rounded-lg border px-3 py-2 text-[14px] focus:outline-none ${errors.end_time ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#215AFA]'}`} />
                     {errors.end_time && <p className="mt-1 text-[12px] text-red-500">{errors.end_time}</p>}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[13px] font-bold text-slate-600">Mật khẩu phòng thi (Tùy chọn)</label>
                  <input type="text" name="password" value={formData.password} onChange={handleChange} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] focus:border-[#215AFA] focus:outline-none" placeholder="VD: pwr123, để trống nếu không yêu cầu mật khẩu" />
                </div>
              </div>
              
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-700 text-[15px] border-b border-slate-100 pb-2 mb-4">3. Cấu hình làm bài</h3>

                <div className="grid grid-cols-2 gap-4">
                   <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                      <input type="checkbox" name="shuffle_questions" checked={formData.shuffle_questions} onChange={handleChange} className="w-4 h-4 text-[#215AFA] rounded focus:ring-[#215AFA]" />
                      <span className="text-[14px] font-medium text-slate-700">Xáo trộn câu hỏi</span>
                   </label>
                   <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                      <input type="checkbox" name="shuffle_answers" checked={formData.shuffle_answers} onChange={handleChange} className="w-4 h-4 text-[#215AFA] rounded focus:ring-[#215AFA]" />
                      <span className="text-[14px] font-medium text-slate-700">Xáo trộn đáp án</span>
                   </label>
                   <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                      <input type="checkbox" name="anti_cheat" checked={formData.anti_cheat} onChange={handleChange} className="w-4 h-4 text-[#215AFA] rounded focus:ring-[#215AFA]" />
                      <span className="text-[14px] font-medium text-slate-700">Chống gian lận (Chống tab)</span>
                   </label>
                   <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                      <input type="checkbox" name="show_result_after" checked={formData.show_result_after} onChange={handleChange} className="w-4 h-4 text-[#215AFA] rounded focus:ring-[#215AFA]" />
                      <span className="text-[14px] font-medium text-slate-700">Công bố điểm thi sau khi làm</span>
                   </label>
                   <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                      <input type="checkbox" name="answers_visible" checked={formData.answers_visible} onChange={handleChange} className="w-4 h-4 text-[#215AFA] rounded focus:ring-[#215AFA]" />
                      <span className="text-[14px] font-medium text-slate-700">Cho phép xem đáp án đúng</span>
                   </label>
                   <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                      <input type="checkbox" name="explanations_visible" checked={formData.explanations_visible} onChange={handleChange} className="w-4 h-4 text-[#215AFA] rounded focus:ring-[#215AFA]" />
                      <span className="text-[14px] font-medium text-slate-700">Cho phép xem lời giải</span>
                   </label>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <label className="mb-1 block text-[13px] font-bold text-slate-600">Ghi chú cho sinh viên (Tùy chọn)</label>
                  <textarea name="notes" value={formData.notes} onChange={handleChange} rows={2} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] focus:border-[#215AFA] focus:outline-none resize-none" placeholder="VD: Hãy mang theo bút chì..."></textarea>
                </div>
              </div>
              
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 p-5 bg-white flex justify-end items-center gap-3 rounded-b-2xl max-md:flex-col">
          <button onClick={onClose} disabled={loading} className="px-5 py-2.5 rounded-xl text-[14px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition w-full md:w-auto">
            Hủy bỏ
          </button>
          <button 
            type="button" 
            onClick={() => {
              // Validate all required fields before opening preview
              let newErrors = {};
              if (!formData.session_name.trim()) newErrors.session_name = "Tên ca thi bắt buộc";
              if (!formData.exam_id) newErrors.exam_id = "Đề thi bắt buộc";
              if (!formData.class_id) newErrors.class_id = "Lớp học bắt buộc";
              if (!formData.start_time) newErrors.start_time = "Giờ bắt đầu bắt buộc";
              if (!formData.end_time) newErrors.end_time = "Giờ kết thúc bắt buộc";

              const now = new Date();
              now.setMinutes(now.getMinutes() - 2);
              if (formData.start_time && new Date(formData.start_time) < now) {
                newErrors.start_time = "Giờ bắt đầu không được nằm trong quá khứ";
              }
              if (formData.end_time && new Date(formData.end_time) < now) {
                newErrors.end_time = "Giờ kết thúc không được nằm trong quá khứ";
              }
              if (formData.start_time && formData.end_time) {
                const sTime = new Date(formData.start_time);
                const eTime = new Date(formData.end_time);
                if (sTime >= eTime) {
                  newErrors.end_time = "Giờ kết thúc phải lớn hơn giờ bắt đầu";
                } else {
                  const selectedExam = exams.find(e => e.id.toString() === formData.exam_id.toString());
                  if (selectedExam) {
                    const diffInMinutes = (eTime - sTime) / (1000 * 60);
                    if (diffInMinutes < selectedExam.duration) {
                      newErrors.end_time = `Thời gian ca thi (${Math.round(diffInMinutes)} phút) không đủ để làm đề thi này (${selectedExam.duration} phút)`;
                    }
                  }
                }
              }

              if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
              }
              setIsPreviewOpen(true);
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#215AFA]/20 bg-blue-50 px-5 py-2.5 text-[14px] font-bold text-[#215AFA] transition hover:bg-blue-100 w-full md:w-auto"
          >
            <box-icon name='show' color="currentColor" size='18px'></box-icon>
            Xem trước ca thi
          </button>
        </div>
      </div>
      
      <PreviewSessionModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        sessionData={formData}
        exams={exams}
        classes={classes}
        actions={
          <button
            onClick={() => { setIsPreviewOpen(false); handleSubmit({ preventDefault: () => {} }); }}
            disabled={loading}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#215AFA] px-6 py-2.5 text-[14px] font-bold text-white shadow-md transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? <box-icon name='loader-alt' animation='spin' color='#ffffff'></box-icon> : <box-icon name='check-circle' color="#ffffff" size="20px"></box-icon>}
            Hoàn tất tạo
          </button>
        }
      />
    </div>
  );
};

export default CreateSessionModal;
