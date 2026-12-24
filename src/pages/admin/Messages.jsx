
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchMessages() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setMessages(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchMessages();
  }, []);

  async function markAsRead(id) {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('id', id);

    if (error) {
      setError(error.message);
    } else {
      setMessages((current) =>
        current.map((item) =>
          item.id === id ? { ...item, is_read: true } : item
        )
      );
    }
  }

  async function markAsUnread(id) {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: false })
      .eq('id', id);

    if (error) {
      setError(error.message);
    } else {
      setMessages((current) =>
        current.map((item) =>
          item.id === id ? { ...item, is_read: false } : item
        )
      );
    }
  }

  async function deleteMessage(id) {
    if (!window.confirm('Are you sure you want to delete this message?')) {
      return;
    }

    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', id);

    if (error) {
      setError(error.message);
    } else {
      setMessages((current) =>
        current.filter((item) => item.id !== id)
      );
    }
  }

  const unreadCount = messages.filter((item) => !item.is_read).length;

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="mt-1 text-gray-500">
            Messages received from your portfolio visitors.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchMessages}
          disabled={loading}
          className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
          <p className="text-sm text-gray-500">Total messages</p>
          <p className="mt-2 text-3xl font-bold">{messages.length}</p>
        </div>

        <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
          <p className="text-sm text-gray-500">Unread messages</p>
          <p className="mt-2 text-3xl font-bold">{unreadCount}</p>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Loading messages...</p>
      ) : messages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
          <h2 className="text-lg font-semibold">No messages yet</h2>
          <p className="mt-2 text-gray-500">
            Messages submitted by visitors will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((item) => (
            <article
              key={item.id}
              className={`rounded-xl border p-5 ${
                item.is_read
                  ? 'border-gray-200 dark:border-gray-700'
                  : 'border-blue-300 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/20'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{item.name}</h2>

                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        item.is_read
                          ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                      }`}
                    >
                      {item.is_read ? 'Read' : 'Unread'}
                    </span>
                  </div>

                  <a
                    href={`mailto:${item.email}`}
                    className="mt-1 inline-block text-sm text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {item.email}
                  </a>
                </div>

                <p className="text-xs text-gray-500">
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </div>

              {item.subject && (
                <h3 className="mt-4 font-medium">
                  {item.subject}
                </h3>
              )}

              <p className="mt-3 whitespace-pre-wrap leading-relaxed text-gray-600 dark:text-gray-300">
                {item.body}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`mailto:${item.email}?subject=${encodeURIComponent(
                    `Re: ${item.subject || 'Your message'}`
                  )}`}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                >
                  Reply by email
                </a>

                {item.is_read ? (
                  <button
                    type="button"
                    onClick={() => markAsUnread(item.id)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-600"
                  >
                    Mark unread
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => markAsRead(item.id)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-600"
                  >
                    Mark as read
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => deleteMessage(item.id)}
                  className="rounded-lg px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
