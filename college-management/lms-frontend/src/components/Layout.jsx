import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const routeTitles = [
  { prefix: '/dashboard', title: 'Dashboard' },
  { prefix: '/profile', title: 'My Profile' },
  { prefix: '/students', title: 'Student Management' },
  { prefix: '/courses', title: 'Course Management' },
  { prefix: '/faculty/courses', title: 'Teaching Courses' },
  { prefix: '/faculty', title: 'Faculty Directory' },
  { prefix: '/student/courses', title: 'Course Catalog' },
];

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const matched = routeTitles.find((r) => pathname.startsWith(r.prefix));
  const pageTitle = matched ? matched.title : 'CampusLMS';

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar pageTitle={pageTitle} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default Layout;
