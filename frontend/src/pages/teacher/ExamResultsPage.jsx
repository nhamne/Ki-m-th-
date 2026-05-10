const ExamResultsPage = () => (
  <div className="container mx-auto p-4 md:p-8">
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">📊 Kết quả đề thi</h1>
        <p className="mt-2 text-sm text-slate-500">Xem điểm số và chi tiết làm bài của học sinh</p>
      </div>
      <button className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-700">
        Xuất Excel
      </button>
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-3xl">
          📈
        </div>
        <h3 className="text-lg font-bold text-slate-800">Chưa có dữ liệu</h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">Kết quả của học sinh sẽ tự động hiển thị ở đây sau khi hoàn thành bài thi.</p>
      </div>
    </div>
  </div>
);
export default ExamResultsPage;
