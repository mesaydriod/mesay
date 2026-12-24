
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function Skills() {
  const [skills, setSkills] = useState([]);

  const initialForm = {
    category: '',
    name: '',
    sort_order: 0,
  };

  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Fetch skills from Supabase
  async function fetchSkills() {
    setLoading(true);
    setError('');

    try {
      const { data, error: fetchError } = await supabase
        .from('skills')
        .select('*')
        .order('category', { ascending: true })
        .order('sort_order', { ascending: true });

      if (fetchError) throw fetchError;

      setSkills(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load skills.');
    } finally {
      setLoading(false);
    }
  }

  // Load skills when page opens
  useEffect(() => {
    fetchSkills();
  }, []);

  // Handle input changes
  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Add or update a skill
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const skillData = {
        name: form.name.trim(),
        category: form.category.trim() || null,
        sort_order: Number(form.sort_order) || 0,
      };

      if (!skillData.name) {
        throw new Error('Please enter a skill name.');
      }

      if (editingId !== null) {
        // Update existing skill
        const { error: updateError } = await supabase
          .from('skills')
          .update(skillData)
          .eq('id', editingId);

        if (updateError) throw updateError;

        setMessage('Skill updated successfully!');
      } else {
        // Add new skill
        const { error: insertError } = await supabase
          .from('skills')
          .insert([skillData]);

        if (insertError) throw insertError;

        setMessage('Skill added successfully!');
      }

      // Reset form
      setForm(initialForm);
      setEditingId(null);

      // Refresh skills
      await fetchSkills();

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  }

  // Start editing a skill
  function editSkill(skill) {
    setEditingId(skill.id);

    setForm({
      category: skill.category || '',
      name: skill.name || '',
      sort_order: skill.sort_order ?? 0,
    });

    setError('');
    setMessage('');

    // Scroll to form
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  // Cancel editing
  function cancelEdit() {
    setEditingId(null);
    setForm(initialForm);
    setError('');
    setMessage('');
  }

  // Delete a skill
  async function deleteSkill(id) {
    if (!window.confirm('Are you sure you want to delete this skill?')) {
      return;
    }

    setError('');
    setMessage('');

    try {
      const { error: deleteError } = await supabase
        .from('skills')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      setSkills((current) =>
        current.filter((skill) => skill.id !== id)
      );

      if (editingId === id) {
        cancelEdit();
      }

      setMessage('Skill deleted successfully.');

    } catch (err) {
      setError(err.message || 'Failed to delete skill.');
    }
  }

  return (
    <div className="p-4 sm:p-6">

      {/* Page heading */}
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
          Skills
        </h1>

        <p className="text-gray-500 dark:text-gray-400">
          Manage the skills displayed on your portfolio.
        </p>
      </div>

      {/* Add / Edit skill form */}
      <div className="mb-8 max-w-2xl rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">

        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {editingId !== null ? 'Edit Skill' : 'Skill Library'}
          </h2>

          {editingId !== null && (
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
              Editing
            </span>
          )}
        </div>

        <h3 className="mb-4 font-medium text-gray-700 dark:text-gray-300">
          {editingId !== null
            ? 'Update skill information'
            : 'Add a new skill'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Category
            </label>

            <input
              type="text"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Frontend, Backend, Networking"
              className="w-full rounded-lg border border-gray-300 bg-transparent p-3 text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:text-white"
            />
          </div>

          {/* Skill name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Skill *
            </label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="e.g. React, Java, Cisco Networking"
              className="w-full rounded-lg border border-gray-300 bg-transparent p-3 text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:text-white"
            />
          </div>

          {/* Sort order */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Display Order
            </label>

            <input
              type="number"
              name="sort_order"
              value={form.sort_order}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-transparent p-3 text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:text-white"
            />

            <p className="mt-1 text-xs text-gray-400">
              Lower numbers appear first within their category.
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
              <p className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          )}

          {/* Success message */}
          {message && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-900/20">
              <p className="text-sm text-green-600 dark:text-green-400">
                {message}
              </p>
            </div>
          )}

          {/* Form buttons */}
          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : editingId !== null
                  ? 'Save Changes'
                  : 'Add Skill'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </div>

      {/* Skills list */}
      <div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Your Skills
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {skills.length} {skills.length === 1 ? 'skill' : 'skills'} available
            </p>
          </div>

          <button
            type="button"
            onClick={fetchSkills}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>

        </div>

        {/* Loading state */}
        {loading ? (

          <p className="py-6 text-gray-500 dark:text-gray-400">
            Loading skills...
          </p>

        ) : skills.length === 0 ? (

          <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400">
              No skills added yet.
            </p>
          </div>

        ) : (

          <div className="space-y-5">

            {Object.entries(
              skills.reduce((groups, skill) => {
                const category = skill.category || 'Other';

                if (!groups[category]) {
                  groups[category] = [];
                }

                groups[category].push(skill);

                return groups;
              }, {})
            ).map(([category, items]) => (

              <div
                key={category}
                className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900"
              >

                {/* Category heading */}
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {category}
                  </h3>

                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                    {items.length} skills
                  </span>
                </div>

                {/* Skills */}
                <div className="space-y-2">

                  {items.map((skill) => (

                    <div
                      key={skill.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg p-3 transition-colors ${
                        editingId === skill.id
                          ? 'border border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900/20'
                          : 'bg-gray-50 dark:bg-gray-800'
                      }`}
                    >

                      {/* Skill information */}
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {skill.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Order: {skill.sort_order ?? 0}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex shrink-0 items-center gap-2">

                        <button
                          type="button"
                          onClick={() => editSkill(skill)}
                          disabled={saving}
                          className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100 disabled:opacity-50 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteSkill(skill.id)}
                          disabled={saving}
                          className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                  ))}

                </div>
              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}
