
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const BUCKET = 'portfolio-files';

const initialForm = {
  title: '',
  issuer: '',
  issued_on: '',
  credential_url: '',
};

export default function Certificates() {
  const [form, setForm] = useState(initialForm);

  const [image, setImage] = useState(null);
  const [certificates, setCertificates] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [currentImageUrl, setCurrentImageUrl] = useState(null);

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Fetch existing certificates
  const fetchCertificates = async () => {
    setFetchLoading(true);
    setError('');

    try {
      const { data, error: fetchError } = await supabase
        .from('certificates')
        .select('*')
        .order('issued_on', { ascending: false });

      if (fetchError) throw fetchError;

      setCertificates(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load certificates.');
      setCertificates([]);
    } finally {
      setFetchLoading(false);
    }
  };

  // Load certificates when page opens
  useEffect(() => {
    fetchCertificates();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    setError('');
    setMessage('');

    if (!file) {
      setImage(null);
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WebP image.');
      e.target.value = '';
      setImage(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.');
      e.target.value = '';
      setImage(null);
      return;
    }

    setImage(file);
  };

  // Reset form
  const resetForm = () => {
    setForm(initialForm);
    setImage(null);
    setEditingId(null);
    setCurrentImageUrl(null);

    const fileInput = document.getElementById('certificate-image');

    if (fileInput) {
      fileInput.value = '';
    }
  };

  // Start editing a certificate
  const editCertificate = (certificate) => {
    setEditingId(certificate.id);

    setForm({
      title: certificate.title || '',
      issuer: certificate.issuer || '',
      issued_on: certificate.issued_on || '',
      credential_url: certificate.credential_url || '',
    });

    setCurrentImageUrl(certificate.image_url || null);
    setImage(null);

    setError('');
    setMessage('');

    const fileInput = document.getElementById('certificate-image');

    if (fileInput) {
      fileInput.value = '';
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    resetForm();
    setError('');
    setMessage('');
  };

  // Add or update certificate
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage('');
    setError('');

    let uploadedImagePath = null;
    let oldImagePath = null;
    let newImageUrl = currentImageUrl;

    try {
      // Validate form
      if (!form.title.trim() || !form.issuer.trim() || !form.issued_on) {
        throw new Error('Please complete all required fields.');
      }

      // Upload new image if selected
      if (image) {
        const fileExt = image.name.split('.').pop().toLowerCase();

        const filePath = `certificates/${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 8)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(filePath, image, {
            cacheControl: '3600',
            upsert: false,
            contentType: image.type,
          });

        if (uploadError) throw uploadError;

        uploadedImagePath = filePath;

        const { data } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(filePath);

        newImageUrl = data.publicUrl;
      }

      // Get old image path when editing and replacing image
      if (editingId !== null && image) {
        const existingCertificate = certificates.find(
          (certificate) => certificate.id === editingId
        );

        if (existingCertificate?.image_url) {
          const marker = `/storage/v1/object/public/${BUCKET}/`;

          const imageIndex = existingCertificate.image_url.indexOf(marker);

          if (imageIndex !== -1) {
            oldImagePath = decodeURIComponent(
              existingCertificate.image_url.substring(
                imageIndex + marker.length
              ).split('?')[0]
            );
          }
        }
      }

      const certificateData = {
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        issued_on: form.issued_on,
        credential_url: form.credential_url.trim() || null,
        image_url: newImageUrl,
      };

      if (editingId !== null) {
        // Update existing certificate
        const { error: updateError } = await supabase
          .from('certificates')
          .update(certificateData)
          .eq('id', editingId);

        if (updateError) throw updateError;

        // Remove old image after successful database update
        if (oldImagePath) {
          const { error: removeError } = await supabase.storage
            .from(BUCKET)
            .remove([oldImagePath]);

          if (removeError) {
            console.error('Old image cleanup failed:', removeError);
          }
        }

        setMessage('Certificate updated successfully!');

      } else {
        // Insert new certificate
        const { error: insertError } = await supabase
          .from('certificates')
          .insert([certificateData]);

        if (insertError) throw insertError;

        setMessage('Certificate added successfully!');
      }

      // Reset form
      resetForm();

      // Refresh certificates
      await fetchCertificates();

    } catch (err) {
      // Remove newly uploaded image if database operation fails
      if (uploadedImagePath) {
        const { error: removeError } = await supabase.storage
          .from(BUCKET)
          .remove([uploadedImagePath]);

        if (removeError) {
          console.error('Failed to remove uploaded image:', removeError);
        }
      }

      setError(err.message || 'Failed to save certificate.');

    } finally {
      setLoading(false);
    }
  };

  // Delete certificate
  const deleteCertificate = async (certificate) => {
    if (!window.confirm(
      `Are you sure you want to delete "${certificate.title}"?`
    )) {
      return;
    }

    setError('');
    setMessage('');

    try {
      const { error: deleteError } = await supabase
        .from('certificates')
        .delete()
        .eq('id', certificate.id);

      if (deleteError) throw deleteError;

      // Remove certificate image from storage
      if (certificate.image_url) {
        const marker = `/storage/v1/object/public/${BUCKET}/`;
        const imageIndex = certificate.image_url.indexOf(marker);

        if (imageIndex !== -1) {
          const imagePath = decodeURIComponent(
            certificate.image_url.substring(
              imageIndex + marker.length
            ).split('?')[0]
          );

          const { error: removeError } = await supabase.storage
            .from(BUCKET)
            .remove([imagePath]);

          if (removeError) {
            console.error('Image deletion failed:', removeError);
          }
        }
      }

      if (editingId === certificate.id) {
        resetForm();
      }

      setCertificates((current) =>
        current.filter((item) => item.id !== certificate.id)
      );

      setMessage('Certificate deleted successfully!');

    } catch (err) {
      setError(err.message || 'Failed to delete certificate.');
    }
  };

  return (
    <div className="p-4 sm:p-6">

      {/* Page heading */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Certificates
        </h1>

        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Add and manage your portfolio certificates.
        </p>
      </div>

      {/* Add / Edit certificate form */}
      <div className="max-w-2xl rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 sm:p-6 shadow-sm">

        <div className="flex items-center justify-between gap-3 mb-6">

          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {editingId !== null
              ? 'Edit certificate'
              : 'Add a certificate'}
          </h2>

          {editingId !== null && (
            <span className="rounded-full bg-blue-50 dark:bg-blue-900/30 px-3 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
              Editing
            </span>
          )}

        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Certificate title */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
              Title *
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="e.g. Cisco Networking Academy"
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent text-gray-900 dark:text-white p-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Issuer */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
              Issuer *
            </label>

            <input
              type="text"
              name="issuer"
              value={form.issuer}
              onChange={handleChange}
              required
              placeholder="e.g. Cisco"
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent text-gray-900 dark:text-white p-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Date completed */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
              Date completed *
            </label>

            <input
              type="date"
              name="issued_on"
              value={form.issued_on}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent text-gray-900 dark:text-white p-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Credential link */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
              Credential link (optional)
            </label>

            <input
              type="url"
              name="credential_url"
              value={form.credential_url}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent text-gray-900 dark:text-white p-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Certificate image */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
              Certificate image (optional)
            </label>

            <input
              id="certificate-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="w-full text-sm text-gray-600 dark:text-gray-400"
            />

            <p className="mt-2 text-xs text-gray-400">
              Supported formats: JPG, PNG, WebP. Maximum size: 5 MB.
            </p>

            {/* Current image preview */}
            {currentImageUrl && !image && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Current certificate image
                </p>

                <img
                  src={currentImageUrl}
                  alt="Current certificate"
                  className="w-full max-w-xs h-40 rounded-xl bg-gray-100 dark:bg-gray-800 object-contain p-2"
                />

                {editingId !== null && (
                  <p className="mt-2 text-xs text-gray-400">
                    Select a new image above to replace this one.
                  </p>
                )}
              </div>
            )}

            {/* Selected image */}
            {image && (
              <div className="mt-3">
                <p className="text-sm text-green-600 mb-2">
                  Selected: {image.name}
                </p>

                <img
                  src={URL.createObjectURL(image)}
                  alt="New certificate preview"
                  className="w-full max-w-xs h-40 rounded-xl bg-gray-100 dark:bg-gray-800 object-contain p-2"
                />
              </div>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3">
              <p className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          )}

          {/* Success message */}
          {message && (
            <div className="rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-3">
              <p className="text-sm text-green-600 dark:text-green-400">
                {message}
              </p>
            </div>
          )}

          {/* Form buttons */}
          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading
                ? 'Saving...'
                : editingId !== null
                  ? 'Save Changes'
                  : 'Add certificate'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={cancelEdit}
                disabled={loading}
                className="rounded-lg border border-gray-300 dark:border-gray-600 px-6 py-3 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </div>

      {/* Existing certificates */}
      <div className="mt-10">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">

          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Your Certificates
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {certificates.length} certificates available.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchCertificates}
            disabled={fetchLoading}
            className="rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {fetchLoading ? 'Refreshing...' : 'Refresh'}
          </button>

        </div>

        {/* Loading state */}
        {fetchLoading ? (

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              Loading certificates...
            </p>
          </div>

        ) : certificates.length === 0 ? (

          /* Empty state */
          <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 p-10 text-center">

            <div className="text-4xl mb-3">🏆</div>

            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              No certificates yet
            </h3>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Your uploaded certificates will appear here.
            </p>

          </div>

        ) : (

          /* Professional certificate list */
          <div className="flex flex-col gap-4">

            {certificates.map((certificate, index) => (

              <div
                key={certificate.id ?? index}
                className={`group flex flex-col sm:flex-row gap-5 rounded-2xl border p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-300 ${
                  editingId === certificate.id
                    ? 'border-blue-400 dark:border-blue-600'
                    : 'border-gray-200 dark:border-gray-700'
                } bg-white dark:bg-gray-900`}
              >

                {/* Certificate image */}
                <div className="w-full sm:w-56 shrink-0">

                  {certificate.image_url ? (

                    <img
                      src={certificate.image_url}
                      alt={certificate.title || 'Certificate'}
                      loading="lazy"
                      className="w-full h-40 sm:h-36 object-contain rounded-xl bg-gray-100 dark:bg-gray-800 p-2"
                    />

                  ) : (

                    <div className="w-full h-40 sm:h-36 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800">
                      <span className="text-sm text-gray-400">
                        No image available
                      </span>
                    </div>

                  )}

                </div>

                {/* Certificate details */}
                <div className="flex flex-1 flex-col justify-center min-w-0">

                  <div className="flex flex-wrap items-center gap-2 mb-2">

                    <span className="rounded-full bg-blue-50 dark:bg-blue-900/30 px-3 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                      Certificate
                    </span>

                    <span className="text-xs text-gray-400">
                      {certificate.issued_on
                        ? new Date(
                            `${certificate.issued_on}T00:00:00`
                          ).toLocaleDateString()
                        : 'Date not specified'}
                    </span>

                  </div>

                  <h3 className="text-lg font-bold text-gray-900 dark:text-white break-words">
                    {certificate.title}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Issued by{' '}
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {certificate.issuer}
                    </span>
                  </p>

                  {certificate.credential_url && (
                    <div className="mt-4">
                      <a
                        href={certificate.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                      >
                        View Credential
                        <span>↗</span>
                      </a>
                    </div>
                  )}

                  {/* Edit and delete actions */}
                  <div className="mt-5 flex flex-wrap gap-2">

                    <button
                      type="button"
                      onClick={() => editCertificate(certificate)}
                      disabled={loading}
                      className="rounded-lg bg-blue-50 dark:bg-blue-900/30 px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteCertificate(certificate)}
                      disabled={loading}
                      className="rounded-lg bg-red-50 dark:bg-red-900/30 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 disabled:opacity-50"
                    >
                      Delete
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}
