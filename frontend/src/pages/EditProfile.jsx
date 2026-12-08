import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Field from '../components/Field';
import Avatar from '../components/Avatar';
import { Skeleton } from '../components/LoadingSkeleton';
import Reveal from '../animations/Reveal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as studentsService from '../services/students';
import { errorMessage, fieldErrors } from '../utils/format';

const KEYS = ['fullName', 'college', 'department', 'yearOfStudy', 'bio', 'profilePictureUrl', 'location', 'availability'];

export default function EditProfile() {
  const { user, refreshProfile } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);

  useEffect(() => {
    studentsService.get(user.id)
      .then((s) => setForm(Object.fromEntries(KEYS.map((k) => [k, s[k] ?? '']))))
      .catch((e) => toast.error(errorMessage(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG, JPG, WebP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image size must be less than 10MB');
      return;
    }

    setUploading(true);
    try {
      const updated = await studentsService.uploadAvatar(user.id, file);
      setForm((f) => ({ ...f, profilePictureUrl: updated.profilePictureUrl }));
      await refreshProfile?.();
      toast.success('Profile picture uploaded from gallery!');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({});
    try {
      const body = { ...form, yearOfStudy: form.yearOfStudy === '' ? null : Number(form.yearOfStudy) };
      await studentsService.update(user.id, body);
      await refreshProfile?.();
      toast.success('Profile updated');
      nav('/profile');
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title="Edit Profile" subtitle="Keep your details up to date so others can find you." />
      <Reveal>
        <form onSubmit={submit} className="card max-w-3xl space-y-5 p-6">
          {!form ? <><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-24 w-full" /></> : (
            <>
              {/* Profile Picture Gallery Upload Section */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div
                  className="relative group self-center sm:self-auto cursor-pointer"
                  onClick={() => !uploading && fileInputRef.current?.click()}
                  title="Click to upload from gallery"
                >
                  <Avatar name={form.fullName} src={form.profilePictureUrl} size={84} className="ring-4 ring-white shadow-md" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-black/45 text-white opacity-0 group-hover:opacity-100 transition backdrop-blur-[1px]">
                    {uploading ? <Loader2 size={22} className="animate-spin" /> : <Camera size={22} />}
                    <span className="text-[10px] font-semibold mt-0.5">{uploading ? 'Saving' : 'Change'}</span>
                  </div>
                </div>

                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <div>
                    <h4 className="text-sm font-bold text-navy-900">Profile Picture</h4>
                    <p className="text-xs text-slate-500">Upload a photo directly from your device gallery or camera.</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-primary !py-1.5 !px-3 text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
                      <span>{uploading ? 'Uploading...' : 'Upload from Gallery'}</span>
                    </button>

                    {form.profilePictureUrl && (
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => setForm((f) => ({ ...f, profilePictureUrl: '' }))}
                        className="btn-ghost !py-1.5 !px-2.5 text-xs text-red-600 hover:bg-red-50 flex items-center gap-1"
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowUrlInput((v) => !v)}
                      className="text-xs text-slate-500 hover:text-brand underline px-1 py-1"
                    >
                      {showUrlInput ? 'Hide URL input' : 'Or paste image URL'}
                    </button>
                  </div>

                  {showUrlInput && (
                    <div className="pt-2 animate-fade-in">
                      <input
                        className="input text-xs"
                        value={form.profilePictureUrl}
                        onChange={set('profilePictureUrl')}
                        placeholder="https://images.unsplash.com/..."
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={errors.fullName}><input required className="input" value={form.fullName} onChange={set('fullName')} /></Field>
                <Field label="College" error={errors.college}><input className="input" value={form.college} onChange={set('college')} /></Field>
                <Field label="Department" error={errors.department}><input className="input" value={form.department} onChange={set('department')} /></Field>
                <Field label="Year of study" error={errors.yearOfStudy}><select className="input" value={form.yearOfStudy} onChange={set('yearOfStudy')}><option value="">Select</option>{[1, 2, 3, 4, 5].map((y) => <option key={y} value={y}>{y}</option>)}</select></Field>
                <Field label="Location" error={errors.location}><input className="input" value={form.location} onChange={set('location')} /></Field>
                <Field label="Availability" error={errors.availability}><input className="input" value={form.availability} onChange={set('availability')} placeholder="Weekends, evenings..." /></Field>
              </div>
              <Field label="Bio" error={errors.bio}><textarea className="input min-h-[110px]" value={form.bio} onChange={set('bio')} /></Field>
              <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => nav('/profile')}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save Changes'}</button></div>
            </>
          )}
        </form>
      </Reveal>
    </div>
  );
}
