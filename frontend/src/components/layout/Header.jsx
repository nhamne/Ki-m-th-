import { useSelector, useDispatch } from 'react-redux';
import { toggleSidebar } from '../../store/slices/uiSlice';

const Header = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const getRoleLabel = (role) => {
    const map = { admin: '⚡ Admin', teacher: '👨‍🏫 Giáo viên', student: '🎓 Học sinh' };
    return map[role] || role;
  };

  return (
    <header className="sticky top-0 z-40 mx-auto flex h-[72px] w-full items-center gap-2 border-b border-[#EBECEF] bg-white bg-opacity-90 px-3 shadow-sm backdrop-blur md:px-6">
      <button
        className="rounded-[50%] w-[40px] h-[40px] flex items-center justify-center p-2 text-xl text-slate-600 hover:bg-slate-100 lg:!hidden"
        onClick={() => dispatch(toggleSidebar())}
        aria-label="Toggle sidebar"
      >
        <box-icon name="menu" color="currentColor" size="24px"></box-icon>
      </button>
      <h1 className="text-lg font-semibold text-slate-800">OnlineExam</h1>
      <div className="ml-auto flex items-center gap-2">
        {user && (
          <>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">{getRoleLabel(user.role)}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-sm font-bold text-white shadow-md">
              {user.fullName?.charAt(0).toUpperCase()}
            </div>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
