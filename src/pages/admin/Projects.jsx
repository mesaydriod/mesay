import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

import {
  Code2,
  ExternalLink,
  Pencil,
  Trash2
} from 'lucide-react';

const emptyForm = {
  title: '',
  description: '',
  technologies: '',
  github_url: '',
  demo_url: '',
  status: 'completed',
  sort_order: 0,
  image_url: '',
  featured: false,
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setProjects(data || []);
    }

    setLoading(false);
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setImageFile(null);

    const fileInput = document.getElementById('project-image');
    if (fileInput) fileInput.value = '';
  }

  function editProject(project) {
    setEditingId(project.id);

    setForm({
      title: project.title || '',
      description: project.description || '',
      technologies: (project.technologies || []).join(', '),
      github_url: project.github_url || '',
      demo_url: project.demo_url || '',
      status: project.status || 'completed',
      sort_order: project.sort_order ?? 0,
      image_url: project.image_url || '',
      featured: project.featured || false,
    });

    setImageFile(null);
    setMessage('');
    setError('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function uploadImage() {
    if (!imageFile) return form.image_url;

    const fileExtension = imageFile.name.split('.').pop();
    const filePath = `${Date.now()}-${crypto.randomUUID()}.${fileExtension}`;

    const { error: uploadError } = await supabase.storage
      .from('project-images')
      .upload(filePath, imageFile, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('project-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const imageUrl = await uploadImage();

      const projectData = {
        title: form.title.trim(),
        description: form.description.trim(),
        technologies: form.technologies
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        github_url: form.github_url.trim() || null,
        demo_url: form.demo_url.trim() || null,
        status: form.status,
        sort_order: Number(form.sort_order) || 0,
        image_url: imageUrl || null,
        featured: form.featured,
      };

      let result;

      if (editingId) {
        result = await supabase
          .from('projects')
          .update(projectData)
          .eq('id', editingId);
      } else {
        result = await supabase
          .from('projects')
          .insert([projectData]);
      }

      if (result.error) throw result.error;

      setMessage(
        editingId
          ? 'Project updated successfully!'
          : 'Project added successfully!'
      );

      resetForm();
      await fetchProjects();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteProject(project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"?`
    );

    if (!confirmed) return;

    setError('');
    setMessage('');

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', project.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage('Project deleted successfully!');
    await fetchProjects();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Projects</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Manage your portfolio projects.
        </p>
      </div>

      {message && (
        <div className="rounded-lg bg-green-100 p-3 text-green-800 dark:bg-green-900/30 dark:text-green-300">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-100 p-3 text-red-800 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Add / Edit Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-6 text-xl font-semibold">
          {editingId ? 'Edit Project' : 'Add New Project'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Project Title *
            </label>
            <input
              required
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Patient Queue Management System"
              className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Description *
            </label>
            <textarea
              required
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              placeholder="Describe what your project does..."
              className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Technologies (comma separated)
            </label>
            <input
              name="technologies"
              value={form.technologies}
              onChange={handleChange}
              placeholder="Java, MySQL, Java Swing"
              className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                GitHub URL
              </label>
              <input
                type="url"
                name="github_url"
                value={form.github_url}
                onChange={handleChange}
                placeholder="https://github.com/username/project"
                className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Live Demo URL
              </label>
              <input
                type="url"
                name="demo_url"
                value={form.demo_url}
                onChange={handleChange}
                placeholder="https://example.com"
                className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700"
              />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Project Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="completed">Completed</option>
                <option value="in_progress">In Progress</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Display Order
              </label>
              <input
                type="number"
                name="sort_order"
                value={form.sort_order}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Project Image
            </label>
            <input
              id="project-image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                if (file && file.size > 5 * 1024 * 1024) {
                  setError('Image must be 5 MB or smaller.');
                  e.target.value = '';
                  setImageFile(null);
                  return;
                }
                setError('');
                setImageFile(file);
              }}
              className="w-full rounded-lg border border-slate-300 p-3 dark:border-slate-700"
            />
            <p className="mt-1 text-xs text-slate-500">
              PNG, JPG or WebP. Maximum size: 5 MB.
            </p>

            {form.image_url && !imageFile && (
              <img
                src={form.image_url}
                alt="Current project"
                className="mt-3 h-32 w-48 rounded-lg object-cover"
              />
            )}

            {imageFile && (
              <p className="mt-2 text-sm text-slate-500">
                Selected: {imageFile.name}
              </p>
            )}
          </div>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              onChange={handleChange}
              className="h-4 w-4"
            />
            <span className="text-sm font-medium">
              Feature this project on my homepage
            </span>
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Project'
                  : 'Add Project'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-5 py-3 dark:border-slate-700"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Projects List */}
    
      {/* Projects List - Professional Table Layout */}
      <section className="space-y-4">

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Content
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Your Projects ({projects.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={fetchProjects}
            className="rounded-lg border border-slate-700 px-4 py-2
              text-sm text-slate-300 transition hover:bg-slate-800"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-400">
            Loading projects...
          </p>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700
            p-10 text-center text-slate-400">
            No projects found.
          </div>
        ) : (

          <div className="overflow-x-auto rounded-2xl border
            border-slate-800 bg-slate-900/80 shadow-xl">

            <table className="w-full min-w-[750px] text-left">

              <thead className="border-b border-slate-800 bg-slate-800/40">
                <tr className="text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-5">Title</th>
                  <th className="px-5 py-5">Status</th>
                  <th className="px-5 py-5">Links</th>
                  <th className="px-5 py-5 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">

                {projects.map((project) => (

                  <tr
                    key={project.id}
                    className="transition hover:bg-slate-800/50"
                  >

                    {/* Project title and technologies */}
                    <td className="px-5 py-5">
                      <div className="font-semibold text-white">
                        {project.title}
                        {project.featured && (
                          <span className="ml-2 text-amber-400">★</span>
                        )}
                      </div>

                      <p className="mt-1 text-sm text-slate-400">
                        {(project.technologies || []).join(', ')}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-5">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1.5
                          text-xs font-semibold ${
                          project.status === 'completed'
                            ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
                            : 'border-amber-500/20 bg-amber-500/10 text-amber-300'
                        }`}
                      >
                        {project.status === 'completed'
                          ? 'Completed'
                          : 'In Progress'}
                      </span>
                    </td>

                    {/* Project links */}
                    <td className="px-5 py-5">
                      <div className="flex items-center gap-2">

                        {project.github_url && (
                          <a
                            href={project.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="GitHub Repository"
                            className="rounded-lg border border-slate-700
                              p-2 text-slate-300 transition
                              hover:border-blue-500 hover:text-blue-400"
                          >
                            <Code2 size={20} />
                          </a>
                        )}

                        {project.demo_url && (
                          <a
                            href={project.demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Live Demo"
                            className="rounded-lg border border-slate-700
                              p-2 text-slate-300 transition
                              hover:border-blue-500 hover:text-blue-400"
                          >
                            <ExternalLink size={20} />
                          </a>
                        )}

                        {!project.github_url && !project.demo_url && (
                          <span className="text-xs text-slate-500">
                            No links
                          </span>
                        )}

                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-5">
                      <div className="flex items-center justify-end gap-2">

                        <button
                          type="button"
                          onClick={() => editProject(project)}
                          title="Edit Project"
                          className="rounded-lg p-2 text-blue-400
                            transition hover:bg-blue-500/10"
                        >
                          <Pencil size={20} />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteProject(project)}
                          title="Delete Project"
                          className="rounded-lg border border-red-500/20
                            bg-red-500/10 p-2 text-red-400
                            transition hover:bg-red-500/20"
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
