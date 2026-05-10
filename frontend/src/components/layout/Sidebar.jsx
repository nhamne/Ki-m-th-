import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../../store/slices/authSlice';
import { toggleSidebar, setSidebar } from '../../store/slices/uiSlice';
import { icons } from '../../constants/icons';

const getMenuItems = (role) => {
  const student = [
    { label: 'Tổng quan', icon: icons.dashboard, to: '/student/dashboard', bgClass: 'bg-[#F2F7FF]', textClass: 'text-[#155AFA]', hexColor: '#155AFA' },
    { label: 'Danh sách ca thi', icon: icons.exams_list, to: '/student/exams', bgClass: 'bg-[#F0FDF4]', textClass: 'text-[#16A34A]', hexColor: '#16A34A' },
    { label: 'Kết quả của tôi', icon: icons.my_results, to: '/student/results', bgClass: 'bg-[#FFF7ED]', textClass: 'text-[#EA580C]', hexColor: '#EA580C' },
  ];
  const teacher = [
    { label: 'Tổng quan', icon: icons.dashboard, to: '/teacher/dashboard', bgClass: 'bg-[#F2F7FF]', textClass: 'text-[#155AFA]', hexColor: '#155AFA' },
    { label: 'Ngân hàng câu hỏi', icon: icons.question_bank, to: '/teacher/questions', bgClass: 'bg-[#FAF5FF]', textClass: 'text-[#A22FF9]', hexColor: '#A22FF9' },
    { label: 'Quản lý đề thi', icon: icons.manage_exams, to: '/teacher/exams/create', bgClass: 'bg-[#F0FDF4]', textClass: 'text-[#16A34A]', hexColor: '#16A34A' },
    { label: 'Quản lý ca thi', icon: icons.manage_sessions, to: '/teacher/exams', bgClass: 'bg-[#FFF7ED]', textClass: 'text-[#EA580C]', hexColor: '#EA580C' },
    { label: 'Chấm bài', icon: icons.grading, to: '/teacher/grading', bgClass: 'bg-[#FDF2F8]', textClass: 'text-[#E31695]', hexColor: '#E31695' },
    { label: 'Báo cáo', icon: icons.reports, to: '/teacher/reports', bgClass: 'bg-[#ECFEFF]', textClass: 'text-[#0089A7]', hexColor: '#0089A7' },
  ];
  const admin = [
    { label: 'Tổng quan', icon: icons.dashboard, to: '/admin/dashboard', bgClass: 'bg-[#F2F7FF]', textClass: 'text-[#155AFA]', hexColor: '#155AFA' },
    { label: 'Quản lý người dùng', icon: icons.manage_users, to: '/admin/users', bgClass: 'bg-[#FAF5FF]', textClass: 'text-[#A22FF9]', hexColor: '#A22FF9' },
    { label: 'Quản lý môn học', icon: icons.manage_subjects, to: '/admin/subjects', bgClass: 'bg-[#F0FDF4]', textClass: 'text-[#16A34A]', hexColor: '#16A34A' },
    { label: 'Quản lý đề thi', icon: icons.manage_exams_admin, to: '/teacher/exams', bgClass: 'bg-[#FFF7ED]', textClass: 'text-[#EA580C]', hexColor: '#EA580C' },
  ];

  if (role === 'admin') return admin;
  if (role === 'teacher') return teacher;
  return student;
};

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((s) => s.auth);
  const { sidebarOpen } = useSelector((s) => s.ui);
  const menuItems = getMenuItems(user?.role);

  const handleLogout = async () => {
    dispatch(setSidebar(window.innerWidth >= 1024));
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col overflow-hidden border-r border-[#EBECEF] bg-white shadow-sm transition-all duration-300 ${sidebarOpen ? 'w-[260px] translate-x-0' : 'w-[260px] lg:w-[80px] -translate-x-full lg:translate-x-0'}`}>
      <div className="flex h-full flex-col">
        {/* Logo Section */}
        <div className={`border-b border-[#EBECEF] p-4 lg:p-5 min-h-[72px] w-full flex transition-all duration-300 ${!sidebarOpen ? 'flex-row items-center justify-between lg:flex-col lg:justify-center lg:gap-4' : 'flex-row items-center justify-between'}`}>
          <div className="flex items-center gap-3.5">
            <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] bg-[#155AFA] text-white shadow-sm">
              <box-icon name="file-blank" type="solid" color="#ffffff" size="22px"></box-icon>
            </div>
            <span className={`text-[20px] font-bold tracking-tight text-[#0F172A] whitespace-nowrap ${!sidebarOpen ? 'lg:hidden' : ''}`}>Thi Online</span>
          </div>
          
          <button 
            onClick={() => dispatch(toggleSidebar())}
            className={`hidden lg:flex shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors ${!sidebarOpen ? 'p-2 bg-slate-50' : 'p-1.5'}`}
            title={sidebarOpen ? "Thu gọn" : "Mở rộng"}
          >
            <box-icon name={sidebarOpen ? 'menu-alt-right' : 'menu'} size={sidebarOpen ? "26px" : "24px"} color="currentColor"></box-icon>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5 font-sans">
          {menuItems.map((item) => {
            const checkIsActive = (pathname, to) => {
              if (pathname === to) return true;
              if (to === '/teacher/exams') {
                return pathname.startsWith('/teacher/exams/') && !pathname.startsWith('/teacher/exams/create') && !pathname.startsWith('/teacher/exams/edit');
              }
              if (to === '/teacher/exams/create') {
                return pathname.startsWith('/teacher/exams/create') || pathname.startsWith('/teacher/exams/edit');
              }
              return pathname.startsWith(to + '/');
            };
            const isActive = checkIsActive(location.pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className="block"
                onClick={() => {
                  if (window.innerWidth < 1024) dispatch(setSidebar(false));
                }}
              >
                <div className={`group flex items-center gap-4 rounded-[12px] px-4 py-3.5 transition-colors duration-200 ${isActive ? `${item.bgClass} ${item.textClass} font-semibold` : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1E293B]'}`}>
                  <div className="flex items-center justify-center shrink-0">
                    <box-icon name={item.icon} size="22px" color={isActive ? item.hexColor : '#475569'}></box-icon>
                  </div>
                  <span className={`truncate text-[15px] ${!sidebarOpen ? 'lg:hidden' : ''}`}>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User & Logout Section */}
        <div className="border-t border-[#EBECEF] p-4 font-sans">
          {user ? (
            <div className={`mb-3 flex items-center gap-3 rounded-xl p-2 bg-transparent hover:bg-slate-50 transition-colors ${!sidebarOpen ? 'px-0 lg:hidden' : ''}`}>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#155AFA] text-[15px] font-bold text-white shadow-sm">
                {user.fullName?.charAt(0).toUpperCase()}
              </div>
              <div className={`overflow-hidden ${!sidebarOpen ? 'lg:hidden' : ''}`}>
                <p className="truncate text-[14.5px] font-bold text-slate-800">{user.fullName}</p>
                <p className="truncate text-[12.5px] text-slate-500">{user.username}</p>
              </div>
            </div>
          ) : null}
          <button
            className={`flex w-full items-center justify-center gap-2.5 rounded-xl border border-red-200 bg-red-50 text-red-600 px-3 py-3 text-[14px] font-bold transition-colors hover:bg-red-100 ${!sidebarOpen && 'px-0'}`}
            onClick={handleLogout}
            title="Đăng xuất"
          >
            <box-icon name="log-out-circle" type="regular" size="20px" color="currentColor"></box-icon>
            <span className={!sidebarOpen ? 'lg:hidden' : ''}>Đăng xuất</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
