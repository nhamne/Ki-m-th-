import React from 'react';

const ReportPage = () => {
  return (
    <div className="mx-auto w-full p-6 font-sans">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-teal-500">Báo cáo & Thống kê</h1>
          <p className="mt-1 text-[14px] text-slate-500">Phân tích kết quả và thống kê chi tiết</p>
        </div>
      </div>

      {/* Main dashed banner */}
      <div className="mb-6 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#A5F3FC] bg-white px-6 py-10 shadow-sm text-center">
        <div className="mb-4 flex h-[64px] w-[64px] items-center justify-center rounded-full bg-[#ECFEFF] text-[#0891B2]">
          <box-icon name="bar-chart-alt-2" type="solid" color="currentColor" size="36px"></box-icon>
        </div>
        
        <h2 className="mb-2 text-[18px] font-bold text-slate-800">Tính năng đang phát triển</h2>
        
        <p className="mx-auto mb-6 max-w-[600px] text-[14px] leading-relaxed text-slate-500">
          Chức năng báo cáo và thống kê chi tiết sẽ sớm được cập nhật với các biểu đồ trực quan và phân tích sâu về kết quả học tập.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="flex items-center gap-1.5 rounded-lg bg-[#ECFEFF] px-3 py-1.5 text-[13px] font-bold text-[#0891B2]">
            <box-icon name="bar-chart-alt-2" type="solid" color="currentColor" size="16px"></box-icon> Biểu đồ điểm số
          </span>
          <span className="flex items-center gap-1.5 rounded-lg bg-[#EEF2FF] px-3 py-1.5 text-[13px] font-bold text-[#4F46E5]">
            <box-icon name="trending-up" color="currentColor" size="16px"></box-icon> Xu hướng học tập
          </span>
          <span className="flex items-center gap-1.5 rounded-lg bg-[#FFF0F6] px-3 py-1.5 text-[13px] font-bold text-[#E31695]">
            <box-icon name="export" color="currentColor" size="16px"></box-icon> Xuất báo cáo
          </span>
        </div>
      </div>

      {/* 3 Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-3 rounded-xl cursor-pointer border border-[#E0F2FE] bg-[#F0FAFD] p-5 shadow-sm transition hover:shadow-md">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#0EA5E9] shadow-sm">
            <box-icon name="bar-chart-alt-2" type="solid" color="currentColor" size="20px"></box-icon>
          </div>
          <div>
            <h3 className="mb-1 text-[14.5px] font-bold text-slate-800">Thống kê điểm số</h3>
            <p className="text-[13px] leading-relaxed text-slate-500">Biểu đồ phân bố điểm, điểm trung bình, cao nhất, thấp nhất</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl cursor-pointer border border-[#FAE8FF] bg-[#FAF5FF] p-5 shadow-sm transition hover:shadow-md">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#4F46E5] shadow-sm">
            <box-icon name="trending-up" color="currentColor" size="20px"></box-icon>
          </div>
          <div>
            <h3 className="mb-1.5 text-[15px] font-bold text-slate-800">Xu hướng học tập</h3>
            <p className="text-[13.5px] leading-relaxed text-slate-500">Theo dõi sự tiến bộ của học sinh qua các kỳ thi</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-[1rem] border border-[#F3E8FF] bg-[#FAF5FF] p-6 shadow-sm">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#A22FF9] shadow-sm">
            <box-icon name="pie-chart-alt-2" type="solid" color="currentColor" size="20px"></box-icon>
          </div>
          <div>
            <h3 className="mb-1.5 text-[15px] font-bold text-slate-800">Phân tích chi tiết</h3>
            <p className="text-[13.5px] leading-relaxed text-slate-500">Thống kê theo môn học, lớp, độ khó câu hỏi</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;
