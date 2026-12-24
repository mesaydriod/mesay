
import { useEffect, useState } from 'react';

import { supabase } from '../lib/supabase';
import ThemeToggle from '../components/ThemeToggle.jsx';

const BUCKET = 'portfolio-files';

// ======================================================
// DEFAULT PROFILE VALUES
// ======================================================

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

// ======================================================
// SUPABASE STORAGE URL
// ======================================================

function getFileUrl(path) {
  if (!path) return '';

  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(path);

  return data?.publicUrl || '';
}

// ======================================================
// NAVIGATION SECTIONS
// ======================================================

const sections = [
  'About',
  'Skills',
  'Projects',
  'Education',
  'Certificates',
  'Contact',
];

// ======================================================
// REUSABLE SECTION COMPONENT
// ======================================================

function Section({ title, children }) {
  const sectionWidth = {
  Education: 'max-w-4xl',
  Projects: 'max-w-6xl',
  Certificates: 'max-w-5xl',
};

  return (
    <section
      id={title.toLowerCase()}
      className="mx-auto w-full max-w-7xl scroll-mt-20 px-6 py-16 lg:px-10"
    >
      <div
        className={`mx-auto w-full ${sectionWidth[title] || ''}`}
      >
        <h2 className="mb-8 text-3xl font-bold">
          {title}
        </h2>

        {children}
      </div>
    </section>
  );
}



// ======================================================
// NAVIGATION COMPONENT
// ======================================================

function Navbar({ profile }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <nav className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between px-6 py-4 lg:px-10">

        <a href="#top" className="text-xl font-bold">
          {profile.full_name || 'My Portfolio'}
        </a>

        <div className="flex items-center gap-2 md:order-last">
          <ThemeToggle />

          <button
            type="button"
            className="btn-ghost md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            ☰ Menu
          </button>
        </div>

        <div
          className={`${
            open ? 'flex' : 'hidden'
          } w-full flex-col md:ml-auto md:flex md:w-auto md:flex-row`}
        >
          {sections.map((section) => (
            <a
              key={section}
              href={`#${section.toLowerCase()}`}
              className="btn-ghost"
              onClick={() => setOpen(false)}
            >
              {section}
            </a>
          ))}
        </div>

      </nav>
    </header>
  );
}

// ======================================================
// CONTACT FORM
// ======================================================

