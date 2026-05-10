import React from 'react';

const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 transition-opacity duration-300">
      <div className="w-full max-w-sm rounded-[1.25rem] bg-white p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        
        {/* Icon & Title */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 mb-4">
            <box-icon name='error' type='solid' color='#EF4444' size='30px'></box-icon>
          </div>
          <h2 className="text-[20px] font-bold text-slate-800">{title || 'Xác nhận xóa'}</h2>
          <p className="text-[14px] text-slate-500 mt-2 font-medium leading-relaxed">
            {message || 'Hành động này không thể hoàn tác. Bạn có chắc chắn muốn tiếp tục?'}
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
            className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-red-600"
          >
            Đồng ý xóa
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
