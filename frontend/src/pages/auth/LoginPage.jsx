import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { loginUser, clearError } from '../../store/slices/authSlice';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((s) => s.auth);
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Đăng nhập thành công!');
      const role = result.payload.role;
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'teacher') navigate('/teacher/dashboard');
      else navigate('/student/dashboard');
    }
  };

  return (
    <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[1.5rem] bg-white shadow-[0_20px_50px_rgba(43,96,253,0.15)]">
      {/* Top Gradient Header */}
      <div className="bg-gradient-to-r from-[#215AFA] to-[#A22FF9] px-8 py-10 text-center text-white">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-sm">
          <box-icon name="book-open" color="white" size="md"></box-icon>
        </div>
        <h2 className="text-[22px] font-bold tracking-wide !text-white">Đăng nhập</h2>
        <p className="mt-1.5 text-[13px] font-medium text-white/80">Chào mừng bạn quay trở lại</p>
      </div>

      {/* Form Section */}
      <div className="p-8 pt-10">
        {error && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-600 shadow-sm">
            <box-icon name="error-circle" color="#dc2626" size="sm" className="shrink-0"></box-icon>
            <span className="font-semibold">{error}</span>
          </div>
        )}
        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="text-[13px] font-bold text-slate-800" htmlFor="login-username">Tên đăng nhập</label>
            <input
              id="login-username"
              className={`mt-2 block w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 ${errors.username ? 'border-red-400' : 'border-slate-200 bg-slate-50/50'}`}
              type="text"
              placeholder="nhap_tai_khoan_cua_ban"
              {...register('username', { required: 'Tên đăng nhập là bắt buộc' })}
            />
            {errors.username && <p className="mt-1 text-xs font-semibold text-red-500">{errors.username.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-bold text-slate-800" htmlFor="login-password">Mật khẩu</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-[#215AFA] hover:text-blue-800">Quên mật khẩu?</Link>
            </div>
            <div className="mt-2 relative">
              <input
                id="login-password"
                className={`block w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 ${errors.password ? 'border-red-400' : 'border-slate-200 bg-slate-50/50'}`}
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password', { required: 'Mật khẩu là bắt buộc' })}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                onClick={() => setShowPass(!showPass)}
              >
                <box-icon name={showPass ? 'show' : 'hide'} size="sm" color="currentColor"></box-icon>
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs font-semibold text-red-500">{errors.password.message}</p>}
          </div>

          <button
            id="login-submit"
            type="submit"
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#3C57FB] to-[#913DF9] py-3.5 text-[15px] font-bold text-white shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02] hover:shadow-blue-500/40 disabled:pointer-events-none disabled:opacity-70"
            disabled={isLoading}
          >
            {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <p className="mt-6 text-center text-[13px] font-medium text-slate-500">
          Chưa có tài khoản? <Link to="/register" className="font-bold text-[#215AFA] hover:text-blue-800">Đăng ký ngay</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
