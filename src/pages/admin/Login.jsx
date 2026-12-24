
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      navigate('/admin', { replace: true });

    } catch (error) {
      setMessage('Something went wrong. Please try again.');
      console.error(error);

    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="card mx-auto mt-24 max-w-sm space-y-4"
    >
      <h1 className="text-2xl font-bold">Admin login</h1>

      <input
        className="input"
        type="email"
        placeholder="Email"
        autoComplete="username"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        className="input"
        type="password"
        placeholder="Password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        className="btn w-full"
        type="submit"
        disabled={loading}
      >
        {loading ? 'Signing in...' : 'Sign in'}
      </button>

      {message && (
        <p className="text-sm text-red-500" role="alert">
          {message}
        </p>
      )}
    </form>
  );
}
