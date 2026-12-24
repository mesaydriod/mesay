
import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';
import { supabase } from '../lib/supabase';

const links = [
  'Dashboard',
  'Profile',
  'Projects',
  'Skills',
  'Certificates',
  'Education',
  'Messages'
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Logout failed:', error.message);
      return;
    }

    navigate('/admin/login', { replace: true });
  }

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-screen w-64 shrink-0 flex-col
          border-r border-slate-200 bg-white p-4
          transition-transform duration-300
          dark:border-slate-800 dark:bg-slate-900

          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}

          md:sticky md:top-0 md:z-30
          md:h-screen md:w-56 md:translate-x-0
        `}
      >
        {/* Logo / Admin title */}
        <div className="mb-8 flex items-center justify-between">
          <p className="text-xl font-bold text-slate-900 dark:text-white">
            Admin Panel
          </p>

          {/* Mobile close button */}
          <button
            onClick={closeMobileMenu}
            className="rounded-lg p-2 text-xl hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">

          {links.map((label) => (
            <NavLink
              key={label}
              to={
                label === 'Dashboard'
                  ? '/admin'
                  : `/admin/${label.toLowerCase()}`
              }
              end
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                `rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'btn'
                    : 'btn-ghost'
                }`
              }
            >
              {label}
            </NavLink>
          ))}

          <div className="my-3 border-t border-slate-200 dark:border-slate-700" />

          <Link
            to="/"
            onClick={closeMobileMenu}
            className="btn-ghost"
          >
            View site
          </Link>

          <button
            onClick={handleLogout}
            className="btn-ghost text-left"
          >
            Log out
          </button>

        </nav>

        <div className="border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-700">
          Portfolio Admin Panel
        </div>
      </aside>

      {/* Main content */}
      <div className="min-w-0 flex-1">

        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 p-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 sm:p-4">

          <div className="flex items-center gap-3">

            {/* Hamburger - mobile only */}
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-lg hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 md:hidden"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              ☰
            </button>

            <h1 className="text-base font-semibold text-slate-800 dark:text-white sm:text-lg">
              Admin Dashboard
            </h1>

          </div>

          <ThemeToggle />

        </header>

        {/* Page content */}
        <main className="w-full min-w-0 p-3 sm:p-4 md:p-6">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
