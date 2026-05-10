import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { registerUser, clearError } from '../../store/slices/authSlice';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, isLoading } = useSelector((s) => s.auth);
  const [selectedRole, setSelectedRole] = useState('student');
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser({ ...data, role: selectedRole }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Đăng ký thành công!');
      navigate(selectedRole === 'teacher' ? '/teacher/dashboard' : '/student/dashboard');
    }
  };

  return (
    <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[1.5rem] bg-white shadow-[0_20px_50px_rgba(145,61,249,0.15)]">
      {/* Top Gradient Header */}
      <div className="bg-gradient-to-r from-[#913DF9] to-[#E31695] px-6 py-6 text-center text-white">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-sm">
          <box-icon name="book-open" color="white" size="sm"></box-icon>
        </div>
        <h2 className="text-xl font-bold tracking-wide !text-white">Đăng ký tài khoản</h2>
        <p className="mt-1 text-xs font-medium text-white/80">Tạo tài khoản mới</p>
      </div>

      {/* Form Section */}
      <div className="p-6 pt-5">
        {error && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 shadow-sm">
            <box-icon name="error-circle" color="#dc2626" size="sm" className="shrink-0"></box-icon>
            <span className="font-semibold">{error}</span>
          </div>
        )}

        {/* Role Selection */}
        <div className="mb-4">
          <label className="text-xs font-bold text-slate-800 mb-2 block">Bạn là</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedRole('student')}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-all ${
                selectedRole === 'student'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'
              }`}
            >
              <box-icon name="user" size="sm" color="currentColor"></box-icon>
              Học sinh
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('teacher')}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-all ${
                selectedRole === 'teacher'
                  ? 'border-pink-500 bg-pink-50 text-pink-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'
              }`}
            >
              <box-icon name="chalkboard" size="sm" color="currentColor"></box-icon>
              Giáo viên
            </button>
          </div>
        </div>
        <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>

          <div>
            <label className="text-xs font-bold text-slate-800" htmlFor="reg-fullname">Họ và tên</label>
            <input
              id="reg-fullname"
              className={`mt-1 block w-full rounded-xl border px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 ${errors.fullName ? 'border-red-400' : 'border-slate-200 bg-slate-50/50'}`}
              placeholder="Nguyễn Văn A"
              {...register('fullName', { required: 'Vui lòng nhập họ tên' })}
            />
            {errors.fullName && <p className="mt-0.5 text-[11px] font-semibold text-red-500">{errors.fullName.message}</p>}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-800" htmlFor="reg-username">Email</label>
            <input
              id="reg-username"
              className={`mt-1 block w-full rounded-xl border px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 ${errors.username ? 'border-red-400' : 'border-slate-200 bg-slate-50/50'}`}
              type="text"
              placeholder="example@gmail.com"
              {...register('username', { 
                required: 'Email là bắt buộc',
                pattern: {
                  value: /^[a-zA-Z0-9._-]+@gmail\.com$/,
                  message: 'Email phải thuộc đuôi @gmail.com'
                }
              })}
            />
            {errors.username && <p className="mt-0.5 text-[11px] font-semibold text-red-500">{errors.username.message}</p>}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-800" htmlFor="reg-password">Mật khẩu</label>
            <div className="mt-1 relative">
              <input
                id="reg-password"
                className={`block w-full rounded-xl border px-3 py-2 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 ${errors.password ? 'border-red-400' : 'border-slate-200 bg-slate-50/50'}`}
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password', { required: 'Mật khẩu là bắt buộc', minLength: { value: 6, message: 'Tối thiểu 6 ký tự' } })}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 flex items-center"
                onClick={() => setShowPass(!showPass)}
              >
                <box-icon name={showPass ? 'show' : 'hide'} size="20px" color="currentColor"></box-icon>
              </button>
            </div>
            {errors.password && <p className="mt-0.5 text-[11px] font-semibold text-red-500">{errors.password.message}</p>}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-800" htmlFor="reg-confirm">Xác nhận mật khẩu</label>
            <div className="mt-1 relative">
              <input
                id="reg-confirm"
                className={`block w-full rounded-xl border px-3 py-2 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 ${errors.confirmPassword ? 'border-red-400' : 'border-slate-200 bg-slate-50/50'}`}
                type={showConfirmPass ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('confirmPassword', {
                  required: 'Vui lòng xác nhận mật khẩu',
                  validate: (v) => v === watch('password') || 'Mật khẩu không khớp',
                })}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 flex items-center"
                onClick={() => setShowConfirmPass(!showConfirmPass)}
              >
                <box-icon name={showConfirmPass ? 'show' : 'hide'} size="20px" color="currentColor"></box-icon>
              </button>
            </div>
            {errors.confirmPassword && <p className="mt-0.5 text-[11px] font-semibold text-red-500">{errors.confirmPassword.message}</p>}
          </div>

          <button
            id="reg-submit"
            type="submit"
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#913DF9] to-[#E31695] py-2.5 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition-all hover:scale-[1.02] hover:shadow-purple-500/40 disabled:pointer-events-none disabled:opacity-70"
            disabled={isLoading}
          >
            {isLoading ? 'Đang xử lý...' : 'Đăng ký'}
          </button>
        </form>

        <p className="mt-4 text-center text-[12px] font-medium text-slate-500">
          Đã có tài khoản? <Link to="/login" className="font-bold text-[#913DF9] hover:text-[#7f32e6]">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
