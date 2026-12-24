
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const BUCKET = 'portfolio-files';

const initialProfile = {
  full_name: '',
  headline: '',
  intro: '',
  about: '',
  email: '',
  phone: '',
  location: '',
  university: '',
  program: '',
  study_period: '',
  grad_year: '',
  linkedin_url: '',
  telegram_url: '',
  objective: '',
  strengths: '',
  cv_file: '',
  photo: '',
  github_url: '',
  available: true,
};

export default function Profile() {
  const [profile, setProfile] = useState(initialProfile);
  const [profileId, setProfileId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCV, setUploadingCV] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  // Get a public URL from a Supabase Storage path.
  function getFileUrl(path) {
    if (!path) return '';

    // Supports older records that may contain a full URL.
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }

    const { data } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(path);

    return data.publicUrl;
  }

  // Fetch profile from Supabase.
  async function fetchProfile() {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data, error } = await supabase
        .from('profile')
        .select('*')
        .order('id', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfileId(data.id);

        setProfile({
          full_name: data.full_name || '',
          headline: data.headline || '',
          intro: data.intro || '',
          about: data.about || '',
          email: data.email || '',
          phone: data.phone || '',
          location: data.location || '',
          university: data.university || '',
          program: data.program || '',
          study_period: data.study_period || '',
          grad_year: data.grad_year || '',
          linkedin_url: data.linkedin_url || '',
          telegram_url: data.telegram_url || '',
          objective: data.objective || '',
          strengths: data.strengths || '',
          cv_file: data.cv_file || '',
          photo: data.photo || '',
          github_url: data.github_url || '',
          available: data.available ?? true,
        });
      } else {
        setProfileId(null);
        setProfile(initialProfile);
      }
    } catch (err) {
      console.error('Fetch profile error:', err);
      setError(err.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  }

  // Handle text and checkbox changes.
  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));

    setMessage('');
    setError('');
  }

  // Validate URLs.
  function isValidUrl(value) {
    if (!value.trim()) return true;

    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol);
    } catch {
      return false;
    }
  }

  // Upload profile photo.
  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';

    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG, or WebP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Profile photo must be smaller than 5 MB.');
      return;
    }

    setUploadingPhoto(true);
    setError('');
    setMessage('');

    try {
      const extension = file.name.split('.').pop().toLowerCase();
      const filePath = `profile/photo-${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      setProfile((previous) => ({
        ...previous,
        photo: filePath,
      }));

      setMessage('Photo uploaded successfully. Click Save Profile to save it.');
    } catch (err) {
      console.error('Photo upload error:', err);
      setError(err.message || 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  // Upload CV.
  async function handleCVUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';

    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Please upload your CV in PDF format.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('CV must be smaller than 10 MB.');
      return;
    }

    setUploadingCV(true);
    setError('');
    setMessage('');

    try {
      const filePath = `cv/cv-${crypto.randomUUID()}.pdf`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: 'application/pdf',
        });

      if (uploadError) throw uploadError;

      setProfile((previous) => ({
        ...previous,
        cv_file: filePath,
      }));

      setMessage('CV uploaded successfully. Click Save Profile to save it.');
    } catch (err) {
      console.error('CV upload error:', err);
      setError(err.message || 'CV upload failed.');
    } finally {
      setUploadingCV(false);
    }
  }

  // Save profile to Supabase.
  async function handleSubmit(e) {
    e.preventDefault();

    setMessage('');
    setError('');

    if (!profile.full_name.trim()) {
      setError('Full name is required.');
      return;
    }

    const links = [
      ['GitHub', profile.github_url],
      ['LinkedIn', profile.linkedin_url],
      ['Telegram', profile.telegram_url],
    ];

    for (const [label, value] of links) {
      if (!isValidUrl(value)) {
        setError(`${label} URL is invalid.`);
        return;
      }
    }

    if (uploadingPhoto || uploadingCV) {
      setError('Please wait until file uploads finish.');
      return;
    }

    setSaving(true);

    try {
      const profileData = {
        full_name: profile.full_name.trim(),
        headline: profile.headline.trim(),
        intro: profile.intro.trim(),
        about: profile.about.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        location: profile.location.trim(),
        university: profile.university.trim(),
        program: profile.program.trim(),
        study_period: profile.study_period.trim(),
        grad_year: profile.grad_year.trim(),
        linkedin_url: profile.linkedin_url.trim(),
        telegram_url: profile.telegram_url.trim(),
        objective: profile.objective.trim(),
        strengths: profile.strengths.trim(),
        cv_file: profile.cv_file,
        photo: profile.photo,
        github_url: profile.github_url.trim(),
        available: profile.available,
      };

      let result;

      if (profileId !== null) {
        result = await supabase
          .from('profile')
          .update(profileData)
          .eq('id', profileId)
          .select('id')
          .single();
      } else {
        result = await supabase
          .from('profile')
          .insert(profileData)
          .select('id')
          .single();
      }

      if (result.error) throw result.error;

      setProfileId(result.data.id);
      setMessage('Profile saved successfully!');
    } catch (err) {
      console.error('Profile save error:', err);
      setError(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">
        Loading profile...
      </div>
    );
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white';

  const labelClass =
    'mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300';

  function renderInput(name, label, type = 'text', placeholder = '') {
    return (
      <div key={name}>
        <label htmlFor={name} className={labelClass}>
          {label}
        </label>
        <input
          id={name}
          name={name}
          type={type}
          value={profile[name]}
          onChange={handleChange}
          placeholder={placeholder || `Enter ${label.toLowerCase()}`}
          className={inputClass}
        />
      </div>
    );
  }

  function renderTextarea(name, label, rows = 4, placeholder = '') {
    return (
      <div key={name}>
        <label htmlFor={name} className={labelClass}>
          {label}
        </label>
        <textarea
          id={name}
          name={name}
          rows={rows}
          value={profile[name]}
          onChange={handleChange}
          placeholder={placeholder || `Enter ${label.toLowerCase()}`}
          className={inputClass}
        />
      </div>
    );
  }

  const photoUrl = getFileUrl(profile.photo);
  const cvUrl = getFileUrl(profile.cv_file);

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Page heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Profile Management
        </h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Manage your personal information, education, career details,
          profile photo and CV.
        </p>
      </div>

      {/* Notifications */}
      {message && (
        <div className="rounded-lg bg-green-50 p-3 text-green-700 dark:bg-green-950 dark:text-green-300">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Photo and CV */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-8">
          <h2 className="mb-6 text-xl font-semibold text-slate-900 dark:text-white">
            Profile Photo & CV
          </h2>

          <div className="grid gap-8 md:grid-cols-2">

            {/* Photo */}
            <div className="space-y-4">
              <h3 className="font-medium text-slate-800 dark:text-white">
                Profile Photo
              </h3>

              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Profile preview"
                  className="h-36 w-36 rounded-full border-4 border-slate-200 object-cover dark:border-slate-700"
                />
              ) : (
                <div className="flex h-36 w-36 items-center justify-center rounded-full bg-slate-100 text-4xl text-slate-400 dark:bg-slate-800">
                  👤
                </div>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700 dark:text-slate-300 dark:file:bg-blue-950 dark:file:text-blue-300"
              />

              <p className="text-xs text-slate-500">
                JPG, PNG or WebP. Maximum 5 MB.
              </p>

              {uploadingPhoto && (
                <p className="text-sm text-blue-600">
                  Uploading photo...
                </p>
              )}
            </div>

            {/* CV */}
            <div className="space-y-4">
              <h3 className="font-medium text-slate-800 dark:text-white">
                CV / Resume
              </h3>

              <div className="flex min-h-36 flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 p-4 dark:border-slate-700">
                <span className="text-4xl">📄</span>

                {cvUrl ? (
                  <div className="mt-3 flex flex-wrap justify-center gap-3">
                    <a
                      href={cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-600 hover:underline"
                    >
                      View CV
                    </a>

                    <a
                      href={cvUrl}
                      download
                      className="font-medium text-green-600 hover:underline"
                    >
                      Download CV
                    </a>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    No CV uploaded yet.
                  </p>
                )}
              </div>

              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleCVUpload}
                disabled={uploadingCV}
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700 dark:text-slate-300 dark:file:bg-blue-950 dark:file:text-blue-300"
              />

              <p className="text-xs text-slate-500">
                PDF only. Maximum 10 MB.
              </p>

              {uploadingCV && (
                <p className="text-sm text-blue-600">
                  Uploading CV...
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Personal information */}
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-8">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Personal Information
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            {renderInput('full_name', 'Full Name')}
            {renderInput('headline', 'Professional Headline')}
            {renderInput('email', 'Email Address', 'email')}
            {renderInput('phone', 'Phone Number', 'tel')}
            {renderInput('location', 'Location')}
          </div>

          {renderTextarea(
            'intro',
            'Introduction',
            4,
            'Write a short introduction for your portfolio...'
          )}

          {renderTextarea(
            'about',
            'About Me',
            6,
            'Write about yourself, your background, interests and experience...'
          )}
        </section>

        {/* Education */}
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-8">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Education Information
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            {renderInput('university', 'University')}
            {renderInput('program', 'Program / Degree')}
            {renderInput('study_period', 'Study Period')}
            {renderInput('grad_year', 'Expected Graduation Year')}
          </div>
        </section>

        {/* Career information */}
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-8">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Career Information
          </h2>

          {renderTextarea(
            'objective',
            'Career Objective',
            5,
            'Describe your career goals and the opportunities you are looking for...'
          )}

          {renderTextarea(
            'strengths',
            'Strengths',
            5,
            'Enter your strengths, one per line...'
          )}

          <div>
            <label className="flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                name="available"
                checked={profile.available}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              Available for opportunities
            </label>
          </div>
        </section>

        {/* Social links */}
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-8">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Social Media & Portfolio Links
          </h2>

          {renderInput('github_url', 'GitHub URL', 'url')}
          {renderInput('linkedin_url', 'LinkedIn URL', 'url')}
          {renderInput('telegram_url', 'Telegram URL', 'url')}
        </section>

        {/* Buttons */}
        <div className="flex flex-wrap justify-between gap-3">
          <button
            type="button"
            onClick={fetchProfile}
            disabled={saving || uploadingPhoto || uploadingCV}
            className="rounded-lg border border-slate-300 px-5 py-3 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
          >
            Reload Profile
          </button>

          <button
            type="submit"
            disabled={saving || uploadingPhoto || uploadingCV}
            className="rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
