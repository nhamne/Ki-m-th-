import { Link } from 'react-router-dom';

const ForgotPasswordPage = () => (
  <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
    <h2 className="text-3xl font-extrabold text-slate-900">Quên mật khẩu</h2>
    <p className="mt-1 text-sm text-slate-500">Nhập email để nhận link đặt lại mật khẩu</p>
    <div className="mt-6">
      <label className="text-sm font-medium text-slate-700">Email</label>
      <input className="mt-1 block w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" type="email" placeholder="your@email.com" />
    </div>
    <button className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-2 text-white font-bold shadow hover:bg-blue-700">Gửi link đặt lại</button>
    <p className="mt-4 text-center text-sm text-slate-500"><Link to="/login" className="font-semibold text-blue-600 hover:text-blue-800">← Quay lại đăng nhập</Link></p>
  </div>
);

export default ForgotPasswordPage;
