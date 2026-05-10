import React from 'react';

const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, itemName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6 text-center transform transition-all">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 mb-4 animate-pulse">
          <box-icon name="trash" color="#ef4444" size="32px"></box-icon>
        </div>
        <h3 className="text-[20px] font-bold text-slate-800 mb-2">Xác nhận xóa</h3>
        <p className="text-[15px] leading-relaxed text-slate-500 mb-8 px-4">
          Bạn có chắc chắn muốn xóa {itemName ? <span className="font-semibold text-slate-700">{itemName}</span> : 'mục này'} không? Hành động này sẽ không thể hoàn tác và xóa vĩnh viễn khỏi hệ thống.
        </p>
        <div className="flex gap-3 justify-center w-full">
          <button 
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl px-4 py-3 text-[15px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Hủy bỏ
          </button>
          <button 
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-[15px] font-bold text-white shadow-sm transition hover:bg-red-600 focus:ring-4 focus:ring-red-100"
          >
            Xóa ngay
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
