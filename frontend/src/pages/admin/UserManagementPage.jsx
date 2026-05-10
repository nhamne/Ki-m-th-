const UserManagementPage = () => (
  <div className="container mx-auto p-4 md:p-8">
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">👥 Quản lý người dùng</h1>
        <p className="mt-2 text-sm text-slate-500">Giám sát tài khoản giáo viên, học sinh và admin</p>
      </div>
      <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700">
        + Thêm người dùng
      </button>
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-3xl">
          🕵️‍♂️
        </div>
        <h3 className="text-lg font-bold text-slate-800">Không tìm thấy người dùng</h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">Dữ liệu người dùng chưa được tải hoặc hệ thống chưa có dữ liệu.</p>
      </div>
    </div>
  </div>
);
export default UserManagementPage;
