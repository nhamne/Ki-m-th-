import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f8f9ff] to-[#fdf2f8] p-4 text-slate-800 font-sans">
      <Outlet />
    </div>
  );
};

export default AuthLayout;
