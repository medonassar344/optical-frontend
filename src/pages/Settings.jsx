import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

export default function Settings() {
    const { t } = useLanguage();
    const { user, setUser } = useAuth();
    const [profileData, setProfileData] = useState({ name: '', email: '' });
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        password: '',
        password_confirmation: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Initialize/Sync profile data when user is available
    useEffect(() => {
        if (user) {
            setProfileData({ name: user.name, email: user.email });
        }
    }, [user]);

    // Optional: add a small indicator if loading initially
    const isInitialLoading = !user;

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            const { data } = await api.put('/profile', profileData);
            setUser(data.user);
            setMessage({ type: 'success', text: t.settings.profileSuccess });
        } catch (error) {
            const errorMsg = error.response?.data?.errors
                ? Object.values(error.response.data.errors).flat().join(' ')
                : (error.response?.data?.message || t.settings.profileFailed);
            setMessage({ type: 'error', text: errorMsg });
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            await api.put('/profile/password', passwordData);
            setMessage({ type: 'success', text: t.settings.passwordSuccess });
            setPasswordData({ current_password: '', password: '', password_confirmation: '' });
        } catch (error) {
            const errorMsg = error.response?.data?.errors
                ? Object.values(error.response.data.errors).flat().join(' ')
                : (error.response?.data?.message || t.settings.passwordFailed);
            setMessage({ type: 'error', text: errorMsg });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-10 pb-20 animate-reveal">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                        {t.nav.settings}
                    </h1>
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Control Center</p>
                </div>
                {isInitialLoading && (
                    <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></div>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t.settings.syncing}</span>
                    </div>
                )}
            </div>

            {/* Notification */}
            {message.text && (
                <div className={`p-4 rounded-xl border animate-reveal flex items-center gap-4 ${message.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${message.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                        }`}>
                        {message.type === 'success' ? '✓' : '!'}
                    </div>
                    <p className="text-sm font-semibold">{message.text}</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Profile Information */}
                <div className="card p-8 flex flex-col">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-xl text-indigo-600">
                            👤
                        </div>
                        <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">{t.settings.profileInfo}</h2>
                    </div>

                    <form onSubmit={handleProfileUpdate} className="space-y-6 flex-1 flex flex-col">
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">{t.common.fullName}</label>
                            <input
                                type="text"
                                className="input-field"
                                value={profileData.name}
                                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                required
                                disabled={loading}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">{t.common.email}</label>
                            <input
                                type="email"
                                className="input-field"
                                value={profileData.email}
                                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="mt-auto pt-6">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary py-3 uppercase tracking-wider text-sm"
                            >
                                {loading ? t.common.saving : t.settings.updateProfile}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Change Password */}
                <div className="card p-8 flex flex-col">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-xl text-red-600">
                            🔒
                        </div>
                        <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">{t.settings.security}</h2>
                    </div>

                    <form onSubmit={handlePasswordUpdate} className="space-y-5 flex-1 flex flex-col">
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">{t.settings.currentPassword}</label>
                            <input
                                type="password"
                                className="input-field"
                                value={passwordData.current_password}
                                onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                                required
                                disabled={loading}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">{t.settings.newPassword}</label>
                            <input
                                type="password"
                                className="input-field"
                                value={passwordData.password}
                                onChange={(e) => setPasswordData({ ...passwordData, password: e.target.value })}
                                required
                                disabled={loading}
                                minLength={8}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">{t.settings.confirmNewPassword}</label>
                            <input
                                type="password"
                                className="input-field"
                                value={passwordData.password_confirmation}
                                onChange={(e) => setPasswordData({ ...passwordData, password_confirmation: e.target.value })}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="mt-auto pt-6">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-secondary py-3 uppercase tracking-wider text-sm text-slate-700 hover:text-slate-900"
                            >
                                {loading ? t.settings.changing : t.settings.changePassword}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Footer / Account Stats */}
            <div className="card p-10 bg-indigo-50 border-indigo-100 flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-100 rounded-full blur-3xl -mr-20 -mt-20"></div>
                
                <div className="relative z-10 space-y-2 text-center md:text-left">
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Logged in as</p>
                    <h3 className="text-2xl font-bold text-indigo-900 uppercase">{user?.name}</h3>
                    <p className="text-sm font-semibold text-indigo-600">{user?.email}</p>
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-8">
                    <div className="text-center md:text-right">
                        <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Access Level</p>
                        <p className="text-lg font-bold text-indigo-900">ADMINISTRATOR</p>
                    </div>
                    <div className="text-center md:text-right">
                        <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Session ID</p>
                        <p className="text-lg font-bold text-indigo-900 font-mono">#{Math.random().toString(36).substring(7).toUpperCase()}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
