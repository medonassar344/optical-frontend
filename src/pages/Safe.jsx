import { useEffect, useState, useMemo } from 'react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

export default function Safe() {
    const { t } = useLanguage();
    const [payments, setPayments] = useState([]);
    const [totalInSafe, setTotalInSafe] = useState(0);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, initial, debt_payment, manual
    const [expandedMonths, setExpandedMonths] = useState({});
    const [expandedDays, setExpandedDays] = useState({});
    const [showManualModal, setShowManualModal] = useState(false);
    const [manualForm, setManualForm] = useState({ amount: '', notes: '', payment_method: 'cash' });
    const [isSaving, setIsSaving] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);

    useEffect(() => {
        fetchSafeData();
    }, []);

    const fetchSafeData = async () => {
        try {
            const { data } = await api.get('/safe');
            const list = data.data || [];
            setPayments(list);
            setTotalInSafe(data.total_in_safe);

            // Auto-expand current month and today's day
            if (list.length > 0) {
                const now = new Date();
                const currentMonthKey = now.toLocaleString('default', { month: 'long', year: 'numeric' });
                const todayKey = now.toLocaleDateString();
                setExpandedMonths({ [currentMonthKey]: true });
                setExpandedDays({ [todayKey]: true });
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteEntry = async (id) => {
        if (!confirm(t.safe.confirmDelete)) return;

        try {
            await api.delete(`/safe/${id}`);
            fetchSafeData();
            alert(t.safe.entryDeleted);
        } catch (e) {
            console.error(e);
            alert(t.safe.failed);
        }
    };

    const handleAddManualEntry = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await api.post('/safe', manualForm);
            setShowManualModal(false);
            setManualForm({ amount: '', notes: '', payment_method: 'cash' });
            fetchSafeData();
            alert(t.safe.addSuccess);
        } catch (e) {
            console.error(e);
            alert(t.safe.addFailed);
        } finally {
            setIsSaving(false);
        }
    };

    const handleViewInvoice = async (invoiceId) => {
        try {
            const { data } = await api.get(`/invoices/${invoiceId}`);
            setSelectedInvoice(data);
        } catch (e) {
            console.error(e);
            alert(t.invoices.failedLoad);
        }
    };

    const filteredPayments = useMemo(() => {
        return payments.filter(p => filter === 'all' || p.type === filter);
    }, [payments, filter]);

    // Grouping Logic: Month -> Day -> Payments[]
    const groupedData = useMemo(() => {
        const groups = {};
        filteredPayments.forEach(pay => {
            const date = new Date(pay.created_at);
            const monthKey = date.toLocaleString('default', { month: 'long', year: 'numeric' });
            const dayKey = date.toLocaleDateString();

            if (!groups[monthKey]) {
                groups[monthKey] = { total: 0, days: {} };
            }
            if (!groups[monthKey].days[dayKey]) {
                groups[monthKey].days[dayKey] = { total: 0, payments: [] };
            }

            groups[monthKey].total += parseFloat(pay.amount);
            groups[monthKey].days[dayKey].total += parseFloat(pay.amount);
            groups[monthKey].days[dayKey].payments.push(pay);
        });
        return groups;
    }, [filteredPayments]);

    const toggleMonth = (key) => setExpandedMonths(prev => ({ ...prev, [key]: !prev[key] }));
    const toggleDay = (key) => setExpandedDays(prev => ({ ...prev, [key]: !prev[key] }));

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-slate-500 font-medium text-sm">{t.safe.loadingSafe}</p>
        </div>
    );

    return (
        <div className="space-y-8 pb-16 max-w-7xl mx-auto animate-reveal">
            {/* Header / Top Stats */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                        {t.nav.safe}
                    </h1>
                    <p className="text-sm font-medium text-slate-500 mt-2">{t.safe.description}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
                    <div className="card flex-1 min-w-[280px] p-6 relative overflow-hidden bg-white">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.safe.totalBalance}</p>
                        <div className="flex items-end gap-3">
                            <span className="text-3xl font-bold text-slate-900 tracking-tight">${parseFloat(totalInSafe).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            <span className="text-xs font-bold text-emerald-600 mb-1.5 uppercase tracking-widest">{t.dashboard.live}</span>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowManualModal(true)}
                        className="btn-primary py-6 px-8 text-sm h-fit shadow-md whitespace-nowrap"
                    >
                        + {t.safe.addEntry}
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 items-center bg-white border border-slate-200 p-2 rounded-xl w-fit shadow-sm">
                <FilterBtn label={t.safe.allStreams} active={filter === 'all'} onClick={() => setFilter('all')} />
                <FilterBtn label={t.safe.newOrders} active={filter === 'initial'} onClick={() => setFilter('initial')} />
                <FilterBtn label={t.safe.remaining} active={filter === 'debt_payment'} onClick={() => setFilter('debt_payment')} />
                <FilterBtn label={t.safe.manual} active={filter === 'manual'} onClick={() => setFilter('manual')} />
            </div>

            {/* Safe Content */}
            {Object.keys(groupedData).length === 0 ? (
                <div className="p-16 text-center card bg-slate-50 border-dashed">
                    <div className="text-4xl mb-4 text-slate-300">🏦</div>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Empty Vault</p>
                    <p className="text-slate-400 font-medium text-sm">{t.safe.noMatches}</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(groupedData).map(([monthKey, monthData], mIdx) => (
                        <div key={monthKey} className="space-y-4 animate-reveal" style={{ animationDelay: `${mIdx * 0.1}s` }}>
                            {/* Month Header */}
                            <button
                                onClick={() => toggleMonth(monthKey)}
                                className={`w-full group relative overflow-hidden transition-all duration-300 rounded-2xl border ${expandedMonths[monthKey]
                                    ? 'bg-indigo-600 border-indigo-700 shadow-md'
                                    : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm'
                                    }`}
                            >
                                <div className="flex justify-between items-center p-6 relative z-10">
                                    <div className="flex items-center gap-6">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all ${expandedMonths[monthKey] ? 'bg-indigo-500/50 text-white' : 'bg-indigo-50 text-indigo-600'}`}>
                                            🏦
                                        </div>
                                        <div className="text-left">
                                            <h2 className={`text-xl font-bold tracking-tight uppercase ${expandedMonths[monthKey] ? 'text-white' : 'text-slate-900'}`}>{monthKey}</h2>
                                            <p className={`text-xs font-semibold uppercase tracking-wider mt-1 ${expandedMonths[monthKey] ? 'text-indigo-200' : 'text-slate-500'}`}>
                                                {Object.keys(monthData.days).length} {t.safe.entries} recorded
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <div className="text-right">
                                            <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${expandedMonths[monthKey] ? 'text-indigo-200' : 'text-slate-500'}`}>{t.safe.monthlyTotal}</p>
                                            <p className={`text-2xl font-bold ${expandedMonths[monthKey] ? 'text-white' : 'text-slate-900'}`}>
                                                ${monthData.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </p>
                                        </div>
                                        <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-transform duration-300 ${expandedMonths[monthKey] ? 'border-white/30 text-white rotate-180' : 'border-slate-200 text-slate-400'}`}>
                                            ▼
                                        </div>
                                    </div>
                                </div>
                            </button>

                            {/* Days List */}
                            {expandedMonths[monthKey] && (
                                <div className="grid grid-cols-1 gap-4 pl-4 sm:pl-8 border-l-2 border-slate-200 ml-4 animate-reveal">
                                    {Object.entries(monthData.days).map(([dayKey, dayData], dIdx) => (
                                        <div key={dayKey} className="space-y-3 animate-reveal" style={{ animationDelay: `${dIdx * 0.05}s` }}>
                                            {/* Day Row */}
                                            <button
                                                onClick={() => toggleDay(dayKey)}
                                                className={`w-full flex justify-between items-center px-6 py-4 rounded-xl border transition-all ${expandedDays[dayKey]
                                                    ? 'bg-slate-50 border-slate-300 shadow-sm'
                                                    : 'bg-white border-slate-200 hover:bg-slate-50'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-2 h-2 rounded-full ${expandedDays[dayKey] ? 'bg-indigo-600' : 'bg-slate-300'}`}></div>
                                                    <h3 className={`text-sm font-bold uppercase tracking-wider ${expandedDays[dayKey] ? 'text-indigo-700' : 'text-slate-700'}`}>
                                                        {new Date(dayKey).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}
                                                    </h3>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <span className="text-sm font-bold text-slate-900">${dayData.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                                    <span className={`text-xs transition-transform duration-300 ${expandedDays[dayKey] ? 'rotate-180 text-indigo-600' : 'text-slate-400'}`}>▼</span>
                                                </div>
                                            </button>

                                            {/* Tables for each Day */}
                                            {expandedDays[dayKey] && (
                                                <div className="card overflow-hidden animate-reveal stagger-1 ml-4 sm:ml-8">
                                                    <table className="min-w-full text-left divide-y divide-slate-200">
                                                        <thead className="bg-slate-50">
                                                            <tr>
                                                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.safe.serialTime}</th>
                                                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.safe.entity}</th>
                                                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.safe.stream}</th>
                                                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.safe.value}</th>
                                                                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="bg-white divide-y divide-slate-200">
                                                            {dayData.payments.map((pay, pIdx) => (
                                                                <tr key={pay.id} className="hover:bg-slate-50 transition-colors animate-reveal" style={{ animationDelay: `${pIdx * 0.05}s` }}>
                                                                    <td className="px-6 py-4">
                                                                        <div className="text-sm font-bold text-indigo-600">{pay.invoice_id ? `ORD-#${pay.invoice_id}` : t.safe.manualSafe}</div>
                                                                        <div className="text-xs font-medium text-slate-500 mt-0.5">{new Date(pay.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                                                        {pay.notes && <div className="text-[10px] font-semibold text-slate-600 mt-2 bg-slate-100 px-2 py-1 rounded w-fit border border-slate-200">💬 {pay.notes}</div>}
                                                                    </td>
                                                                    <td className="px-6 py-4">
                                                                        <span className="text-sm font-semibold text-slate-900 uppercase">
                                                                            {pay.invoice?.customer?.name || (pay.invoice_id ? t.safe.guestStream : t.admin)}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-6 py-4">
                                                                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider border ${pay.type === 'initial'
                                                                            ? 'text-blue-700 bg-blue-50 border-blue-200'
                                                                            : pay.type === 'debt_payment'
                                                                                ? 'text-orange-700 bg-orange-50 border-orange-200'
                                                                                : 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                                                            }`}>
                                                                            {pay.type === 'initial' ? t.safe.initial : pay.type === 'debt_payment' ? t.safe.remaining : t.safe.manual}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-6 py-4">
                                                                        <div className="font-bold text-slate-900 text-base tracking-tight">+${parseFloat(pay.amount).toLocaleString()}</div>
                                                                        <div className="text-xs text-slate-500 uppercase font-medium">{pay.payment_method}</div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-right space-x-3">
                                                                        {pay.invoice_id && (
                                                                            <button onClick={() => handleViewInvoice(pay.invoice_id)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-900 transition-colors">{t.invoices.viewRecord}</button>
                                                                        )}
                                                                        <button onClick={() => handleDeleteEntry(pay.id)} className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors">{t.safe.reverseTransaction}</button>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Manual Entry Modal (Light Theme) */}
            {showManualModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-reveal">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
                        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50">
                            <h2 className="text-xl font-bold text-slate-900 tracking-tight uppercase">{t.safe.addManualEntry}</h2>
                        </div>

                        <form onSubmit={handleAddManualEntry} className="flex flex-col flex-1">
                            <div className="p-6 space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2 uppercase tracking-wider">{t.safe.amount}</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-3 text-slate-400 font-bold text-lg">$</span>
                                        <input
                                            required
                                            type="number"
                                            step="0.01"
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                                            placeholder="0.00"
                                            value={manualForm.amount}
                                            onChange={e => setManualForm({ ...manualForm, amount: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2 uppercase tracking-wider">{t.safe.notes}</label>
                                    <textarea
                                        className="input-field h-24 resize-none"
                                        placeholder={t.safe.notes}
                                        value={manualForm.notes}
                                        onChange={e => setManualForm({ ...manualForm, notes: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex gap-4">
                                <button type="button" onClick={() => setShowManualModal(false)} className="btn-secondary flex-1">{t.common.cancel}</button>
                                <button
                                    disabled={isSaving}
                                    className="btn-primary flex-[2]"
                                >
                                    {isSaving ? t.common.loading : t.common.save}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Invoice Details Modal */}
            {selectedInvoice && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-reveal">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex justify-between items-start p-6 border-b border-slate-200 bg-slate-50 flex-shrink-0">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">{t.nav.history}</h2>
                                <p className="text-sm font-semibold text-indigo-600 uppercase mt-1">{t.common.orderNo} #{selectedInvoice.id}</p>
                            </div>
                            <button
                                onClick={() => setSelectedInvoice(null)}
                                className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors text-xl"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                            <div className="grid grid-cols-2 gap-6 mb-8">
                                <div className="card p-5 bg-white">
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{t.dashboard.customer}</p>
                                    <p className="text-base font-bold text-slate-900 uppercase">{selectedInvoice.customer?.name || t.dashboard.guest}</p>
                                    <p className="text-sm font-medium text-slate-500 mt-0.5">{selectedInvoice.customer?.phone}</p>
                                </div>
                                <div className="card p-5 bg-white">
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{t.dashboard.method}</p>
                                    <p className="text-base font-bold text-indigo-600 uppercase">{selectedInvoice.payment_method}</p>
                                    <p className="text-xs font-medium text-slate-500 mt-0.5">By {selectedInvoice.user?.name}</p>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-center">{t.invoices.purchasedInventory}</h4>
                                <div className="card overflow-hidden">
                                    <table className="min-w-full text-left divide-y divide-slate-200">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.invoices.article}</th>
                                                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.qty}</th>
                                                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-100">
                                            {selectedInvoice.items.map(item => (
                                                <tr key={item.id} className="hover:bg-slate-50">
                                                    <td className="px-4 py-3">
                                                        <div className="text-sm font-semibold text-slate-900 uppercase">{item.product?.brand} {item.product?.model_code}</div>
                                                        <div className="text-xs font-medium text-slate-500 mt-0.5 uppercase">{item.product?.type}</div>
                                                    </td>
                                                    <td className="px-4 py-3 text-center text-sm font-semibold text-slate-700">{item.quantity}</td>
                                                    <td className="px-4 py-3 text-right text-sm font-bold text-slate-900">${item.subtotal}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="flex justify-end mb-4">
                                <div className="w-64 space-y-3 pt-4 border-t border-slate-200">
                                    <div className="flex justify-between text-sm font-semibold text-slate-600 uppercase tracking-wider">
                                        <span>Subtotal</span>
                                        <span className="text-slate-900">${selectedInvoice.subtotal}</span>
                                    </div>
                                    <div className="flex justify-between text-sm font-semibold text-red-500 uppercase tracking-wider">
                                        <span>{t.invoices.discount}</span>
                                        <span>-${selectedInvoice.discount}</span>
                                    </div>
                                    <div className="flex justify-between text-sm font-semibold text-emerald-600 uppercase tracking-wider">
                                        <span>Paid</span>
                                        <span>${selectedInvoice.amount_paid}</span>
                                    </div>
                                    <div className="flex justify-between text-2xl font-bold text-indigo-600 tracking-tight pt-3 border-t border-slate-200">
                                        <span className="text-sm uppercase tracking-wider self-center text-slate-800">{t.common.total}</span>
                                        <span>${selectedInvoice.total}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex gap-4 p-6 border-t border-slate-200 bg-slate-50 flex-shrink-0 no-print">
                            <button
                                onClick={() => window.print()}
                                className="btn-secondary flex-1"
                            >
                                🖨️ {t.invoices.generatePdf}
                            </button>
                            <button
                                onClick={() => setSelectedInvoice(null)}
                                className="btn-primary px-8"
                            >
                                {t.common.close}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function FilterBtn({ label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all uppercase tracking-wider border ${active
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-50'
                }`}
        >
            {label}
        </button>
    );
}
