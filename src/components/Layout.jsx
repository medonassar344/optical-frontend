import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Layout() {
    const { user, logout } = useAuth();
    const { language, toggleLanguage, t } = useLanguage();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const navItems = [
        { name: t.nav.dashboard, path: '/' },
        { name: t.nav.inventory, path: '/products' },
        { name: t.nav.categories, path: '/categories' },
        { name: t.nav.customers, path: '/customers' },
        { name: t.nav.sales, path: '/sales' },
        { name: t.nav.safe, path: '/safe' },
        { name: t.nav.settings, path: '/settings' },
    ];

    const isRtl = language === 'ar';

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
            {/* Sidebar */}
            <aside className={`w-72 relative flex flex-col bg-white border-slate-200 shadow-sm ${isRtl ? 'order-last border-l' : 'border-r'}`}>
                <div className="p-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl shadow-sm flex items-center justify-center font-bold text-xl text-white">
                            O
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-slate-900">{t.appName}</h1>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">{t.managedBy} {user?.name}</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto pt-4 custom-scrollbar">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 group ${location.pathname === item.path
                                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                                }`}
                        >
                            <span className="tracking-wide text-sm">{item.name}</span>
                            {location.pathname === item.path && (
                                <div className={`ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600`}></div>
                            )}
                        </Link>
                    ))}
                </nav>

                <div className="p-6 border-t border-slate-200">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors group"
                    >
                        <span className="font-semibold text-sm">{t.logout}</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="h-20 flex justify-between items-center px-8 bg-white border-b border-slate-200 shadow-sm z-10">
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                        {navItems.find(i => i.path === location.pathname)?.name || t.appName}
                    </h2>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleLanguage}
                            className="w-10 h-10 flex items-center justify-center bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-600 transition-all font-semibold text-xs shadow-sm"
                        >
                            {language === 'en' ? 'AR' : 'EN'}
                        </button>

                        <div className="flex items-center gap-3 bg-slate-50 p-1.5 pr-4 rounded-xl border border-slate-200 shadow-sm">
                            <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-lg flex items-center justify-center text-sm font-bold">
                                {user?.name?.[0].toUpperCase()}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-800 leading-none">{user?.name}</p>
                                <p className="text-xs text-slate-500 font-medium mt-0.5 capitalize">
                                    {user?.role === 'admin' ? t.admin : t.employee}
                                </p>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
