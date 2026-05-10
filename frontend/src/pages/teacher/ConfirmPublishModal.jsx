import React from 'react';

const ConfirmPublishModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 transition-opacity duration-300">
      <div className="w-full max-w-sm rounded-[1.25rem] bg-white p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        
        {/* Icon & Title */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 mb-4">
            <box-icon name='cloud-upload' color='#f59e0b' size='30px'></box-icon>
          </div>
          <h2 className="text-[20px] font-bold text-slate-800">{title || 'Xác nhận xuất bản'}</h2>
          <p className="text-[14px] text-slate-500 mt-2 font-medium leading-relaxed">
            {message || 'Sau khi xuất bản, đề thi này sẽ sẵn sàng dùng để tạo ca thi. Bạn có chắc chắn muốn tiến hành?'}
          </p>
        </div>

        {/* Buttons */}
        <div className="mt-8 flex gap-3 w-full">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl bg-slate-100 px-4 py-3 text-[14px] font-bold text-slate-600 transition hover:bg-slate-200"
          >
            Hủy bỏ
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 flex justify-center items-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-amber-600"
          >
            Xuất bản
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmPublishModal;