function ContactForm() {
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  async function send(e) {
    e.preventDefault();

    if (sending) return;

    setSending(true);
    setSuccess('');
    setError('');

    const form = e.currentTarget;
    const formData = new FormData(form);

    const name = formData.get('name')?.toString().trim() || '';
    const email = formData.get('email')?.toString().trim() || '';
    const subject = formData.get('subject')?.toString().trim() || '';
    const body = formData.get('message')?.toString().trim() || '';

    // Validate trimmed values.
    if (!name || !email || !body) {
      setError('Please complete all required fields.');
      setSending(false);
      return;
    }

    try {
      const { error: insertError } = await supabase
        .from('messages')
        .insert([
          {
            name,
            email,
            subject: subject || null,
            body,
          },
        ]);

      if (insertError) throw insertError;

      setSuccess('Your message has been sent successfully!');
      form.reset();

    } catch (err) {
      console.error('Error sending message:', err);

      setError(
        err.message || 'Unable to send your message. Please try again.'
      );

    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={send}
      className="card max-w-xl space-y-3"
    >
      <input
        className="input"
        name="name"
        type="text"
        placeholder="Your name"
        required
        maxLength={100}
      />

      <input
        className="input"
        name="email"
        type="email"
        placeholder="Your email address"
        required
        maxLength={150}
      />

      <input
        className="input"
        name="subject"
        type="text"
        placeholder="Subject (optional)"
        maxLength={150}
      />

      <textarea
        className="input"
        name="message"
        rows={5}
        placeholder="Your message"
        required
        maxLength={1500}
      />

      {success && (
        <p className="text-sm text-green-600 dark:text-green-400">
          {success}
        </p>
      )}

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        className="btn"
        type="submit"
        disabled={sending}
      >
        {sending ? 'Sending...' : 'Send message'}
      </button>
    </form>
  );
}

// ======================================================
// MAIN HOMEPAGE
// ======================================================

export default function Home() {

  // PROFILE
  const [profile, setProfile] = useState(initialProfile);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [profileImageError, setProfileImageError] = useState(false);

  // SKILLS
  const [skills, setSkills] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [skillError, setSkillError] = useState('');

  // PROJECTS
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectError, setProjectError] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [brokenProjectImages, setBrokenProjectImages] = useState({});

  // EDUCATION
  const [education, setEducation] = useState([]);
  const [loadingEducation, setLoadingEducation] = useState(true);
  const [educationError, setEducationError] = useState('');

  // CERTIFICATES
  const [certificates, setCertificates] = useState([]);
  const [loadingCertificates, setLoadingCertificates] = useState(true);
  const [certificateError, setCertificateError] = useState('');
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [brokenCertificateImages, setBrokenCertificateImages] = useState({});

  // ====================================================
  // FETCH PROFILE
  // ====================================================

  useEffect(() => {
    async function fetchProfile() {
      setLoadingProfile(true);
      setProfileError('');

      try {
        const { data, error } = await supabase
          .from('profile')
          .select('*')
          .order('id', { ascending: true })
          .limit(1)
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          setProfileError('No profile found in Supabase.');
          return;
        }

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

      } catch (err) {
        console.error('Error fetching profile:', err);

        setProfileError(
          err.message || 'Unable to load profile information.'
        );

      } finally {
        setLoadingProfile(false);
      }
    }

    fetchProfile();
  }, []);

  // ====================================================
  // FETCH SKILLS
  // ====================================================

  useEffect(() => {
    async function fetchSkills() {
      setLoadingSkills(true);
      setSkillError('');

      try {
        const { data, error } = await supabase
          .from('skills')
          .select('*')
          .order('category', { ascending: true })
          .order('sort_order', { ascending: true });

        if (error) throw error;

        setSkills(data || []);

      } catch (err) {
        console.error('Error fetching skills:', err);

        setSkillError(
          err.message || 'Unable to load skills.'
        );

      } finally {
        setLoadingSkills(false);
      }
    }

    fetchSkills();
  }, []);

  // ====================================================
  // FETCH PROJECTS
  // ====================================================

  useEffect(() => {
    async function fetchProjects() {
      setLoadingProjects(true);
      setProjectError('');

      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .order('featured', { ascending: false })
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false });

        if (error) throw error;

        setProjects(data || []);

      } catch (err) {
        console.error('Error fetching projects:', err);

        setProjectError(
          err.message || 'Unable to load projects. Please try again later.'
        );

      } finally {
        setLoadingProjects(false);
      }
    }

    fetchProjects();
  }, []);

  // ====================================================
  // FETCH EDUCATION
  // ====================================================

  useEffect(() => {
    async function fetchEducation() {
      setLoadingEducation(true);
      setEducationError('');

      try {
        const { data, error } = await supabase
          .from('education')
          .select('*')
          .order('sort_order', { ascending: true });

        if (error) throw error;

        setEducation(data || []);

      } catch (err) {
        console.error('Error fetching education:', err);

        setEducationError(
          err.message || 'Unable to load education.'
        );

      } finally {
        setLoadingEducation(false);
      }
    }

    fetchEducation();
  }, []);

  // ====================================================
  // FETCH CERTIFICATES
  // ====================================================

  useEffect(() => {
    async function fetchCertificates() {
      setLoadingCertificates(true);
      setCertificateError('');

      try {
        const { data, error } = await supabase
          .from('certificates')
          .select('*')
          .order('issued_on', { ascending: false });

        if (error) throw error;

        setCertificates(data || []);

      } catch (err) {
        console.error('Error fetching certificates:', err);

        setCertificateError(
          err.message || 'Unable to load certificates.'
        );

      } finally {
        setLoadingCertificates(false);
      }
    }

    fetchCertificates();
  }, []);

  // ====================================================
  // CLOSE MODALS WITH ESCAPE KEY
  // ====================================================

  useEffect(() => {
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setSelectedProject(null);
        setSelectedCertificate(null);
      }
    }

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // ====================================================
  // STORAGE URLS
  // ====================================================

  const photoUrl = getFileUrl(profile.photo);
  const cvUrl = getFileUrl(profile.cv_file);

  // ====================================================
  // GROUP SKILLS BY CATEGORY
  // ====================================================

  const groupedSkills = skills.reduce((groups, skill) => {
    const category = skill.category || 'Other';

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push(skill);

    return groups;
  }, {});

  // ====================================================
  // MAIN RETURN
  // ====================================================

  return (
    <div id="top" className="min-h-screen">

      {/* ================================================
          NAVIGATION
      ================================================= */}

      <Navbar profile={profile} />

      {/* PROFILE LOADING */}

      {loadingProfile && (
        <div className="py-4 text-center text-slate-500">
          Loading profile...
        </div>
      )}

      {profileError && (
        <div className="mx-auto max-w-5xl px-4 py-4 text-center text-red-500">
          {profileError}
        </div>
      )}

      {/* ================================================
          HERO SECTION
      ================================================= */}

      <section className="mx-auto flex w-full max-w-7xl flex-col-reverse items-center gap-12 px-6 py-24 md:flex-row md:justify-between lg:px-10">

        <div className="flex-1">

          <h1 className="text-4xl font-bold md:text-6xl">
            {profile.full_name || 'Your Name'}
          </h1>

          <p className="mt-3 text-2xl text-indigo-600 dark:text-indigo-400">
            {profile.headline || 'Your Professional Headline'}
          </p>

          <p className="mt-4 max-w-md text-slate-600 dark:text-slate-400">
            {profile.intro || 'Welcome to my portfolio.'}
          </p>

          {profile.available && (
            <p className="mt-4 text-sm font-medium text-green-600 dark:text-green-400">
              Available for opportunities
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">

            <a href="#projects" className="btn">
              View projects
            </a>

            <a href="#contact" className="btn-ghost">
              Contact me
            </a>

            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                Download CV
              </a>
            )}

          </div>
        </div>

        {/* PROFILE PHOTO */}

        <div className="shrink-0">

          {photoUrl && !profileImageError ? (
            <img
              src={photoUrl}
              alt={profile.full_name || 'Profile photo'}
              onError={() => setProfileImageError(true)}
              className="h-56 w-56 rounded-full object-cover shadow-lg"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center rounded-full bg-slate-200 text-slate-500 dark:bg-slate-800">
              No profile photo
            </div>
          )}

        </div>

      </section>

      {/* ================================================
          ABOUT SECTION
      ================================================= */}

      <Section title="About">

        <div className="grid gap-8 md:grid-cols-2">

          {/* INTRODUCTION AND OBJECTIVE */}

          <div className="space-y-6">

            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Who I Am
              </p>

              <p className="text-lg leading-8 text-slate-700 dark:text-slate-300">
                {profile.about || 'About information will appear here.'}
              </p>
            </div>

            {profile.objective && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">

                <div className="mb-3 flex items-center gap-3">

                  <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400">
                    <span>🎯</span>
                  </div>

                  <h3 className="text-lg font-semibold">
                    Career Objective
                  </h3>

                </div>

                <p className="leading-7 text-slate-600 dark:text-slate-400">
                  {profile.objective}
                </p>

              </div>
            )}

            {profile.location && (
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <span>📍</span>
                <span>{profile.location}</span>
              </div>
            )}

          </div>

          {/* STRENGTHS */}

          <div>

            <h3 className="mb-5 text-xl font-semibold">
              My Strengths
            </h3>

            {profile.strengths ? (

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                {profile.strengths
                  .split('\n')
                  .map((strength) => strength.trim())
                  .filter(Boolean)
                  .map((strength, index) => {

                    const icons = [
                      '🧠',
                      '📚',
                      '🤝',
                      '🚀',
                      '💡',
                      '⚡',
                    ];

                    return (
                      <div
                        key={index}
                        className="rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <span className="mb-3 block text-2xl">
                          {icons[index % icons.length]}
                        </span>

                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {strength}
                        </p>

                      </div>
                    );
                  })}

              </div>

            ) : (
              <p className="text-slate-500">
                Strengths will appear here.
              </p>
            )}

          </div>

        </div>

      </Section>

      {/* ================================================
          SKILLS SECTION
      ================================================= */}

      <Section title="Skills">

        {loadingSkills ? (

          <div className="py-12 text-center text-slate-500">
            Loading skills...
          </div>

        ) : skillError ? (

          <div className="rounded-lg bg-red-100 p-4 text-red-700">
            {skillError}
          </div>

        ) : skills.length === 0 ? (

          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">

            <h3 className="text-xl font-semibold">
              No skills available yet
            </h3>

            <p className="mt-2 text-slate-500">
              Skills added through the admin dashboard will appear here.
            </p>

          </div>

        ) : (

          <div className="grid gap-4 md:grid-cols-3">

            {Object.entries(groupedSkills).map(([group, list]) => (

              <div key={group} className="card">

                <h3 className="mb-3 font-semibold">
                  {group}
                </h3>

                <div className="flex flex-wrap gap-2">

                  {list.map((skill) => (
                    <span
                      key={skill.id}
                      className="rounded-full bg-slate-200 px-3 py-1 text-sm dark:bg-slate-800"
                    >
                      {skill.name}
                    </span>
                  ))}

                </div>

              </div>

            ))}

          </div>

        )}

      </Section>

      {/* ================================================
          PROJECTS SECTION
      ================================================= */}

      <Section title="Projects">

        {loadingProjects ? (

          <div className="py-12 text-center text-slate-500">
            Loading projects...
          </div>

        ) : projectError ? (

          <div className="rounded-xl bg-red-100 p-4 text-red-700">
            {projectError}
          </div>

        ) : projects.length === 0 ? (

          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">

            <h3 className="text-xl font-semibold">
              No projects available yet
            </h3>

            <p className="mt-2 text-slate-500">
              New projects will appear here soon.
            </p>

          </div>

        ) : (

         <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 md:grid-cols-2">

            {projects.map((project) => (

              <button
                key={project.id}
                type="button"
                onClick={() => setSelectedProject(project)}
                aria-label={`View project: ${project.title}`}
                className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all duration-300 hover:border-indigo-400 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500"
              >

                {/* PROJECT IMAGE */}

                <div className="flex h-52 w-full items-center justify-center overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">

                  {project.image_url && !brokenProjectImages[project.id] ? (

                    <img
                      src={getFileUrl(project.image_url)}
                      alt={project.title}
                      loading="lazy"
                      onError={() => setBrokenProjectImages(prev => ({
                        ...prev,
                        [project.id]: true,
                      }))}
                      className="h-full w-full object-cover"
                    />

                  ) : (

                    <div className="text-center text-slate-400">
                      <p className="text-4xl">💻</p>
                      <p className="mt-2 text-sm">
                        No project image
                      </p>
                    </div>

                  )}

                </div>

                {/* PROJECT INFORMATION */}

                <div className="mt-5">

                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <span className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
                      Project
                    </span>

                    {project.featured && (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                        Featured
                      </span>
                    )}

                  </div>

                  <h3 className="mt-2 text-xl font-bold text-slate-900 transition-colors duration-300 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {project.title}
                  </h3>

                  <p className="mt-3 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                    {project.status
                      ? project.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
                      : 'Not specified'}
                  </p>

                  <p className="mt-3 line-clamp-3 leading-7 text-slate-600 dark:text-slate-400">
                    {project.description}
                  </p>

                  {/* TECHNOLOGIES */}

                  <div className="mt-4 flex flex-wrap gap-2">

                    {(Array.isArray(project.technologies)
                      ? project.technologies
                      : []
                    ).map((tech) => (

                      <span
                        key={tech}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {tech}
                      </span>

                    ))}

                  </div>

                  <div className="mt-5 flex items-center gap-2 font-medium text-indigo-600 dark:text-indigo-400">
                    <span>View project details</span>
                    <span>→</span>
                  </div>

                </div>

              </button>

            ))}

          </div>

        )}

      </Section>

      {/* ================================================
          PROJECT PREVIEW MODAL
      ================================================= */}

      {selectedProject && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/85 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedProject(null)}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="relative my-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-700 bg-white shadow-2xl dark:bg-slate-950 md:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]"
            onClick={(e) => e.stopPropagation()}
          >

            {/* CLOSE BUTTON */}

            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project preview"
              className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-slate-500 bg-slate-950/80 text-2xl text-white transition hover:bg-orange-500"
            >
              ×
            </button>

            {/* LARGE PROJECT IMAGE */}

            <div className="flex min-h-[280px] items-center justify-center bg-slate-100 p-3 dark:bg-slate-900 sm:p-6">

              {selectedProject.image_url && !brokenProjectImages[selectedProject.id] ? (

                <img
                  src={getFileUrl(selectedProject.image_url)}
                  alt={selectedProject.title}
                  onError={() => setBrokenProjectImages(prev => ({
                    ...prev,
                    [selectedProject.id]: true,
                  }))}
                  className="max-h-[75vh] w-full rounded-lg object-contain"
                />

              ) : (

                <div className="p-10 text-center text-slate-500">
                  Project image is not available.
                </div>

              )}

            </div>

            {/* PROJECT DETAILS */}

            <div className="flex flex-col justify-center bg-white p-6 dark:bg-indigo-950 sm:p-9">

              <p className="mb-4 text-sm font-semibold tracking-widest text-orange-500">
                PROJECT DETAILS
              </p>

              <h2
                id="project-modal-title"
                className="text-3xl font-extrabold leading-tight text-slate-900 dark:text-white"
              >
                {selectedProject.title}
              </h2>

              <div className="mt-5">

                <span className="inline-flex rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                  {selectedProject.status
                    ? selectedProject.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
                    : 'Not specified'}
                </span>

                {selectedProject.featured && (
                  <span className="ml-2 inline-flex rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                    Featured
                  </span>
                )}

              </div>

              {/* DESCRIPTION */}

              <div className="mt-6">

                <h3 className="mb-2 font-semibold text-slate-900 dark:text-white">
                  About this project
                </h3>

                <p className="whitespace-pre-line leading-7 text-slate-600 dark:text-slate-300">
                  {selectedProject.description || 'No description available.'}
                </p>

              </div>

              {/* TECHNOLOGIES */}

              <div className="mt-6">

                <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">
                  Technologies used
                </h3>

                <div className="flex flex-wrap gap-2">

                  {(Array.isArray(selectedProject.technologies)
                    ? selectedProject.technologies
                    : []
                  ).map((tech) => (

                    <span
                      key={tech}
                      className="rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {tech}
                    </span>

                  ))}

                </div>

              </div>

              {/* PROJECT LINKS */}

              <div className="mt-8 flex flex-wrap gap-3">

                {selectedProject.github_url && (

                  <a
                    href={selectedProject.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-full border border-slate-300 px-6 py-3 font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-600 dark:text-white dark:hover:bg-slate-900"
                  >
                    GitHub ↗
                  </a>

                )}

                {selectedProject.demo_url && (

                  <a
                    href={selectedProject.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-full bg-orange-400 px-6 py-3 font-bold text-slate-950 shadow-lg transition hover:-translate-y-1 hover:bg-orange-300"
                  >
                    Live Demo ↗
                  </a>

                )}

              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="mt-5 rounded-full border border-slate-300 px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-900"
              >
                Close Preview
              </button>

            </div>

          </div>

        </div>

      )}

      {/* ================================================
          EDUCATION SECTION
      ================================================= */}

  
