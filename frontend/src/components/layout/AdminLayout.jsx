import { Outlet } from 'react-router-dom';
import MainLayout from './MainLayout';

// Admin uses the same layout as Main for now
const AdminLayout = () => <MainLayout />;

export default AdminLayout;
