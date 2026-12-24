
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

export default function Dashboard() {
  const [stats, setStats] = useState({
    projects: 0,
    featured: 0,
    skills: 0,
    certificates: 0,
    education: 0,
    messages: 0,
    unread: 0
  });

  const [recentMessages, setRecentMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError('');

        const [
          projectsResult,
          featuredResult,
          skillsResult,
          certificatesResult,
          educationResult,
          messagesResult,
          unreadResult,
          recentResult
        ] = await Promise.all([
          supabase.from('projects')
            .select('*', { count: 'exact', head: true }),

          supabase.from('projects')
            .select('*', { count: 'exact', head: true })
            .eq('featured', true),

          supabase.from('skills')
            .select('*', { count: 'exact', head: true }),

          supabase.from('certificates')
            .select('*', { count: 'exact', head: true }),

          supabase.from('education')
            .select('*', { count: 'exact', head: true }),

          supabase.from('messages')
            .select('*', { count: 'exact', head: true }),

          supabase.from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('is_read', false),

          supabase.from('messages')
            .select('id, name, body, created_at, is_read')
            .order('created_at', { ascending: false })
            .limit(5)
        ]);

        const results = [
          projectsResult,
          featuredResult,
          skillsResult,
          certificatesResult,
          educationResult,
          messagesResult,
          unreadResult,
          recentResult
        ];

        const failed = results.find(result => result.error);

        if (failed) {
          throw failed.error;
        }

        setStats({
          projects: projectsResult.count ?? 0,
          featured: featuredResult.count ?? 0,
          skills: skillsResult.count ?? 0,
          certificates: certificatesResult.count ?? 0,
          education: educationResult.count ?? 0,
          messages: messagesResult.count ?? 0,
          unread: unreadResult.count ?? 0
        });

        setRecentMessages(recentResult.data ?? []);

      } catch (err) {
        console.error('Dashboard loading error:', err);
        setError(err.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const statCards = [
    {
      label: 'Total Projects',
      value: stats.projects,
      icon: '💻',
      link: '/admin/projects'
    },
    {
      label: 'Featured Projects',
      value: stats.featured,
      icon: '⭐',
      link: '/admin/projects'
    },
    {
      label: 'Technical Skills',
      value: stats.skills,
      icon: '⚡',
      link: '/admin/skills'
    },
    {
      label: 'Certificates',
      value: stats.certificates,
      icon: '🏆',
      link: '/admin/certificates'
    },
    {
      label: 'Education',
      value: stats.education,
      icon: '🎓',
      link: '/admin/education'
    },
    {
      label: 'Total Messages',
      value: stats.messages,
      icon: '✉️',
      link: '/admin/messages'
    },
    {
      label: 'Unread Messages',
      value: stats.unread,
      icon: '🔔',
      link: '/admin/messages'
    }
  ];

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Dashboard heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome to your portfolio administration panel.
          </p>
        </div>

        <Link to="/admin/projects" className="btn">
          Manage projects
        </Link>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((item) => (
          <Link
            to={item.link}
            key={item.label}
            className="card transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {item.value}
                </p>
              </div>

              <span className="text-3xl">
                {item.icon}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent messages */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Latest Messages
          </h2>

          <Link
            to="/admin/messages"
            className="text-sm text-blue-500 hover:underline"
          >
            View all
          </Link>
        </div>

        {recentMessages.length === 0 ? (
          <p className="py-6 text-center text-slate-500">
            No messages received yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {recentMessages.map((message) => (
              <div
                key={message.id}
                className="flex flex-wrap items-start justify-between gap-3 py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">
                      {message.name}
                    </p>

                    {!message.is_read && (
                      <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        New
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-slate-500">
                    {message.body}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(message.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