<Section title="Education">

  {loadingEducation ? (

    <div className="py-12 text-center text-slate-500">
      Loading education...
    </div>

  ) : educationError ? (

    <div className="rounded-lg bg-red-100 p-4 text-red-700">
      {educationError}
    </div>

  ) : education.length > 0 ? (

    <div className="mx-auto w-full max-w-4xl space-y-5">

      {education.map((item) => (

        <div
          key={item.id}
          className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900/70 sm:p-8"
        >

          {/* Accent line */}
          <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-blue-500 to-violet-500" />

          <div className="flex flex-col gap-4">

            {/* Date and level */}
            <div className="flex flex-wrap items-center justify-between gap-3">

              {(item.start_year || item.end_year) && (
                <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                  {item.start_year || ''}
                  {item.end_year
                    ? ` – ${item.end_year}`
                    : item.start_year
                      ? ' – Present'
                      : ''}
                </span>
              )}

              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Education
              </span>

            </div>

            {/* Degree */}
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                {item.program || item.school}
              </h3>

              {item.program && (
                <p className="mt-2 text-base font-medium text-slate-600 dark:text-slate-400">
                  {item.school}
                </p>
              )}
            </div>

            {/* Description */}
            {item.description && (
              <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
                {item.description}
              </p>
            )}

          </div>

        </div>

      ))}

    </div>

  ) : profile.university ? (

    <div className="mx-auto w-full max-w-4xl">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900/70 sm:p-8">

        <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-blue-500 to-violet-500" />

        <div className="space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-3">
            {profile.study_period && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                {profile.study_period}
              </span>
            )}

            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Education
            </span>
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              {profile.program || 'Education'}
            </h3>

            <p className="mt-2 font-medium text-slate-600 dark:text-slate-400">
              {profile.university}
            </p>
          </div>

          {profile.grad_year && (
            <p className="text-sm text-slate-500">
              Expected graduation: {profile.grad_year}
            </p>
          )}

        </div>

      </div>
    </div>

  ) : (

    <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
      <h3 className="text-xl font-semibold">
        No education information available yet
      </h3>
    </div>

  )}

