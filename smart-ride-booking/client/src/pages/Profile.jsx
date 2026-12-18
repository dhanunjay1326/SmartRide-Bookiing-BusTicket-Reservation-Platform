import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { IoPersonOutline, IoLockClosed, IoCloudUploadOutline } from 'react-icons/io5';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../api/client.js';
import Avatar from '../components/common/Avatar.jsx';
import { fileUrl, capitalize } from '../utils/format.js';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [preview, setPreview] = useState(user?.avatar ? fileUrl(user.avatar) : '');
  const { register: registerProfile, handleSubmit: submitProfile, formState: profileErrors } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      city: user?.address?.city || '',
      companyName: user?.operatorInfo?.companyName || '',
      licenseNumber: user?.operatorInfo?.licenseNumber || '',
    },
  });
  const { register: registerPassword, handleSubmit: submitPassword, reset: resetPassword, formState: passwordErrors } = useForm();

  const saveProfile = async (values) => {
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => { if (value !== undefined) formData.append(key, value); });
      const fileInput = document.getElementById('avatar-upload');
      if (fileInput?.files?.[0]) formData.append('avatar', fileInput.files[0]);
      const result = await api.put('/users/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(result.data);
      setPreview(fileUrl(result.data.avatar));
      toast.success('Profile updated');
    } catch (error) { toast.error(error.message); }
    finally { setSaving(false); }
  };

  const changePassword = async (values) => {
    setChangingPassword(true);
    try {
      await api.post('/auth/change-password', values);
      resetPassword();
      toast.success('Password changed successfully');
    } catch (error) { toast.error(error.message); }
    finally { setChangingPassword(false); }
  };

  return (
    <div className="bg-ink-50 py-8">
      <div className="container-x max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">My profile</h1>
          <p className="mt-1 text-sm text-ink-500">Manage your personal details and account security.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <aside className="card h-fit p-6 text-center">
            <Avatar name={user?.name} src={preview || user?.avatar} size="xl" className="mx-auto !h-24 !w-24" />
            <h2 className="mt-4 text-lg font-bold text-ink-900">{user?.name}</h2>
            <p className="text-sm text-ink-500">{user?.email}</p>
            <span className="chip mt-3 capitalize">{user?.role}</span>
            <label className="btn-secondary mt-5 cursor-pointer w-full">
              <IoCloudUploadOutline /> Change photo
              <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setPreview(URL.createObjectURL(file));
              }} />
            </label>
            <div className="mt-6 border-t border-ink-100 pt-5 text-left text-xs text-ink-500">
              <p className="flex justify-between py-1"><span>Account status</span><strong className="text-emerald-600">Active</strong></p>
              <p className="flex justify-between py-1"><span>Verified</span><strong className={user?.isVerified ? 'text-emerald-600' : 'text-amber-600'}>{user?.isVerified ? 'Yes' : 'Pending'}</strong></p>
              <p className="flex justify-between py-1"><span>Member since</span><strong>{new Date(user?.createdAt || Date.now()).getFullYear()}</strong></p>
            </div>
          </aside>

          <div className="space-y-6">
            <form onSubmit={submitProfile(saveProfile)} className="card p-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink-900"><IoPersonOutline className="text-brand-600" /> Personal details</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Full name</label>
                  <input {...registerProfile('name', { required: true })} className="input" />
                  {profileErrors.name && <p className="mt-1 text-xs text-rose-600">Name is required</p>}
                </div>
                <div><label className="label">Phone</label><input {...registerProfile('phone')} className="input" /></div>
                <div><label className="label">Email</label><input value={user?.email || ''} disabled className="input !bg-ink-50" /></div>
                <div><label className="label">City</label><input {...registerProfile('city')} className="input" /></div>
                {user?.role === 'operator' && (
                  <>
                    <div><label className="label">Company name</label><input {...registerProfile('companyName')} className="input" /></div>
                    <div><label className="label">License number</label><input {...registerProfile('licenseNumber')} className="input" /></div>
                  </>
                )}
              </div>
              <div className="mt-6 flex justify-end"><button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save changes'}</button></div>
            </form>

            <form onSubmit={submitPassword(changePassword)} className="card p-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink-900"><IoLockClosed className="text-brand-600" /> Change password</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label">Current password</label>
                  <input type="password" {...registerPassword('currentPassword', { required: true })} className="input" />
                </div>
                <div>
                  <label className="label">New password</label>
                  <input type="password" {...registerPassword('newPassword', { required: true, minLength: 8 })} className="input" />
                </div>
                <div>
                  <label className="label">Re-enter new password</label>
                  <input type="password" {...registerPassword('confirmPassword', { required: true })} className="input" />
                </div>
                {(passwordErrors.newPassword || passwordErrors.confirmPassword) && <p className="text-xs text-rose-600">Use at least 8 characters with a capital letter and a number.</p>}
              </div>
              <div className="mt-6 flex justify-end"><button type="submit" disabled={changingPassword} className="btn-secondary">{changingPassword ? 'Updating…' : 'Update password'}</button></div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
