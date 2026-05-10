import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { examService } from '../../services';
import ViewExamModal from './ViewExamModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import ConfirmPublishModal from './ConfirmPublishModal';

const CreateExamPage = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewExamId, setViewExamId] = useState(null);
  const [examToDelete, setExamToDelete] = useState(null);
  const [examToPublish, setExamToPublish] = useState(null);
  const [openDropdownId, setOpenDropdownId] = useState(null);

  useEffect(() => {
    const handleOutsideClick = () => setOpenDropdownId(null);
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleDeleteExam = async (e, id, title) => {
    e.stopPropagation();
    setExamToDelete({ id, title });
  };

  const confirmDeleteExam = async () => {
    if (!examToDelete) return;
    try {
      await examService.delete(examToDelete.id);
      toast.success("Xóa đề thi thành công");
      setExams(exams.filter(exam => exam.id !== examToDelete.id));
      setExamToDelete(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi xóa đề thi");
    }
  };

  const handleEditExam = (e, id) => {
    e.stopPropagation();
    window.location.href = `/teacher/exams/edit/${id}`;
  };

  const confirmPublishExam = async () => {
    if (!examToPublish) return;
    try {
      await examService.publish(examToPublish.id);
      toast.success("Xuất bản đề thi thành công");
      setExams((prev) => prev.map(ex => ex.id === examToPublish.id ? { ...ex, status: 'Published' } : ex));
      setExamToPublish(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi xuất bản đề thi");
    }
  };

  const handlePublishExam = async (e, id, title) => {
    e.stopPropagation();
    setExamToPublish({ id, title });
  };

  const handleViewExam = (e, id) => {
    e.stopPropagation();
    setViewExamId(id);
  };

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const res = await examService.getMyExams();
        setExams(res.data.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Lỗi khi tải danh sách đề thi');
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  useEffect(() => {
    // Component startup
  }, []);

  const filteredExams = exams.filter((e) =>
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (e.subject && e.subject.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusBadge = (status) => {
    if (status === 'Published') {
      return <span className="rounded-md bg-[#EAFDF3] px-2 py-1 text-[12px] font-bold text-[#16A34A]">Đã xuất bản</span>;
    }
    return <span className="rounded-md bg-slate-100 px-2 py-1 text-[12px] font-bold text-slate-500">Bản nháp</span>;
  };

  const notifyUpcoming = () => toast('Tính năng này đang được phát triển', { icon: '✨' });

  // handleCreateExam moved array to respective pages

  return (
    <div className="mx-auto w-full p-6 font-sans">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">Quản lý đề thi</h1>
          <p className="mt-1 text-sm text-slate-500">Tạo và quản lý đề thi từ ngân hàng câu hỏi</p>
        </div>
      </div>

      {/* Creation Cards */}
      <div className="mb-8 grid grid-cols-2 gap-5 w-full max-md:grid-cols-1">
        
        {/* Card 1: Từ Ngân hàng */}
        <div onClick={() => window.location.href = '/teacher/exams/create-bank'} className="flex flex-col cursor-pointer justify-center p-5 rounded-2xl border border-[#E9ECFB] bg-white transition-all hover:shadow-md hover:border-[#155AFA] hover:-translate-y-1">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
              <box-icon name="server" type="solid" color="currentColor" size="26px"></box-icon>
            </div>
            <div>
              <h3 className="text-[15px] font-bold text-slate-800">Tạo đề thi từ ngân hàng câu hỏi</h3>
              <p className="text-[13px] text-slate-500 mt-0.5">Tạo tự động, ma trận, chọn lọc</p>
            </div>
          </div>
        </div>

        {/* Card 2: Tạo đề thi thủ công */}
        <div onClick={() => window.location.href = '/teacher/exams/create-manual'} className="flex flex-col cursor-pointer justify-center p-5 rounded-2xl border border-[#E9ECFB] bg-white transition-all hover:shadow-md hover:border-[#155AFA] hover:-translate-y-1">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-red-50 flex items-center justify-center text-red-500 shrink-0">
              <box-icon name="edit" type="solid" color="currentColor" size="26px"></box-icon>
            </div>
            <div>
              <h3 className="text-[15px] font-bold text-slate-800">Tạo đề thi thủ công</h3>
              <p className="text-[13px] text-slate-500 mt-0.5">Nhập tay câu hỏi mới vào đề</p>
            </div>
          </div>
        </div>
      </div>

      {/* List Exams Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-[18px] font-bold text-slate-800">Danh sách đề thi</h2>
          <div className="relative w-full md:w-[300px]">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <box-icon name="search" color="#A0AAB4" size="20px"></box-icon>
            </div>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-[13px] text-slate-800 placeholder-[#A0AAB4] focus:border-[#155AFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#155AFA]"
              placeholder="Tìm kiếm đề thi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="py-12 text-center text-slate-500 flex flex-col items-center">
              <box-icon name='loader-alt' animation='spin' color='#A0AAB4' size='32px'></box-icon>
              <p className="mt-2 text-sm">Đang tải đề thi...</p>
            </div>
          ) : filteredExams.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 mb-3">
                <box-icon name="folder-open" color="#D1D5DB" size="32px"></box-icon>
              </div>
              <p className="text-[15px] font-bold text-slate-700">Chưa có đề thi nào</p>
              <p className="mt-1 text-sm text-slate-500">Tạo đề thi mới để bắt đầu sử dụng.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredExams.map((exam) => (
                <div key={exam.id} className="group relative flex flex-col cursor-pointer rounded-xl border border-slate-200 p-4 transition-all hover:shadow-md hover:border-[#155AFA]">
                  {/* Actions */}
                  <div className="absolute right-4 top-4 z-10">
                    {/* Desktop Actions */}
                    <div className="hidden sm:flex gap-2 opacity-100 lg:opacity-0 transition-opacity lg:group-hover:opacity-100 bg-white/90 backdrop-blur-sm border border-slate-200 p-1.5 rounded-lg shadow-sm">
                      <button onClick={(e) => handleViewExam(e, exam.id)} title="Xem chi tiết" className="p-1 rounded text-emerald-500 hover:bg-emerald-50 hover:text-emerald-700"><box-icon name="show" color="currentColor" size="18px"></box-icon></button>
                      {exam.status !== 'Published' && (
                        <button onClick={(e) => handlePublishExam(e, exam.id, exam.title)} title="Xuất bản đề thi" className="p-1 rounded text-amber-500 hover:bg-amber-50 hover:text-amber-700"><box-icon name="cloud-upload" color="currentColor" size="18px"></box-icon></button>
                      )}
                      <button onClick={(e) => handleEditExam(e, exam.id)} title="Chỉnh sửa" className="p-1 rounded text-[#155AFA] hover:bg-blue-50 hover:text-blue-700"><box-icon name="edit-alt" color="currentColor" size="18px"></box-icon></button>
                      <button onClick={(e) => handleDeleteExam(e, exam.id, exam.title)} title="Xóa" className="p-1 rounded text-red-500 hover:bg-red-50 hover:text-red-700"><box-icon name="trash" color="currentColor" size="18px"></box-icon></button>
                    </div>

                    {/* Mobile Actions Dropdown */}
                    <div className="sm:hidden relative">
                      <button 
                        className="p-1 text-slate-500 hover:text-slate-800"
                        onClick={(e) => { e.stopPropagation(); setOpenDropdownId(openDropdownId === exam.id ? null : exam.id); }}
                      >
                        <box-icon name="dots-vertical-rounded" color="currentColor" size="20px"></box-icon>
                      </button>
                      
                      {openDropdownId === exam.id && (
                        <div className="absolute right-0 top-full mt-1 z-50 w-[160px] rounded-[10px] bg-white p-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.1)] ring-1 ring-slate-100" onClick={(e) => e.stopPropagation()}>
                          <button 
                            className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-[14px] font-medium text-slate-700 hover:bg-slate-50"
                            onClick={(e) => { e.stopPropagation(); handleViewExam(e, exam.id); setOpenDropdownId(null); }}
                          >
                            <box-icon name="show" color="#10B981" size="18px"></box-icon> Xem chi tiết
                          </button>
                          {exam.status !== 'Published' && (
                            <button 
                              className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-[14px] font-medium text-slate-700 hover:bg-slate-50"
                              onClick={(e) => { e.stopPropagation(); handlePublishExam(e, exam.id, exam.title); setOpenDropdownId(null); }}
                            >
                              <box-icon name="cloud-upload" color="#F59E0B" size="18px"></box-icon> Xuất bản đề thi
                            </button>
                          )}
                          <button 
                            className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-[14px] font-medium text-slate-700 hover:bg-slate-50"
                            onClick={(e) => { e.stopPropagation(); handleEditExam(e, exam.id); setOpenDropdownId(null); }}
                          >
                            <box-icon name="edit-alt" color="#155AFA" size="18px"></box-icon> Chỉnh sửa đề
                          </button>
                          <button 
                            className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-[14px] font-medium text-red-600 hover:bg-red-50"
                            onClick={(e) => { e.stopPropagation(); handleDeleteExam(e, exam.id, exam.title); setOpenDropdownId(null); }}
                          >
                            <box-icon name="trash" color="#EF4444" size="18px"></box-icon> Xóa đề thi
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 pr-14 sm:pr-32 mb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                      <box-icon name="file-blank" color="#155AFA" size="22px"></box-icon>
                    </div>
                    <div>
                      <h4 className="text-[15px] font-bold text-slate-800 line-clamp-1">{exam.title}</h4>
                      <p className="text-[12px] text-slate-500 mt-0.5">{exam.subject || 'Chưa phân loại'}</p>
                    </div>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-4 text-[13px] text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <box-icon name="time-five" color="#A0AAB4" size="16px"></box-icon>
                        {exam.duration} phút
                      </div>
                      <div className="flex items-center gap-1.5">
                        <box-icon name="layer" color="#A0AAB4" size="16px"></box-icon>
                        {exam.sessions?.length || 0} ca thi
                      </div>
                    </div>
                    {getStatusBadge(exam.status)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ViewExamModal
        isOpen={!!viewExamId}
        onClose={() => setViewExamId(null)}
        examId={viewExamId}
      />
      <ConfirmDeleteModal
        isOpen={!!examToDelete}
        onClose={() => setExamToDelete(null)}
        title="Xóa đề thi"
        message={`Bạn có chắc chắn muốn xóa đề thi "${examToDelete?.title}"? Danh sách câu hỏi của đề thi này sẽ bị gỡ bỏ.`}
        onConfirm={confirmDeleteExam}
      />
      <ConfirmPublishModal
        isOpen={!!examToPublish}
        onClose={() => setExamToPublish(null)}
        title="Xác nhận xuất bản"
        message={`Sau khi xuất bản, đề thi "${examToPublish?.title}" sẽ sẵn sàng dùng để tạo ca thi. Bạn có chắc chắn muốn tiến hành?`}
        onConfirm={confirmPublishExam}
      />
    </div>
  );
};

export default CreateExamPage;
