
import { useEffect, useState } from 'react';

import { supabase } from '../lib/supabase';
import ThemeToggle from '../components/ThemeToggle.jsx';

const BUCKET = 'portfolio-files';

// Default profile values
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

// Convert a Supabase Storage path into a public URL.
function getFileUrl(path) {
  if (!path) return '';

  // Support older records containing full URLs.
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

// Navigation sections
const sections = [
  'About',
  'Skills',
  'Projects',
  'Education',
  'Certificates',
  'Contact',
];

// Reusable section component
function Section({ title, children }) {
  return (
<section
  id={title.toLowerCase()}
  className="mx-auto w-full max-w-7xl scroll-mt-20 px-6 lg:px-10 py-16"
>
      <h2 className="mb-8 text-3xl font-bold">
        {title}
      </h2>

      {children}
    </section>
  );
}

// Navigation component
function Navbar({ profile }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <nav className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between px-6 py-4 lg:px-10">

        <a href="#top" className="text-xl font-bold">
          {profile.full_name || 'My Portfolio'}
        </a>

        <div className="flex items-center gap-2 md:order-last">
          <ThemeToggle />

          <button
            className="btn-ghost md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation menu"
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

// Contact form
function ContactForm() {
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  async function send(e) {
    e.preventDefault();

    setSending(true);
    setSuccess('');
    setError('');

    const form = e.currentTarget;
    const formData = new FormData(form);

    const name = formData.get('name')?.toString().trim();
    const email = formData.get('email')?.toString().trim();
    const subject = formData.get('subject')?.toString().trim();
    const body = formData.get('message')?.toString().trim();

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
        rows="5"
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

// Main homepage
export default function Home() {

  // Profile state
  const [profile, setProfile] = useState(initialProfile);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState('');

  // Skills state
  const [skills, setSkills] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [skillError, setSkillError] = useState('');

  // Projects state
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectError, setProjectError] = useState('');

  // Education state
  const [education, setEducation] = useState([]);
  const [loadingEducation, setLoadingEducation] = useState(true);
  const [educationError, setEducationError] = useState('');

  // Certificates state
  const [certificates, setCertificates] = useState([]);
  const [loadingCertificates, setLoadingCertificates] = useState(true);
  const [certificateError, setCertificateError] = useState('');


  // Fetch profile from Supabase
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


  // Fetch skills from Supabase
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


  // Fetch projects from Supabase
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


  // Fetch education from Supabase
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


  // Fetch certificates from Supabase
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


  // Convert storage paths into public URLs.
  const photoUrl = getFileUrl(profile.photo);
  const cvUrl = getFileUrl(profile.cv_file);

  // Group skills by category.
  const groupedSkills = skills.reduce((groups, skill) => {
    const category = skill.category || 'Other';

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push(skill);

    return groups;
  }, {});


  return (
    <div id="top" className="min-h-screen">

      {/* Navigation */}
      <Navbar profile={profile} />

      {/* Profile loading and error messages */}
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


      {/* Hero Section */}
      <section className="mx-auto flex w-full max-w-7xl flex-col-reverse items-center gap-12 px-6 py-24 lg:px-10 md:flex-row md:justify-between">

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


        {/* Profile Photo */}
        <div className="shrink-0">

          {photoUrl ? (
            <img
              src={photoUrl}
              alt={profile.full_name || 'Profile photo'}
              className="h-56 w-56 rounded-full object-cover shadow-lg"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center rounded-full bg-slate-200 text-slate-500 dark:bg-slate-800">
              No profile photo
            </div>
          )}

        </div>

      </section>


      {/* About Section */}
    
{/* About Section */}
<Section title="About">

  <div className="grid gap-8 md:grid-cols-2">

    {/* Left: Introduction and Objective */}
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

    {/* Right: Strengths */}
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



      {/* Skills Section */}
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


      {/* Projects Section */}
      <Section title="Projects">

        {loadingProjects ? (

          <div className="py-12 text-center">
            <p className="text-slate-500">
              Loading projects...
            </p>
          </div>

        ) : projectError ? (

          <div className="rounded-lg bg-red-100 p-4 text-red-700">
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

          <div className="grid gap-6 md:grid-cols-2">

            {projects.map((project) => (

              <article
                key={project.id}
                className="card overflow-hidden"
              >

                {/* Project Image */}
                {project.image_url ? (

                  <img
                    src={getFileUrl(project.image_url)}
                    alt={project.title}
                    loading="lazy"
                    className="mb-4 h-48 w-full rounded-lg object-cover"
                  />

                ) : (

                  <div className="mb-4 flex h-48 items-center justify-center rounded-lg bg-slate-100 text-slate-400 dark:bg-slate-800">
                    No project image
                  </div>

                )}


                {/* Project Title */}
                <h3 className="text-xl font-semibold">
                  {project.title}
                </h3>


                {/* Project Status */}
                <p className="mt-2 text-sm text-indigo-600 dark:text-indigo-400">
                  {project.status === 'completed'
                    ? 'Completed'
                    : 'In Progress'}
                </p>


                {/* Description */}
                <p className="my-3 text-slate-600 dark:text-slate-400">
                  {project.description}
                </p>


                {/* Technologies */}
                <div className="mb-3 flex flex-wrap gap-2">

                  {(Array.isArray(project.technologies)
                    ? project.technologies
                    : []
                  ).map((tech) => (

                    <span
                      key={tech}
                      className="rounded-full bg-slate-200 px-3 py-1 text-xs dark:bg-slate-800"
                    >
                      {tech}
                    </span>

                  ))}

                </div>


                {/* Featured Badge */}
                {project.featured && (

                  <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                    Featured Project
                  </span>

                )}


                {/* Project Links */}
                <div className="mt-4 flex flex-wrap gap-3">

                  {project.github_url && (

                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-ghost"
                    >
                      GitHub
                    </a>

                  )}

                  {project.demo_url && (

                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn"
                    >
                      Live Demo
                    </a>

                  )}

                </div>

              </article>

            ))}

          </div>

        )}

      </Section>


      {/* Education Section */}
      <Section title="Education">

        {loadingEducation ? (

          <div className="py-12 text-center text-slate-500">
            Loading education...
          </div>

        ) : educationError ? (

          <div className="rounded-lg bg-red-100 p-4 text-red-700">
            {educationError}
          </div>

        ) : education.length === 0 && !profile.university ? (

          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
            <h3 className="text-xl font-semibold">
              No education information available yet
            </h3>
          </div>

        ) : (

          <div className="space-y-4">

            {education.map((item) => (

              <div key={item.id} className="card">

                <h3 className="font-semibold">
                  {item.program || item.school}
                </h3>

                {item.program && (
                  <p className="text-slate-600 dark:text-slate-400">
                    {item.school}
                  </p>
                )}

                {(item.start_year || item.end_year) && (
                  <p className="text-sm text-slate-500">
                    {item.start_year || ''}
                    {item.end_year
                      ? ` – ${item.end_year}`
                      : item.start_year
                        ? ' – Present'
                        : ''}
                  </p>
                )}

                {item.description && (
                  <p className="mt-2 text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                )}

              </div>

            ))}


            {/* Additional education from Supabase profile */}
            {profile.university && (
              <div className="card">

                <h3 className="font-semibold">
                  {profile.program}
                </h3>

                <p className="text-slate-600 dark:text-slate-400">
                  {profile.university}
                </p>

                <p className="text-sm text-slate-500">
                  {profile.study_period}
                  {profile.grad_year
                    ? ` | Expected graduation: ${profile.grad_year}`
                    : ''}
                </p>

              </div>
            )}

          </div>

        )}

      </Section>


      {/* Certificates Section */}
      <Section title="Certificates">

        {loadingCertificates ? (

          <div className="py-12 text-center">
            <p className="text-slate-500">
              Loading certificates...
            </p>
          </div>

        ) : certificateError ? (

          <div className="rounded-lg bg-red-100 p-4 text-red-700">
            {certificateError}
          </div>

        ) : certificates.length === 0 ? (

          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">

            <h3 className="text-xl font-semibold">
              No certificates available yet
            </h3>

            <p className="mt-2 text-slate-500">
              New certificates will appear here soon.
            </p>

          </div>

        ) : (

          <div className="grid gap-4 md:grid-cols-3">

            {certificates.map((certificate) => (

              <article key={certificate.id} className="card">

                {/* Certificate Image */}
                {certificate.image_url ? (

                  <img
                    src={getFileUrl(certificate.image_url)}
                    alt={certificate.title}
                    loading="lazy"
                    className="mb-4 h-48 w-full rounded-lg object-cover"
                  />

                ) : (

                  <div className="mb-4 flex h-48 items-center justify-center rounded-lg bg-slate-100 text-slate-400 dark:bg-slate-800">
                    No certificate image
                  </div>

                )}


                {/* Certificate Title */}
                <h3 className="text-lg font-semibold">
                  {certificate.title}
                </h3>


                {/* Issuer */}
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                  Issued by: {certificate.issuer}
                </p>


                {/* Completion Date */}
                {certificate.issued_on && (
                  <p className="mt-2 text-sm text-slate-500">
                    Completed:{' '}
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


                {/* Credential Link */}
                {certificate.credential_url && (

                  <a
                    href={certificate.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    View certificate
                  </a>

                )}

              </article>

            ))}

          </div>

        )}

      </Section>


      {/* Contact Section */}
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


      {/* Footer */}
      <footer className="border-t border-slate-200 p-6 text-center text-slate-600 dark:border-slate-800 dark:text-slate-400">

        <div className="mb-2 flex justify-center gap-4">

          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          )}

          {profile.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
          )}

          {profile.telegram_url && (
            <a
              href={profile.telegram_url}
              target="_blank"
              rel="noreferrer"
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