</Section>


      {/* ================================================
          CERTIFICATES SECTION
      ================================================= */}

      <Section title="Certificates">

        {loadingCertificates ? (

          <div className="py-12 text-center text-slate-500">
            Loading certificates...
          </div>

        ) : certificateError ? (

          <div className="rounded-xl bg-red-100 p-4 text-red-700">
            {certificateError}
          </div>

        ) : certificates.length === 0 ? (

          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">

            <h3 className="text-xl font-semibold text-slate-800 dark:text-white">
              No certificates available yet
            </h3>

            <p className="mt-2 text-slate-500">
              Certificates will appear here soon.
            </p>

          </div>

        ) : (

          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-2">

            {certificates.map((certificate) => (

              <button
                key={certificate.id}
                type="button"
                onClick={() => setSelectedCertificate(certificate)}
                aria-label={`View certificate: ${certificate.title}`}
                className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all duration-300 hover:border-indigo-400 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500"
              >

                {/* CERTIFICATE IMAGE */}

                <div className="flex h-52 w-full items-center justify-center overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">

                  {certificate.image_url && !brokenCertificateImages[certificate.id] ? (

                    <img
                      src={getFileUrl(certificate.image_url)}
                      alt={certificate.title}
                      loading="lazy"
                      onError={() => setBrokenCertificateImages(prev => ({
                        ...prev,
                        [certificate.id]: true,
                      }))}
                      className="h-full w-full object-contain transition-transform duration-300"
                    />

                  ) : (

                    <div className="text-center text-slate-400">
                      <p className="text-4xl">🏆</p>
                      <p className="mt-2 text-sm">
                        Certificate image unavailable
                      </p>
                    </div>

                  )}

                </div>

                {/* CERTIFICATE INFORMATION */}

                <div className="mt-5">

                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-indigo-500">
                    Certificate
                  </p>

                  <h3 className="text-xl font-bold text-slate-900 transition-colors duration-300 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {certificate.title}
                  </h3>

                  <p className="mt-4 text-base text-slate-600 dark:text-slate-400">
                    <span className="font-medium">Issued by:</span>{' '}
                    {certificate.issuer || 'Not specified'}
                  </p>

                  {certificate.issued_on && (
                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                      <span className="font-medium">Completed:</span>{' '}
                      {new Date(certificate.issued_on).toLocaleDateString(
                        'en-US',
                        {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        }
                      )}
                    </p>
                  )}

                  <div className="mt-5 flex items-center gap-2 font-medium text-indigo-600 dark:text-indigo-400">
                    <span>View certificate</span>
                    <span>→</span>
                  </div>

                </div>

              </button>

            ))}

          </div>

        )}

      </Section>

      {/* ================================================
          CERTIFICATE PREVIEW MODAL
          ONLY ONE MODAL - DUPLICATES REMOVED
      ================================================= */}

      {selectedCertificate && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/85 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedCertificate(null)}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-modal-title"
            className="relative my-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-700 bg-white shadow-2xl dark:bg-slate-950 md:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]"
            onClick={(e) => e.stopPropagation()}
          >

            {/* CLOSE BUTTON */}

            <button
              type="button"
              onClick={() => setSelectedCertificate(null)}
              aria-label="Close certificate preview"
              className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-slate-500 bg-slate-950/80 text-2xl text-white transition hover:bg-orange-500"
            >
              ×
            </button>

            {/* LARGE CERTIFICATE IMAGE */}

            <div className="flex min-h-[280px] items-center justify-center bg-slate-100 p-3 dark:bg-slate-900 sm:p-6">

              {selectedCertificate.image_url &&
              !brokenCertificateImages[selectedCertificate.id] ? (

                <img
                  src={getFileUrl(selectedCertificate.image_url)}
                  alt={selectedCertificate.title}
                  onError={() => setBrokenCertificateImages(prev => ({
                    ...prev,
                    [selectedCertificate.id]: true,
                  }))}
                  className="max-h-[75vh] w-full rounded-lg object-contain"
                />

              ) : (

                <div className="p-10 text-center text-slate-500">
                  Certificate image is not available.
                </div>

              )}

            </div>

            {/* CERTIFICATE DETAILS */}

            <div className="flex flex-col justify-center bg-white p-6 dark:bg-indigo-950 sm:p-9">

              <p className="mb-4 text-sm font-semibold tracking-widest text-orange-500">
                CERTIFICATE
              </p>

              <h2
                id="certificate-modal-title"
                className="text-3xl font-extrabold leading-tight text-slate-900 dark:text-white"
              >
                {selectedCertificate.title}
              </h2>

              {/* ISSUER */}

              <div className="mt-6 space-y-4">

                <div>

                  <p className="text-sm text-slate-500 dark:text-indigo-300">
                    Issued by
                  </p>

                  <p className="mt-1 font-medium text-slate-800 dark:text-white">
                    {selectedCertificate.issuer || 'Not specified'}
                  </p>

                </div>

                {/* DATE */}

                {selectedCertificate.issued_on && (

                  <div>

                    <p className="text-sm text-slate-500 dark:text-indigo-300">
                      Completion date
                    </p>

                    <p className="mt-1 font-medium text-slate-800 dark:text-white">
                      {new Date(
                        selectedCertificate.issued_on
                      ).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>

                  </div>

                )}

              </div>

              {/* VERIFY CREDENTIAL */}

              {selectedCertificate.credential_url && (

                <a
                  href={selectedCertificate.credential_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center justify-center rounded-full bg-orange-400 px-7 py-4 font-bold text-slate-950 shadow-lg transition hover:-translate-y-1 hover:bg-orange-300"
                >
                  Verify Credential ↗
                </a>

              )}

              {/* CLOSE PREVIEW */}

              <button
                type="button"
                onClick={() => setSelectedCertificate(null)}
                className="mt-4 rounded-full border border-slate-300 px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-900"
              >
                Close Preview
              </button>

            </div>

          </div>

        </div>

      )}

      {/* ================================================
          CONTACT SECTION
      ================================================= */}

      <Section title="Contact">

        <div className="space-y-4">

          {profile.email && (
            <p className="text-slate-600 dark:text-slate-400">
              Email: {profile.email}
            </p>
          )}

          {profile.phone && (
            <p className="text-slate-600 dark:text-slate-400">
              Phone: {profile.phone}
            </p>
          )}

          <ContactForm />

        </div>

      </Section>

      {/* ================================================
          FOOTER
      ================================================= */}

      <footer className="border-t border-slate-200 p-6 text-center text-slate-600 dark:border-slate-800 dark:text-slate-400">

        <div className="mb-2 flex justify-center gap-4">

          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          )}

          {profile.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          )}

          {profile.telegram_url && (
            <a
              href={
                profile.telegram_url.startsWith('http')
                  ? profile.telegram_url
                  : `https://t.me/${profile.telegram_url.replace(/^@/, '')}`
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              Telegram
            </a>
          )}

        </div>

        © {new Date().getFullYear()} {profile.full_name || 'My Portfolio'}

      </footer>

    </div>
  );
}
