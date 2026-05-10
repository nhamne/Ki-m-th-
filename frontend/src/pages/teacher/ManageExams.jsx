import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { examService, sessionService } from '../../services';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import CreateSessionModal from './CreateSessionModal';
import EditSessionModal from './EditSessionModal';
import { QRCodeSVG } from 'qrcode.react';

const ManageExams = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [sessionToEdit, setSessionToEdit] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);

  useEffect(() => {
    setShowQR(false);
  }, [selectedSession?.id]);

  useEffect(() => {
    const handleOutsideClick = () => setOpenDropdownId(null);
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const res = await examService.getMyExams();
      const allSessions = res.data.data.flatMap((exam) =>
        (exam.sessions || []).map((session) => ({
          ...session,
          examTitle: exam.title,
          examSubject: exam.subject,
        }))
      );
      allSessions.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
      setSessions(allSessions);
    } catch (err) {
      toast.error('Lỗi tải danh sách ca thi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const getStatusBadge = (session, noMargin = false) => {
    const margin = noMargin ? '' : 'ml-4';
    
    // Compute dynamic status based on time
    const now = new Date();
    const stStr = session.startTime?.endsWith('Z') ? session.startTime.slice(0, -1) : session.startTime;
    const etStr = session.endTime?.endsWith('Z') ? session.endTime.slice(0, -1) : session.endTime;
    const startTime = new Date(stStr);
    const endTime = new Date(etStr);
    
    let computedStatus = session.status;
    // Only override if the backend hasn't marked it dynamically or if we want to ensure time-based correctness
    if (now > endTime) {
      computedStatus = 'Completed';
    } else if (now >= startTime && now <= endTime) {
      computedStatus = 'Ongoing';
    } else if (now < startTime) {
      computedStatus = 'Pending';
    }

    if (computedStatus === 'Pending') {
      return <span className={`${margin} whitespace-nowrap rounded-full bg-[#E5EEFF] px-3 py-1 text-[13px] font-bold text-[#215AFA]`}>Sắp diễn ra</span>;
    }
    if (computedStatus === 'Ongoing') {
      return <span className={`${margin} whitespace-nowrap rounded-full bg-[#EAFDF3] px-3 py-1 text-[13px] font-bold text-[#16A34A]`}>Đang diễn ra</span>;
    }
    return <span className={`${margin} whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-[13px] font-bold text-slate-500`}>Đã kết thúc</span>;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    // Remove 'Z' if present so that JavaScript parses it as local time instead of UTC 
    const localStr = dateStr.endsWith('Z') ? dateStr.slice(0, -1) : dateStr;
    const d = new Date(localStr);
    return `${d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })} ${d.toLocaleTimeString('vi-VN', { hour12: false })}`;
  };

  const filteredSessions = sessions.filter((s) => s.sessionName?.toLowerCase().includes(searchTerm.toLowerCase()) || s.examTitle?.toLowerCase().includes(searchTerm.toLowerCase()));

  const InfoCard = ({ label, value, children, colSpan = false }) => (
    <div className={`bg-white rounded-[10px] p-3.5 shadow-sm border border-[#EBECEF] ${colSpan ? 'col-span-2' : ''}`}>
      <p className="text-[12.5px] font-medium text-slate-500 mb-1">{label}</p>
      {children ? children : (
        <p className="text-[14px] font-bold text-slate-800 break-words">{value !== undefined && value !== null && value !== '' ? value : 'Chưa có'}</p>
      )}
    </div>
  );

  const renderBoolean = (val, trueText, falseText) => {
    if (val === undefined || val === null) return <span className="text-[14px] font-bold text-slate-800">Chưa có</span>;
    if (val) return <div className="flex items-center gap-1.5 text-[14px] font-bold text-green-600"><box-icon name="check-square" type="solid" color="currentColor" size="18px"></box-icon> {trueText}</div>;
    return <div className="flex items-center gap-1.5 text-[14px] font-bold text-red-500"><box-icon name="x-circle" type="solid" color="currentColor" size="18px"></box-icon> {falseText}</div>;
  };

  return (
    <div className="mx-auto w-full p-6 font-sans">
      <style>{`
        @media (max-width: 1204px) {
          .detail-panel {
            width: 100% !important;
          }
        }
      `}</style>
      <div className="mb-6 flex max-md:flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] md:text-[24px] font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500">Quản lý ca thi</h1>
          <p className="mt-1 text-[13px] md:text-sm text-slate-500">Quản lý thời gian, lớp học và trạng thái ca thi</p>
        </div>
        <button
          className="flex shrink-0 max-md:w-full md:w-auto items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:from-amber-600 hover:to-orange-600"
          onClick={() => setIsCreateModalOpen(true)}
        >
          <box-icon name="plus" color="#ffffff" size="20px"></box-icon>
          Tạo ca thi
        </button>
      </div>

      {/* Top Search Bar */}
      <div className="mb-6 flex gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <box-icon name="search" color="#A0AAB4" size="20px"></box-icon>
          </div>
          <input
            type="text"
            className="w-full rounded-lg border border-[#E9ECFB] bg-white py-3 pl-11 pr-4 text-[14px] text-slate-800 placeholder-[#A0AAB4] shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Tìm kiếm theo tên ca thi, môn thi, lớp học, ngày thi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Layout for List and Detail Panel */}
      <div className="flex flex-wrap md:flex-row gap-6 items-start">
        {/* Sessions List */}
        <div className="flex-1 space-y-4 ">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center">
              <box-icon name='loader-alt' animation='spin' color='#A0AAB4' size='32px'></box-icon>
              <p className="mt-2">Đang tải dữ liệu...</p>
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="rounded-[1rem] border border-[#E9ECFB] bg-white p-10 text-center shadow-sm">
              <box-icon name="folder-open" color="#D1D5DB" size="64px"></box-icon>
              <p className="mt-3 text-base font-semibold text-slate-600">Không tìm thấy ca thi nào</p>
              <p className="mt-1 text-sm text-slate-500">Hãy đảm bảo bạn đã tạo ca thi và gán vào đề thi.</p>
            </div>
          ) : (
            filteredSessions.map((session) => (
              <div
                key={session.id}
                className={`relative rounded-[1rem] border p-4 sm:p-6 transition-all cursor-pointer ${selectedSession?.id === session.id ? 'border-[#215AFA] ring-1 ring-[#215AFA] bg-[#F4F7FF] shadow-md' : 'border-[#EBECEF] bg-white hover:shadow-md hover:border-blue-200 shadow-sm'}`}
                onClick={() => navigate(`/teacher/exams/sessions/${session.id}/monitor`)}
              >
                {/* Actions Box */}
                <div className="absolute right-4 top-4 sm:right-6 sm:top-6 flex items-center">
                  <div className="hidden sm:flex items-center gap-4">
                    <button className="text-[#A22FF9] hover:opacity-75 transition-opacity" title="Chi tiết" onClick={(e) => { e.stopPropagation(); setSelectedSession(session); }}>
                      <box-icon name="show" color="currentColor" size="20px"></box-icon>
                    </button>
                    <button className="text-[#215AFA] hover:opacity-75 transition-opacity" title="Sửa" onClick={(e) => { e.stopPropagation(); setSessionToEdit(session); setIsEditModalOpen(true); }}>
                      <box-icon name="edit-alt" color="currentColor" size="20px"></box-icon>
                    </button>
                    <button className="text-[#EF4444] hover:opacity-75 transition-opacity" title="Xóa" onClick={(e) => { e.stopPropagation(); setSessionToDelete(session); }}>
                      <box-icon name="trash" color="currentColor" size="20px"></box-icon>
                    </button>
                  </div>
                  
                  {/* Mobile Actions Dropdown */}
                  <div className="sm:hidden relative">
                    <button 
                      className="p-1 text-slate-500 hover:text-slate-800"
                      onClick={(e) => { e.stopPropagation(); setOpenDropdownId(openDropdownId === session.id ? null : session.id); }}
                    >
                      <box-icon name="dots-vertical-rounded" color="currentColor" size="20px"></box-icon>
                    </button>
                    
                    {openDropdownId === session.id && (
                      <div className="absolute right-0 top-full mt-1 z-50 w-[150px] rounded-[10px] bg-white p-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.1)] ring-1 ring-slate-100" onClick={(e) => e.stopPropagation()}>
                        <button 
                          className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-[14px] font-medium text-slate-700 hover:bg-slate-50"
                          onClick={(e) => { e.stopPropagation(); setSelectedSession(session); setOpenDropdownId(null); }}
                        >
                          <box-icon name="show" color="#A22FF9" size="18px"></box-icon> Xem chi tiết
                        </button>
                        <button 
                          className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-[14px] font-medium text-slate-700 hover:bg-slate-50"
                          onClick={(e) => { e.stopPropagation(); setSessionToEdit(session); setIsEditModalOpen(true); setOpenDropdownId(null); }}
                        >
                          <box-icon name="edit-alt" color="#215AFA" size="18px"></box-icon> Sửa ca thi
                        </button>
                        <button 
                          className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-[14px] font-medium text-red-600 hover:bg-red-50"
                          onClick={(e) => { e.stopPropagation(); setSessionToDelete(session); setOpenDropdownId(null); }}
                        >
                          <box-icon name="trash" color="#EF4444" size="18px"></box-icon> Xóa ca thi
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title row */}
                <div className="mb-4 flex max-md:flex-col sm:flex-row sm:items-center gap-2 sm:gap-0 pr-12 sm:pr-28">
                  <div className="flex items-center">
                    <box-icon name="calendar" color="#215AFA" size="22px"></box-icon>
                    <h3 className="ml-3 text-[15px] sm:text-[16px] font-bold text-slate-800 break-words line-clamp-2">{session.sessionName || session.examTitle}</h3>
                  </div>
                  <div>{getStatusBadge(session)}</div>
                </div>

                {/* Details format */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 pl-[34px] pr-2 sm:pr-[80px] text-[13px] sm:text-[14px] text-slate-600">
                  <div className="flex gap-1.5"><strong className="font-semibold text-slate-500 shrink-0">Môn:</strong> <span className="truncate">{session.examSubject || 'N/A'}</span></div>
                  <div className="flex gap-1.5"><strong className="font-semibold text-slate-500">Lớp:</strong> <span>{session.class?.className || 'N/A'}</span></div>
                  <div className="col-span-2 flex gap-1.5 mt-1">
                    <strong className="font-semibold text-slate-500">Ngày:</strong>
                    <span>{formatDate(session.startTime)} - {formatDate(session.endTime)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Detail Panel */}
        {selectedSession && (
          <div className="detail-panel lg:w-[450px] shrink-0 sticky top-6 custom-scrollbar rounded-[1.25rem] border border-[#EBECEF] bg-[#F8FAFC] p-4 sm:p-5 shadow-lg max-h-[calc(100vh-[100px])] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-5 px-1">
              <div className="flex items-center gap-2 text-[#215AFA] font-bold text-[17px]">
                <box-icon name="calendar" color="currentColor" size="24px"></box-icon>
                Thông tin ca thi
              </div>
              <button onClick={() => setSelectedSession(null)} className="flex items-center justify-center h-8 w-8 rounded-full bg-slate-100 text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition">
                <box-icon name="x" size="22px" color="currentColor"></box-icon>
              </button>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <InfoCard label="Tên ca thi" value={selectedSession.sessionName || selectedSession.examTitle} colSpan />
              <InfoCard label="Đề thi" value={selectedSession.examTitle || 'Không rõ'} colSpan />
              <InfoCard label="Mật khẩu" value={selectedSession.password || 'Không có'} />
              <InfoCard label="Môn thi" value={selectedSession.examSubject} />

              <InfoCard label="Ngày thi" colSpan value={selectedSession.startTime ? new Date(selectedSession.startTime?.endsWith('Z') ? selectedSession.startTime.slice(0, -1) : selectedSession.startTime).toLocaleDateString('vi-VN') : undefined} />

              <InfoCard label="Giờ bắt đầu" value={selectedSession.startTime ? new Date(selectedSession.startTime?.endsWith('Z') ? selectedSession.startTime.slice(0, -1) : selectedSession.startTime).toLocaleTimeString('vi-VN', { hour12: false }) : undefined} />
              <InfoCard label="Giờ kết thúc" value={selectedSession.endTime ? new Date(selectedSession.endTime?.endsWith('Z') ? selectedSession.endTime.slice(0, -1) : selectedSession.endTime).toLocaleTimeString('vi-VN', { hour12: false }) : undefined} />

              <InfoCard label="Đã thi" value={selectedSession.takenCount !== undefined ? `Đã thi ${selectedSession.takenCount}` : undefined} colSpan />

              <InfoCard label="Lớp học" value={selectedSession.class?.className} colSpan />

              <InfoCard label="Xem đáp án">
                {renderBoolean(selectedSession.answersVisible, 'Hiển thị', 'Ẩn')}
              </InfoCard>
              <InfoCard label="Xem lời giải">
                {renderBoolean(selectedSession.explanationsVisible, 'Hiển thị', 'Ẩn')}
              </InfoCard>

              <InfoCard label="Chống gian lận">
                {renderBoolean(selectedSession.antiCheat, 'Có', 'Không')}
              </InfoCard>
              <InfoCard label="Xáo trộn câu hỏi">
                {renderBoolean(selectedSession.shuffleQuestions, 'Có', 'Không')}
              </InfoCard>

              <InfoCard label="Ghi chú" value={selectedSession.notes} colSpan />

              <InfoCard label="Trạng thái" colSpan>
                {getStatusBadge(selectedSession, true)}
              </InfoCard>
            </div>

            {/* Share Card */}
            <div className="rounded-[1rem] border-2 border-[#D1FAE5] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-[#059669] font-bold text-[16px] mb-4">
                <box-icon name="link" color="currentColor" size="22px"></box-icon>
                Chia sẻ ca thi
              </div>

              <div className="mb-4">
                <p className="text-[12.5px] font-medium text-slate-500 mb-2">Link thi:</p>
                <div className="flex items-center gap-2">
                  <input type="text" readOnly value={`${window.location.origin}/join/${selectedSession.id || ''}`} className="flex-1 w-full rounded-lg border border-[#E9ECFB] bg-slate-50 py-2.5 px-3 text-[13px] text-slate-600 focus:outline-none" />
                  <button className="flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-[#047857]" onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(`${window.location.origin}/join/${selectedSession.id || ''}`); toast.success('Đã copy link!'); }}>
                    <box-icon name="copy" color="#ffffff" size="16px"></box-icon> Copy
                  </button>
                </div>
              </div>

              {showQR ? (
                 <div className="mt-2 mb-5 p-5 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col items-center animate-in fade-in duration-300">
                    <QRCodeSVG value={`${window.location.origin}/join/${selectedSession.id || ''}`} size={160} level="H" includeMargin={true} />
                    <p className="mt-3 text-[13px] font-bold text-slate-500">Quét mã để vào thi</p>
                 </div>
              ) : (
                 <button onClick={() => setShowQR(true)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E31695] px-4 py-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-[#BE127C] mb-5">
                   <box-icon name="qr-scan" color="#ffffff" size="18px"></box-icon> Hiển thị mã QR
                 </button>
              )}

              <div className="rounded-xl border border-[#FED7AA] bg-[#FFF7ED] p-4 text-[13px]">
                <div className="font-bold text-[#EA580C] mb-2 flex items-center gap-1.5">
                  <box-icon name="bulb" type="solid" color="currentColor" size="18px"></box-icon> Lưu ý cho học sinh:
                </div>
                <ul className="list-disc pl-5 text-[#9A3412] font-medium space-y-1">
                  <li>Truy cập link hoặc quét mã QR để vào phòng thi</li>
                  <li>Nhập mật khẩu: <strong className="font-bold">{selectedSession.password || 'Chưa có'}</strong></li>
                  <li>Làm bài trong khung thời gian quy định</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDeleteModal 
         isOpen={!!sessionToDelete}
         onClose={() => setSessionToDelete(null)}
         title="Xóa ca thi"
         message={`Bạn có chắc chắn muốn xóa ca thi "${sessionToDelete?.sessionName || sessionToDelete?.examTitle}"? Tất cả kết quả của sinh viên trong ca thi này có thể bị ảnh hưởng.`}
         onConfirm={async () => {
            try {
               await sessionService.delete(sessionToDelete.id);
               toast.success("Xóa ca thi thành công!");
               if (selectedSession?.id === sessionToDelete.id) setSelectedSession(null);
               setSessionToDelete(null);
               fetchSessions();
            } catch (error) {
               toast.error(error.response?.data?.message || "Xóa ca thi thất bại");
            }
         }}
      />

      <CreateSessionModal
         isOpen={isCreateModalOpen}
         onClose={() => setIsCreateModalOpen(false)}
         onSuccess={fetchSessions}
      />

      <EditSessionModal
         isOpen={isEditModalOpen}
         onClose={() => { setIsEditModalOpen(false); setSessionToEdit(null); }}
         onSuccess={fetchSessions}
         sessionData={sessionToEdit}
      />
    </div>
  );
};

export default ManageExams;