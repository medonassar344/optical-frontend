import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const { language, toggleLanguage, t } = useLanguage();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(email, password);
            navigate('/');
        } catch (e) {
            console.error(e);
            setError(e.response?.data?.message || t.login.failed);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-50 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-50"></div>
                <div className="absolute top-40 -left-40 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
            </div>

            {/* Language Toggle */}
            <div className="absolute top-6 right-6 rtl:right-auto rtl:left-6 z-10">
                <button
                    onClick={toggleLanguage}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                >
                    <span className="text-lg">🌐</span>
                    {language === 'en' ? 'العربية' : 'English'}
                </button>
            </div>

            <div className="w-full flex flex-col md:flex-row m-auto max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden relative z-10 animate-reveal border border-slate-100">
                
                {/* Left Side - Form */}
                <div className="w-full md:w-1/2 p-10 lg:p-16 flex flex-col justify-center bg-white">
                    <div className="mb-10 text-center md:text-left">
                        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl mb-6 mx-auto md:mx-0 shadow-lg shadow-indigo-600/30">
                            O
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">{t.login.title}</h1>
                        <p className="text-slate-500 font-medium text-sm">{t.appName} Management System</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm font-semibold flex items-center gap-3">
                            <span className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">!</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">{t.login.email}</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field py-3"
                                placeholder="admin@example.com"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">{t.login.password}</label>
                            </div>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field py-3"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary py-3.5 text-sm uppercase tracking-wider shadow-lg shadow-indigo-600/20"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        {t.login.signingIn}
                                    </span>
                                ) : (
                                    t.login.signIn
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Right Side - Visual */}
                <div className="hidden md:flex w-1/2 bg-indigo-50 relative p-12 flex-col justify-between overflow-hidden border-l border-slate-100">
                    <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-indigo-500/5 to-purple-500/10"></div>
                    
                    <div className="relative z-10 mt-10">
                        <h2 className="text-4xl font-bold text-indigo-950 leading-tight mb-4 tracking-tight">
                            Manage your<br />Optical Business<br />efficiently.
                        </h2>
                        <p className="text-indigo-700 font-medium">Everything you need to track sales, inventory, and customers in one place.</p>
                    </div>

                    <div className="relative z-10 grid grid-cols-2 gap-4 mt-12">
                        <div className="bg-white/60 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-sm">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-lg mb-2 shadow-sm">📊</div>
                            <p className="font-bold text-indigo-900 text-sm">Analytics</p>
                        </div>
                        <div className="bg-white/60 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-sm">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-lg mb-2 shadow-sm">🛒</div>
                            <p className="font-bold text-indigo-900 text-sm">Point of Sale</p>
                        </div>
                        <div className="bg-white/60 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-sm">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-lg mb-2 shadow-sm">👥</div>
                            <p className="font-bold text-indigo-900 text-sm">Customers</p>
                        </div>
                        <div className="bg-white/60 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-sm">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-lg mb-2 shadow-sm">👓</div>
                            <p className="font-bold text-indigo-900 text-sm">Inventory</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
