import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { toggleSidebar, setSidebar } from '../../store/slices/uiSlice';

const MainLayout = () => {
  const dispatch = useDispatch();
  const { sidebarOpen } = useSelector((s) => s.ui);

  useEffect(() => {
    let prevWidth = window.innerWidth;
    
    const handleResize = () => {
      const currentWidth = window.innerWidth;
      if (prevWidth >= 1024 && currentWidth < 1024) {
        dispatch(setSidebar(false));
      } else if (prevWidth < 1024 && currentWidth >= 1024) {
        dispatch(setSidebar(true));
      }
      prevWidth = currentWidth;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Sidebar />
      
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] lg:hidden transition-opacity"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      <div
        className={`min-h-screen flex flex-col transition-all duration-300 ml-0 ${sidebarOpen ? 'lg:ml-[260px]' : 'lg:ml-[80px]'}`}
      >
        <Header />
        <main className="flex-1 p-2 md:p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
