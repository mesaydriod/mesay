
import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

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

async function handleLogout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error('Logout failed:', error.message);
    return;
  }

  navigate('/admin/login', { replace: true });
}
  const [open, setOpen] = useState(window.innerWidth >= 768);

  return (
    <div className="flex min-h-screen">
      {open && (
        <aside className="w-56 shrink-0 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-6 text-xl font-bold">Admin</p>

          <nav className="flex flex-col gap-1">
            {links.map((label) => (
              <NavLink
                key={label}
                to={
                  label === 'Dashboard'
                    ? '/admin'
                    : `/admin/${label.toLowerCase()}`
                }
                end
                className={({ isActive }) =>
                  isActive ? 'btn' : 'btn-ghost'
                }
              >
                {label}
              </NavLink>
            ))}

            <Link to="/" className="btn-ghost">
              View site
            </Link>

            <Link to="/admin/login" className="btn-ghost">
              Log out
            </Link>
          </nav>
        </aside>
      )}

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 p-3 dark:border-slate-800">
          <button
            className="btn-ghost"
            onClick={() => setOpen(!open)}
          >
            ☰ Menu
          </button>

          <ThemeToggle />
        </header>

        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
