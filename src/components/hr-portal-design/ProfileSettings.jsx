import React, { useState } from 'react';
import axios from 'axios';
import { AlertTriangle, CheckCircle2, LockKeyhole, Mail, Save, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiUrl } from '../../services/apiConfig';

const getErrorMessage = (error, fallback) => {
    const data = error.response?.data;
    if (!data || typeof data !== 'object') return fallback;
    return Object.entries(data)
        .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
        .join(' | ') || fallback;
};

const ProfileSettings = () => {
    const { user, updateUser, logout } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState({
        first_name: user?.firstName || user?.first_name || '',
        last_name: user?.lastName || user?.last_name || '',
        email: user?.email || '',
    });
    const [password, setPassword] = useState({ current_password: '', new_password: '', confirm_password: '' });
    const [profileMessage, setProfileMessage] = useState(null);
    const [passwordMessage, setPasswordMessage] = useState(null);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [deactivating, setDeactivating] = useState(false);

    const authConfig = () => {
        const token = localStorage.getItem('wp_token');
        return { headers: token ? { Authorization: `Bearer ${token}` } : {} };
    };

    const handleProfileSubmit = async (event) => {
        event.preventDefault();
        setSavingProfile(true);
        setProfileMessage(null);
        try {
            const response = await axios.patch(apiUrl('/auth/profile/update/'), profile, authConfig());
            updateUser(response.data);
            setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });
        } catch (error) {
            setProfileMessage({ type: 'error', text: getErrorMessage(error, 'Unable to update your profile.') });
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();
        setSavingPassword(true);
        setPasswordMessage(null);
        try {
            await axios.post(apiUrl('/auth/change-password/'), password, authConfig());
            setPassword({ current_password: '', new_password: '', confirm_password: '' });
            setPasswordMessage({ type: 'success', text: 'Password changed successfully.' });
        } catch (error) {
            setPasswordMessage({ type: 'error', text: getErrorMessage(error, 'Unable to change your password.') });
        } finally {
            setSavingPassword(false);
        }
    };

    const handleDeactivate = async () => {
        if (!window.confirm('Deactivate your account? You will be signed out immediately.')) return;
        setDeactivating(true);
        try {
            await axios.post(apiUrl('/auth/deactivate/'), {}, authConfig());
            await logout();
            navigate('/hr-login', { replace: true });
        } catch (error) {
            setProfileMessage({ type: 'error', text: getErrorMessage(error, 'Unable to deactivate your account.') });
            setDeactivating(false);
        }
    };

    const fieldClass = 'w-full rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none transition focus:border-[#4E4FEB]';
    const messageClass = (message) => message?.type === 'success' ? 'text-green-400' : 'text-red-400';

    return (
        <div className="min-h-screen bg-gray-900 px-4 py-10 font-sans text-gray-100 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl pt-24">
                <div className="mb-8">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#8d91ff]">Account</p>
                    <h1 className="text-3xl font-bold tracking-tight text-white">Profile settings</h1>
                    <p className="mt-2 text-gray-400">Manage your personal information, password, and account access.</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border border-gray-700 bg-gray-800 p-6 shadow-xl">
                        <div className="mb-6 flex items-center gap-3 border-b border-gray-700 pb-5">
                            <div className="rounded-xl bg-[#4E4FEB]/15 p-3 text-[#8d91ff]"><UserRound className="h-5 w-5" /></div>
                            <div><h2 className="text-lg font-bold text-white">Personal information</h2><p className="text-sm text-gray-400">Update your name and email address.</p></div>
                        </div>
                        <form onSubmit={handleProfileSubmit} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="text-sm text-gray-400">First name<input className={`${fieldClass} mt-2`} value={profile.first_name} onChange={e => setProfile({ ...profile, first_name: e.target.value })} /></label>
                                <label className="text-sm text-gray-400">Last name<input className={`${fieldClass} mt-2`} value={profile.last_name} onChange={e => setProfile({ ...profile, last_name: e.target.value })} /></label>
                            </div>
                            <label className="block text-sm text-gray-400">Email address<div className="relative mt-2"><Mail className="absolute left-3 top-3.5 h-4 w-4 text-gray-500" /><input type="email" required className={`${fieldClass} pl-10`} value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} /></div></label>
                            {profileMessage && <p className={`text-sm ${messageClass(profileMessage)}`}>{profileMessage.type === 'success' ? <CheckCircle2 className="mr-1 inline h-4 w-4" /> : null}{profileMessage.text}</p>}
                            <button disabled={savingProfile} className="inline-flex items-center gap-2 rounded-xl bg-[#4E4FEB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3c3bd9] disabled:opacity-60"><Save className="h-4 w-4" />{savingProfile ? 'Saving...' : 'Save profile'}</button>
                        </form>
                    </section>

                    <section className="rounded-2xl border border-gray-700 bg-gray-800 p-6 shadow-xl">
                        <div className="mb-6 flex items-center gap-3 border-b border-gray-700 pb-5">
                            <div className="rounded-xl bg-[#4E4FEB]/15 p-3 text-[#8d91ff]"><LockKeyhole className="h-5 w-5" /></div>
                            <div><h2 className="text-lg font-bold text-white">Reset password</h2><p className="text-sm text-gray-400">Use a strong password to protect your account.</p></div>
                        </div>
                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            {[
                                ['current_password', 'Current password'],
                                ['new_password', 'New password'],
                                ['confirm_password', 'Confirm new password'],
                            ].map(([name, label]) => <label key={name} className="block text-sm text-gray-400">{label}<input type="password" required className={`${fieldClass} mt-2`} value={password[name]} onChange={e => setPassword({ ...password, [name]: e.target.value })} /></label>)}
                            {passwordMessage && <p className={`text-sm ${messageClass(passwordMessage)}`}>{passwordMessage.text}</p>}
                            <button disabled={savingPassword} className="rounded-xl border border-[#4E4FEB] px-5 py-3 text-sm font-semibold text-[#a4a5ff] transition hover:bg-[#4E4FEB] hover:text-white disabled:opacity-60">{savingPassword ? 'Updating...' : 'Change password'}</button>
                        </form>
                    </section>
                </div>

                <section className="mt-6 rounded-2xl border border-red-500/30 bg-red-950/20 p-6 shadow-xl">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3"><AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-red-400" /><div><h2 className="font-bold text-white">Deactivate account</h2><p className="mt-1 text-sm text-gray-400">Your account will be disabled and you will be signed out. This action can be reversed by an administrator.</p></div></div>
                        <button type="button" onClick={handleDeactivate} disabled={deactivating} className="shrink-0 rounded-xl border border-red-500/50 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500 hover:text-white disabled:opacity-60">{deactivating ? 'Deactivating...' : 'Deactivate account'}</button>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default ProfileSettings;
