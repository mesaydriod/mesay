
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const initialForm = {
  school: '',
  program: '',
  start_year: '',
  end_year: '',
  description: '',
  sort_order: 0,
};

export default function Education() {
  const [education, setEducation] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function fetchEducation() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setEducation(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchEducation();
  }, []);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError('');
    setMessage('');

    const startYear = Number(form.start_year);
    const endYear = form.end_year
      ? Number(form.end_year)
      : null;

    if (
      !Number.isInteger(startYear) ||
      (endYear !== null && !Number.isInteger(endYear))
    ) {
      setError('Please enter valid years.');
      setSaving(false);
      return;
    }

    if (endYear !== null && endYear < startYear) {
      setError('End year cannot be earlier than start year.');
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from('education')
      .insert([{
        school: form.school.trim(),
        program: form.program.trim() || null,
        start_year: startYear,
        end_year: endYear,
        description: form.description.trim() || null,
        sort_order: Number(form.sort_order) || 0,
      }]);

    if (error) {
      setError(error.message);
    } else {
      setMessage('Education record added successfully!');
      setForm(initialForm);
      await fetchEducation();
    }

    setSaving(false);
  }

  async function deleteEducation(id) {
    if (!window.confirm('Are you sure you want to delete this education record?')) {
      return;
    }

    const { error } = await supabase
      .from('education')
      .delete()
      .eq('id', id);

    if (error) {
      setError(error.message);
    } else {
      setEducation((current) =>
        current.filter((item) => item.id !== id)
      );
      setMessage('Education record deleted successfully.');
    }
  }

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">Education</h1>

      <p className="mb-6 text-gray-500">
        Manage your academic background and education history.
      </p>

      <div className="mb-8 max-w-2xl rounded-xl border border-gray-200 p-6 dark:border-gray-700">
        <h2 className="mb-5 text-lg font-semibold">
          Add education
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">
              School / University *
            </label>
            <input
              name="school"
              value={form.school}
              onChange={handleChange}
              required
              placeholder="e.g. Wachamo University"
              className="w-full rounded-lg border border-gray-300 bg-transparent p-3 dark:border-gray-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Program / Degree
            </label>
            <input
              name="program"
              value={form.program}
              onChange={handleChange}
              placeholder="e.g. BSc in Software Engineering"
              className="w-full rounded-lg border border-gray-300 bg-transparent p-3 dark:border-gray-600"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Start year *
              </label>
              <input
                type="number"
                name="start_year"
                value={form.start_year}
                onChange={handleChange}
                required
                min="1900"
                max="2100"
                placeholder="2022"
                className="w-full rounded-lg border border-gray-300 bg-transparent p-3 dark:border-gray-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                End year
              </label>
              <input
                type="number"
                name="end_year"
                value={form.end_year}
                onChange={handleChange}
                min="1900"
                max="2100"
                placeholder="2027 (leave blank if ongoing)"
                className="w-full rounded-lg border border-gray-300 bg-transparent p-3 dark:border-gray-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              placeholder="Describe your studies, achievements, or relevant coursework..."
              className="w-full rounded-lg border border-gray-300 bg-transparent p-3 dark:border-gray-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Display order
            </label>
            <input
              type="number"
              name="sort_order"
              value={form.sort_order}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-transparent p-3 dark:border-gray-600"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          {message && <p className="text-sm text-green-600">{message}</p>}

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Adding...' : 'Add education'}
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">
          Education history
        </h2>

        {loading ? (
          <p className="text-gray-500">Loading education...</p>
        ) : education.length === 0 ? (
          <p className="text-gray-500">
            No education records added yet.
          </p>
        ) : (
          <div className="space-y-4">
            {education.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-gray-200 p-5 dark:border-gray-700"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">
                      {item.school}
                    </h3>

                    {item.program && (
                      <p className="mt-1 text-gray-600 dark:text-gray-400">
                        {item.program}
                      </p>
                    )}

                    <p className="mt-2 text-sm text-gray-500">
                      {item.start_year || ''}
                      {item.end_year
                        ? ` – ${item.end_year}`
                        : item.start_year
                          ? ' – Present'
                          : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteEducation(item.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>

                {item.description && (
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    {item.description}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
