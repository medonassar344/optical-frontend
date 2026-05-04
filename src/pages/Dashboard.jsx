import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
);

export default function Dashboard() {
    const { t } = useLanguage();
    const [period, setPeriod] = useState('this_month');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [paymentModal, setPaymentModal] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [debtSearch, setDebtSearch] = useState('');

    useEffect(() => {
        fetchStats();
    }, [period]);

    const fetchStats = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.get(`/dashboard/stats?period=${period}`);
            if (data) {
                setData(data);
            } else {
                setError(t.dashboard.noData);
            }
        } catch (e) {
            console.error("Dashboard fetch error:", e);
            setError(e.response?.data?.message || t.dashboard.unavailable);
        } finally {
            setLoading(false);
        }
    };

    const handleProcessPayment = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/invoices/${paymentModal.id}/payment`, {
                amount: parseFloat(paymentAmount)
            });
            setPaymentModal(null);
            setPaymentAmount('');
            fetchStats();
            alert(t.dashboard.paymentSuccess);
        } catch (error) {
            alert(error.response?.data?.message || t.dashboard.paymentFailed);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-96 gap-6">
            <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-indigo-600 font-semibold tracking-wider animate-pulse uppercase text-xs">{t.dashboard.analyzing}</p>
        </div>
    );

    if (error) return (
        <div className="p-12 card border-red-100 text-center max-w-2xl mx-auto mt-12 animate-reveal">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6">⚠️</div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">{t.dashboard.unavailable}</h2>
            <p className="text-slate-500 mb-8">{error}</p>
            <button
                onClick={fetchStats}
                className="btn-primary"
            >
                {t.dashboard.tryAgain}
            </button>
        </div>
    );

    if (!data) return null;

    const metrics = data.metrics || {};
    const charts = data.charts || { trend: [], categories: [] };
    const recentInvoices = data.recent_invoices || [];
    const topProducts = data.top_products || { frames: [], lenses: [], all: [] };
    const outstandingInvoices = data.outstanding_invoices || [];

    const trendConfig = {
        labels: (charts.trend || []).map(t => t.date || ''),
        datasets: [
            {
                fill: true,
                data: (charts.trend || []).map(t => parseFloat(t.revenue || 0)),
                borderColor: '#4f46e5',
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, 'rgba(79, 70, 229, 0.15)');
                    gradient.addColorStop(1, 'rgba(79, 70, 229, 0)');
                    return gradient;
                },
                borderWidth: 3,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#4f46e5',
                pointBorderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 6,
                tension: 0.4
            }
        ]
    };

    const categoryConfig = {
        labels: (charts.categories || []).map(c => (c.type ? (t.nav[c.type.toLowerCase()] || c.type) : t.dashboard.other).toUpperCase()),
        datasets: [
            {
                data: (charts.categories || []).map(c => parseFloat(c.total || 0)),
                backgroundColor: [
                    '#4f46e5',
                    '#8b5cf6',
                    '#ec4899',
                    '#06b6d4',
                    '#10b981',
                ],
                hoverOffset: 15,
                borderWidth: 0,
            }
        ]
    };

    const filteredDebts = outstandingInvoices.filter(inv =>
        (inv.customer?.name || '').toLowerCase().includes(debtSearch.toLowerCase()) ||
        (inv.id || '').toString().includes(debtSearch)
    );

    const formatCurrency = (val) => {
        const num = parseFloat(val || 0);
        return `$${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    return (
        <div className="space-y-6 pb-10 max-w-7xl mx-auto animate-reveal">
            {/* Top Bar with Period Selector */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.dashboard.metrics.profit}</h1>
                    <p className="text-sm font-medium text-slate-500 mt-1">{t.dashboard.growthTrends}</p>
                </div>

                <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                    {['today', 'this_month', 'this_year'].map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${period === p
                                ? 'bg-slate-100 text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                }`}
                        >
                            {t.dashboard.periods[p]}
                        </button>
                    ))}
                    <select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                        className="bg-transparent text-slate-500 text-sm font-semibold px-4 outline-none border-none cursor-pointer hover:text-slate-700"
                    >
                        <option value="yesterday">{t.dashboard.periods.yesterday}</option>
                        <option value="last_month">{t.dashboard.periods.last_month}</option>
                        <option value="last_year">{t.dashboard.periods.last_year}</option>
                    </select>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <HeroStatCard
                    label={t.dashboard.metrics.revenue}
                    value={formatCurrency(metrics.revenue)}
                    color="indigo"
                    trend={metrics.growth}
                    icon="💰"
                />
                <HeroStatCard
                    label={t.dashboard.metrics.profit}
                    value={formatCurrency(metrics.profit)}
                    color="emerald"
                    icon="📈"
                    trend={((metrics.profit - (metrics.prev_revenue - metrics.cogs)) / (metrics.prev_revenue - metrics.cogs || 1)) * 100}
                />
                <HeroStatCard
                    label={t.dashboard.metrics.growth}
                    value={`${metrics.growth > 0 ? '+' : ''}${parseFloat(metrics.growth).toFixed(1)}%`}
                    color="cyan"
                    icon="🚀"
                />
            </div>

            {/* Performance Spotlight */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Champions */}
                <div className="card p-6 flex flex-col relative overflow-hidden">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">{t.dashboard.marketChampions}</h3>
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm">📊</div>
                    </div>

                    <div className="space-y-6 overflow-y-auto custom-scrollbar max-h-[180px] pr-2">
                        {(data.category_champions || []).map((cat, idx) => (
                            <div key={cat.id} className="space-y-4 animate-reveal" style={{ animationDelay: `${idx * 0.1}s` }}>
                                <div className="flex items-center gap-2 border-l-2 border-indigo-200 pl-3">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{cat.name}</span>
                                </div>
                                <div className="space-y-3 pl-4">
                                    {(cat.top_items || []).map((item, iIdx) => (
                                        <div key={iIdx} className="flex justify-between items-center group/item">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-semibold text-slate-900 transition-colors">
                                                    {item.brand} {item.model_code}
                                                </span>
                                                <span className="text-xs text-slate-500 font-medium mt-0.5">${item.price}</span>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-sm font-bold text-indigo-600">{item.total_sold} <span className="text-xs text-slate-500 font-medium">{t.dashboard.units}</span></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Elite Performers (Global Top Sellers) */}
                <div className="card p-6 flex flex-col relative overflow-hidden">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">{t.dashboard.elitePerformers}</h3>
                        <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-sm">✨</div>
                    </div>

                    <div className="space-y-4 pr-2">
                        {(topProducts.all || []).map((product, idx) => (
                            <div key={product.id} className="flex items-center gap-4 group/elite animate-reveal" style={{ animationDelay: `${idx * 0.1}s` }}>
                                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-sm font-bold text-purple-600 group-hover/elite:bg-purple-600 group-hover/elite:text-white transition-all">
                                    0{idx + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-slate-900 truncate">{product.brand} {product.model_code}</p>
                                    <p className="text-xs font-medium text-slate-500 mt-0.5">{product.type}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-purple-600">{product.total_sold} <span className="text-xs text-slate-500 font-medium">{t.dashboard.units}</span></p>
                                    <p className="text-xs font-semibold text-slate-700 mt-0.5">${product.price}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 card p-8 min-h-[400px] flex flex-col">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-1">{t.dashboard.revenue}</h3>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{t.dashboard.growthTrends}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-slate-900">{formatCurrency(metrics.revenue)}</p>
                            <p className="text-xs font-bold text-emerald-600">+{metrics.growth.toFixed(1)}%</p>
                        </div>
                    </div>
                    <div className="flex-1 min-h-[250px]">
                        <Line
                            data={trendConfig}
                            options={{
                                maintainAspectRatio: false,
                                plugins: { legend: { display: false } },
                                scales: {
                                    y: { 
                                        display: true, 
                                        grid: { color: '#f1f5f9', drawBorder: false },
                                        ticks: { color: '#64748b', font: { size: 11 } }
                                    },
                                    x: {
                                        grid: { display: false },
                                        ticks: { color: '#64748b', font: { size: 11 } }
                                    }
                                }
                            }}
                        />
                    </div>
                </div>

                <div className="card p-8 flex flex-col items-center">
                    <h3 className="text-sm font-bold text-slate-800 tracking-wider self-start mb-8 uppercase">{t.dashboard.categoryDist}</h3>

                    <div className="w-full aspect-square relative flex items-center justify-center p-2 mb-6">
                        <Doughnut
                            data={categoryConfig}
                            options={{
                                cutout: '80%',
                                maintainAspectRatio: false,
                                plugins: { legend: { display: false } }
                            }}
                        />
                        <div className="absolute text-center">
                            <p className="text-3xl font-bold text-slate-900 tracking-tighter">
                                {charts.categories.length}
                            </p>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">{t.categories.title}</p>
                        </div>
                    </div>

                    <div className="w-full space-y-3 pt-6 border-t border-slate-100">
                        {(charts.categories || []).map((c, i) => (
                            <div key={i} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: categoryConfig.datasets[0].backgroundColor[i] }}></div>
                                    <span className="text-sm font-medium text-slate-600">
                                        {c.type ? (t.nav[c.type.toLowerCase()] || c.type) : t.dashboard.other}
                                    </span>
                                </div>
                                <span className="text-sm font-bold text-slate-900">{formatCurrency(c.total)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Tables Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Debts Table */}
                <div className="lg:col-span-2 card overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50">
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 mb-1">{t.dashboard.outstandingBalances}</h3>
                            <p className="text-xs font-medium text-slate-500">{outstandingInvoices.length} {t.dashboard.activeDebts}</p>
                        </div>
                        <div className="relative w-full sm:w-64">
                            <input
                                type="text"
                                placeholder={t.dashboard.findPlaceholder}
                                className="input-field pl-10 bg-white"
                                value={debtSearch}
                                onChange={(e) => setDebtSearch(e.target.value)}
                            />
                            <span className="absolute left-3 top-2.5 text-slate-400">🔎</span>
                        </div>
                    </div>

                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar flex-1 bg-white">
                        <table className="w-full divide-y divide-slate-200">
                            <tbody className="divide-y divide-slate-100">
                                {filteredDebts.map((inv, idx) => (
                                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors stagger-1 animate-reveal" style={{ animationDelay: `${idx * 0.05}s` }}>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-indigo-600 mb-0.5">ID: #{inv.id}</div>
                                            <div className="text-xs text-slate-500 font-medium">{new Date(inv.created_at).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-semibold text-slate-900 mb-0.5">{inv.customer?.name}</div>
                                            <div className="text-xs text-slate-500 font-medium">{inv.customer?.phone}</div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="text-xs font-semibold text-red-500 mb-0.5">{t.dashboard.table.debt}</div>
                                            <div className="text-base font-bold text-red-600">{formatCurrency(inv.total - inv.amount_paid)}</div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => { setPaymentModal(inv); setPaymentAmount((inv.total - inv.amount_paid).toFixed(2)); }}
                                                className="btn-secondary text-xs px-3 py-1.5"
                                            >
                                                {t.dashboard.table.process}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="card p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-900">{t.dashboard.recentTransactions}</h3>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md animate-pulse">● {t.dashboard.live}</span>
                    </div>
                    <div className="space-y-5 flex-1 overflow-y-auto custom-scrollbar pr-2">
                        {recentInvoices.map((inv, idx) => (
                            <div key={inv.id} className="flex items-center gap-4 group animate-reveal" style={{ animationDelay: `${idx * 0.12}s` }}>
                                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-sm font-bold text-indigo-600 group-hover:bg-indigo-50 transition-colors">
                                    {inv.id.toString().slice(-2)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 truncate">{inv.customer?.name || t.dashboard.guest}</p>
                                    <p className="text-xs font-medium text-slate-500 mt-0.5 uppercase">{inv.payment_method}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-slate-900">{formatCurrency(inv.total)}</p>
                                    <p className="text-xs font-medium text-slate-500">{new Date(inv.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Payment Modal Refined */}
            {paymentModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-reveal">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
                        <div className="px-8 py-6 border-b border-slate-100 relative">
                            <h2 className="text-xl font-bold text-slate-900 mb-1">{t.dashboard.modal.recordPayment}</h2>
                            <p className="text-sm font-medium text-slate-500">
                                {t.dashboard.modal.order} <span className="text-indigo-600 font-bold">#{paymentModal.id}</span>
                            </p>
                            <button
                                onClick={() => setPaymentModal(null)}
                                className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 text-xl"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-8">
                            <div className="bg-indigo-50 p-6 rounded-xl mb-8 border border-indigo-100 flex justify-between items-center">
                                <div>
                                    <p className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-1">{t.dashboard.modal.remaining}</p>
                                    <p className="text-3xl font-bold text-indigo-600">{formatCurrency(paymentModal.total - paymentModal.amount_paid)}</p>
                                </div>
                                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-xl">
                                    💳
                                </div>
                            </div>

                            <form onSubmit={handleProcessPayment} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">{t.dashboard.modal.paymentAmount}</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-3 text-slate-400 font-bold text-lg">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-2xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                                            value={paymentAmount}
                                            onChange={(e) => setPaymentAmount(e.target.value)}
                                            autoFocus
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentModal(null)}
                                        className="btn-secondary flex-1 py-3"
                                    >
                                        {t.dashboard.modal.cancel}
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary flex-[2] py-3 text-base"
                                    >
                                        {t.dashboard.modal.confirm}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function HeroStatCard({ label, value, color, trend, icon }) {
    const colors = {
        indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
        emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    };

    return (
        <div className="card p-6 flex flex-col justify-between h-[160px]">
            <div className="flex justify-between items-start">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl border ${colors[color]}`}>
                    {icon}
                </div>
                {trend !== undefined && (
                    <div className={`text-xs font-bold px-2.5 py-1 rounded-md ${trend >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
                    </div>
                )}
            </div>

            <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
                <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
            </div>
        </div>
    );
}
