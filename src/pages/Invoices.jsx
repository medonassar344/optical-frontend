import { useEffect, useState, useMemo } from 'react';
import api from '../api/axios';
import ProductBadge from '../components/ProductBadge';
import { useLanguage } from '../context/LanguageContext';

// Practical (Financial) print layout
function PracticalPrintLayout({ invoice, language }) {
    if (!invoice) return null;
    const isRtl = language === 'ar';
    return (
        <div className="p-6 bg-white text-black text-sm leading-relaxed" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
            <div className="text-center border-b-2 border-black pb-4 mb-6">
                <h1 className="text-2xl font-black">{isRtl ? 'فاتورة مبيعات' : 'Sales Invoice'}</h1>
                <p className="text-xs font-bold mt-1">{isRtl ? `رقم الفاتورة: ORD-#${invoice.id}` : `Invoice ID: ORD-#${invoice.id}`}</p>
                <p className="text-xs mt-0.5">{isRtl ? 'التاريخ' : 'Date'}: {new Date(invoice.created_at).toLocaleString()}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                    <span className="font-bold text-gray-600 block text-xs">{isRtl ? 'العميل' : 'Customer'}:</span>
                    <span className="font-extrabold text-black text-sm">{invoice.customer?.name || (isRtl ? 'ضيف' : 'Guest')}</span>
                </div>
                {invoice.customer?.phone && (
                    <div className={isRtl ? 'text-left' : 'text-right'}>
                        <span className="font-bold text-gray-600 block text-xs">{isRtl ? 'رقم الهاتف' : 'Phone'}:</span>
                        <span className="font-extrabold text-black text-sm">{invoice.customer.phone}</span>
                    </div>
                )}
            </div>

            <div className="border-b-2 border-black mb-6">
                <table className="w-full text-right text-xs">
                    <thead>
                        <tr className="border-b border-black font-black">
                            <th className={`pb-2 ${isRtl ? 'text-right' : 'text-left'}`}>{isRtl ? 'المنتج' : 'Product'}</th>
                            <th className="pb-2 text-center">{isRtl ? 'الكمية' : 'Qty'}</th>
                            <th className={`pb-2 ${isRtl ? 'text-left' : 'text-right'}`}>{isRtl ? 'السعر' : 'Price'}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {invoice.items.map(item => (
                            <tr key={item.id} className="py-2">
                                <td className={`py-2 ${isRtl ? 'text-right' : 'text-left'}`}>
                                    <div className="font-bold uppercase text-black">{item.product?.brand} {item.product?.model_code}</div>
                                    <div className="text-[10px] text-gray-500 uppercase">{item.product?.type}</div>
                                </td>
                                <td className="py-2 text-center font-bold text-black">{item.quantity}</td>
                                <td className={`py-2 font-bold text-black ${isRtl ? 'text-left' : 'text-right'}`}>${item.subtotal}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-end">
                <div className="w-64 space-y-2 border-t border-gray-300 pt-3 text-xs">
                    <div className="flex justify-between">
                        <span>{isRtl ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
                        <span className="font-bold">${invoice.subtotal}</span>
                    </div>
                    {parseFloat(invoice.discount) > 0 && (
                        <div className="flex justify-between text-red-600">
                            <span>{isRtl ? 'الخصم:' : 'Discount:'}</span>
                            <span className="font-bold">-${invoice.discount}</span>
                        </div>
                    )}
                    <div className="flex justify-between border-t border-black pt-2 font-black text-sm">
                        <span>{isRtl ? 'المجموع الكلي:' : 'Total:'}</span>
                        <span>${invoice.total}</span>
                    </div>
                    <div className="flex justify-between text-emerald-700">
                        <span>{isRtl ? 'المدفوع:' : 'Paid:'}</span>
                        <span className="font-bold">${invoice.amount_paid}</span>
                    </div>
                    {invoice.balance > 0 && (
                        <div className="flex justify-between text-orange-600 font-bold">
                            <span>{isRtl ? 'المتبقي:' : 'Balance:'}</span>
                            <span>${invoice.balance}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Prescription print layout
function PrescriptionPrintLayout({ invoice, language }) {
    if (!invoice || !invoice.customer) return null;
    const isRtl = language === 'ar';
    const medInfo = invoice.customer.medical_info;
    return (
        <div className="p-6 bg-white text-black text-sm leading-relaxed" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
            <div className="text-center border-b-2 border-black pb-4 mb-6">
                <h1 className="text-2xl font-black">{isRtl ? 'كارت كشف قياسات النظر' : 'Vision Prescription Card'}</h1>
                <p className="text-xs font-bold mt-1">{isRtl ? `العميل: ${invoice.customer.name}` : `Customer: ${invoice.customer.name}`}</p>
                {invoice.customer.phone && <p className="text-xs mt-0.5">{isRtl ? 'الهاتف' : 'Phone'}: {invoice.customer.phone}</p>}
                <p className="text-xs mt-0.5">{isRtl ? 'التاريخ' : 'Date'}: {new Date(invoice.created_at).toLocaleDateString()}</p>
            </div>

            <div className="border border-black rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center mb-4 border-b border-gray-200 pb-2">
                    <span className="font-black text-xs">{isRtl ? 'قياسات كشف النظر' : 'Vision Measurements'}</span>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-500">IPD</span>
                        <div className="border border-black rounded px-2 py-0.5 text-xs font-bold">
                            {medInfo?.ipd || '0.00'}
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="grid grid-cols-5 gap-2 text-[10px] font-bold text-gray-500 text-center uppercase">
                        <div className="col-span-1"></div>
                        <div>SPH</div>
                        <div>CYL</div>
                        <div>AXIS</div>
                        <div>ADD</div>
                    </div>

                    {[
                        { key: 'od', label: isRtl ? 'العين اليمنى (OD)' : 'Right Eye (OD)' },
                        { key: 'os', label: isRtl ? 'العين اليسرى (OS)' : 'Left Eye (OS)' }
                    ].map(eye => (
                        <div key={eye.key} className="grid grid-cols-5 gap-2 items-center text-center">
                            <span className="text-[10px] font-bold">{eye.label}</span>
                            <div className="border border-gray-300 rounded py-0.5 text-xs font-bold">
                                {medInfo?.[eye.key]?.sph || '0.00'}
                            </div>
                            <div className="border border-gray-300 rounded py-0.5 text-xs font-bold">
                                {medInfo?.[eye.key]?.cyl || '0.00'}
                            </div>
                            <div className="border border-gray-300 rounded py-0.5 text-xs font-bold">
                                {medInfo?.[eye.key]?.axis || '0'}
                            </div>
                            <div className="border border-gray-300 rounded py-0.5 text-xs font-bold">
                                {medInfo?.[eye.key]?.add || '0.00'}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {invoice.items.some(item => item.product?.type === 'lenses' || item.product?.type === 'contactLens' || item.lens_notes) && (
                <div className="border-t border-black pt-4">
                    <h3 className="text-xs font-bold mb-3 uppercase tracking-wider">{isRtl ? 'تفاصيل العدسات المطلوبة' : 'Requested Lenses Details'}:</h3>
                    <div className="space-y-3">
                        {invoice.items.filter(item => item.product?.type === 'lenses' || item.product?.type === 'contactLens' || item.lens_notes).map(item => (
                            <div key={item.id} className="border border-gray-300 rounded-lg p-3">
                                <div className="flex justify-between items-center mb-1 font-bold text-xs">
                                    <span className="uppercase">{item.product?.brand} {item.product?.model_code}</span>
                                    <span>{isRtl ? `الكمية: ${item.quantity}` : `Qty: ${item.quantity}`}</span>
                                </div>
                                {item.lens_notes && (
                                    <div className="text-xs text-gray-700 bg-gray-50 border border-gray-100 rounded p-2 whitespace-pre-wrap mt-2">
                                        {item.lens_notes}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default function Invoices() {
    const { t, language } = useLanguage();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedMonths, setExpandedMonths] = useState({});
    const [expandedDays, setExpandedDays] = useState({});
    const [printType, setPrintType] = useState('practical');
  const [showPrintModal, setShowPrintModal] = useState(false);
    const [showPrintOptions, setShowPrintOptions] = useState(false);
    const [selectedPrints, setSelectedPrints] = useState({
        practical: false,
        prescription: false,
        comprehensive: false,
    });

    const triggerPrint = (type) => {
        setPrintType(type);
        setTimeout(() => {
            window.print();
        }, 50);
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const { data } = await api.get('/invoices');
            const list = data.data || [];
            setInvoices(list);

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

    const handleViewInvoice = async (id) => {
        try {
            const { data } = await api.get(`/invoices/${id}`);
            setSelectedInvoice(data);
        } catch (e) {
            console.error(e);
            alert(t.invoices.failedDetails);
        }
    };

    // Filtered list
    const filteredInvoices = useMemo(() => {
        return invoices.filter(inv =>
            inv.id.toString().includes(searchTerm) ||
            inv.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [invoices, searchTerm]);

    // Grouping Logic: Month -> Day -> Invoices[]
    const groupedData = useMemo(() => {
        const groups = {};
        filteredInvoices.forEach(inv => {
            const date = new Date(inv.created_at);
            const monthKey = date.toLocaleString('default', { month: 'long', year: 'numeric' });
            const dayKey = date.toLocaleDateString();

            if (!groups[monthKey]) {
                groups[monthKey] = { total: 0, days: {} };
            }
            if (!groups[monthKey].days[dayKey]) {
                groups[monthKey].days[dayKey] = { total: 0, invoices: [] };
            }

            groups[monthKey].total += parseFloat(inv.total);
            groups[monthKey].days[dayKey].total += parseFloat(inv.total);
            groups[monthKey].days[dayKey].invoices.push(inv);
        });
        return groups;
    }, [filteredInvoices]);

    const toggleMonth = (key) => {
        setExpandedMonths(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const toggleDay = (key) => {
        setExpandedDays(prev => ({ ...prev, [key]: !prev[key] }));
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="space-y-8 pb-16 max-w-7xl mx-auto animate-reveal">
            {/* Header / Search */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                        {t.nav.salesHistory}
                    </h1>
                    <p className="text-sm font-medium text-slate-500 mt-2">{t.invoices.description}</p>
                </div>

                <div className="relative w-full sm:w-80">
                    <input
                        type="text"
                        placeholder={t.invoices.searchPlaceholder}
                        className="input-field pl-10 bg-white"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <span className="absolute left-3 top-2.5 text-slate-400">🔎</span>
                </div>
            </div>

            {/* Content Area */}
            {Object.keys(groupedData).length === 0 ? (
                <div className="p-16 text-center card bg-slate-50 border-dashed">
                    <div className="text-4xl mb-4 text-slate-300">📄</div>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">No Transactions</p>
                    <p className="text-slate-400 font-medium text-sm">{t.invoices.noMatches}</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(groupedData).map(([monthKey, monthData], mIdx) => (
                        <div key={monthKey} className="space-y-4 animate-reveal" style={{ animationDelay: `${mIdx * 0.1}s` }}>
                            {/* Month Accordion Header */}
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
                                            📅
                                        </div>
                                        <div className="text-left">
                                            <h2 className={`text-xl font-bold tracking-tight uppercase ${expandedMonths[monthKey] ? 'text-white' : 'text-slate-900'}`}>{monthKey}</h2>
                                            <p className={`text-xs font-semibold uppercase tracking-wider mt-1 ${expandedMonths[monthKey] ? 'text-indigo-200' : 'text-slate-500'}`}>
                                                {Object.keys(monthData.days).length} Active selling days
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <div className="text-right">
                                            <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${expandedMonths[monthKey] ? 'text-indigo-200' : 'text-slate-500'}`}>{t.invoices.monthlyVolume}</p>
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

                            {/* Days within Month */}
                            {expandedMonths[monthKey] && (
                                <div className="grid grid-cols-1 gap-4 pl-4 sm:pl-8 border-l-2 border-slate-200 ml-4 animate-reveal">
                                    {Object.entries(monthData.days).map(([dayKey, dayData], dIdx) => (
                                        <div key={dayKey} className="space-y-3 animate-reveal" style={{ animationDelay: `${dIdx * 0.05}s` }}>
                                            {/* Day Header */}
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
                                                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${expandedDays[dayKey] ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                                                        {dayData.invoices.length} orders
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <span className="text-sm font-bold text-slate-900">${dayData.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                                    <span className={`text-xs transition-transform duration-300 ${expandedDays[dayKey] ? 'rotate-180 text-indigo-600' : 'text-slate-400'}`}>▼</span>
                                                </div>
                                            </button>

                                            {/* Orders Table for Day */}
                                            {expandedDays[dayKey] && (
                                                <div className="card overflow-hidden animate-reveal stagger-1 ml-4 sm:ml-8">
                                                    <table className="min-w-full text-left divide-y divide-slate-200">
                                                        <thead className="bg-slate-50">
                                                            <tr>
                                                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.invoices.order}</th>
                                                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.customer}</th>
                                                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.invoices.financials}</th>
                                                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.invoices.method}</th>
                                                                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="bg-white divide-y divide-slate-200">
                                                            {dayData.invoices.map((inv, pIdx) => (
                                                                <tr key={inv.id} className="hover:bg-slate-50 transition-colors animate-reveal" style={{ animationDelay: `${pIdx * 0.05}s` }}>
                                                                    <td className="px-6 py-4">
                                                                        <div className="text-sm font-bold text-indigo-600">#{inv.id}</div>
                                                                        <div className="text-xs font-medium text-slate-500 mt-0.5">{new Date(inv.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                                                    </td>
                                                                    <td className="px-6 py-4">
                                                                        <div className="text-sm font-semibold text-slate-900 uppercase">{inv.customer?.name || t.dashboard.guest}</div>
                                                                        <div className="text-xs font-medium text-slate-500 mt-0.5">{inv.customer?.phone}</div>
                                                                    </td>
                                                                    <td className="px-6 py-4">
                                                                        <div className="flex items-center gap-3">
                                                                            <span className="text-base font-bold text-slate-900">${inv.total}</span>
                                                                            {inv.balance > 0 && (
                                                                                <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-100">
                                                                                    -${inv.balance} DEBT
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4">
                                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 uppercase">
                                                                            {inv.payment_method}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-right">
                                                                        <button
                                                                            onClick={() => handleViewInvoice(inv.id)}
                                                                            className="text-sm font-semibold text-indigo-600 hover:text-indigo-900 transition-colors"
                                                                        >
                                                                            {t.invoices.viewRecord}
                                                                        </button>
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

            {/* Invoice Details Modal (Light Theme) */}
            {selectedInvoice && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-reveal">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                        
                        <div className="flex justify-between items-start p-6 border-b border-slate-200 bg-slate-50 flex-shrink-0">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">{t.invoices.invoiceTitle}</h2>
                                <p className="text-sm font-semibold text-indigo-600 uppercase mt-1">{t.invoices.serialId}: #{selectedInvoice.id}</p>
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
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{t.invoices.clientIdentity}</p>
                                    <p className="text-base font-bold text-slate-900 uppercase">{selectedInvoice.customer?.name || t.invoices.guestAccount}</p>
                                    <p className="text-sm font-medium text-slate-500 mt-0.5">{selectedInvoice.customer?.phone}</p>
                                </div>
                                <div className="card p-5 bg-white">
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{t.invoices.transactionDetails}</p>
                                    <p className="text-base font-bold text-indigo-600 uppercase">{selectedInvoice.payment_method}</p>
                                    <p className="text-xs font-medium text-slate-500 mt-0.5">Recorded by {selectedInvoice.user?.name}</p>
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
                                                        <ProductBadge product={item.product} />
                                                    </td>
                                                    <td className="px-4 py-3 text-center text-sm font-semibold text-slate-700">{item.quantity}</td>
                                                    <td className="px-4 py-3 text-right text-sm font-bold text-slate-900">${item.subtotal}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Ledger */}
                            {selectedInvoice.payments?.length > 0 && (
                                <div className="mb-8 card bg-slate-50 p-6 border-slate-200">
                                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center mb-4">{t.invoices.paymentLifecycle}</h4>
                                    <div className="space-y-3">
                                        {selectedInvoice.payments.map(pay => (
                                            <div key={pay.id} className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900">{new Date(pay.created_at).toLocaleDateString()}</p>
                                                    <p className="text-xs text-slate-500 font-medium uppercase mt-0.5">{pay.notes || "Auto Processed"}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-emerald-600 font-bold text-sm">+${pay.amount}</p>
                                                    <p className="text-xs text-slate-500 font-semibold uppercase mt-0.5">{pay.payment_method}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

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
                                    {selectedInvoice.balance > 0 && (
                                        <div className="flex justify-between text-sm font-semibold text-orange-500 uppercase tracking-wider">
                                            <span>{t.invoices.outstanding}</span>
                                            <span>${selectedInvoice.balance}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-2xl font-bold text-indigo-600 tracking-tight pt-3 border-t border-slate-200">
                                        <span className="text-sm uppercase tracking-wider self-center text-slate-800">{t.common.total}</span>
                                        <span>${selectedInvoice.total}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 p-6 border-t border-slate-200 bg-slate-50 flex-shrink-0 no-print">
                        <button
                            onClick={() => setShowPrintOptions(true)}
                            className="btn-primary flex-1"
                        >
                            🖨️ {t.common.print}
                        </button>
                            <button
                                onClick={() => setSelectedInvoice(null)}
                                className="btn-primary px-8 ml-2"
                            >
                                {t.common.dismiss}
                            </button>
                        </div>
                    </div>
                </div>
            )}
{/* Print Options Modal */}
{showPrintOptions && (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-70 animate-reveal">
        <div className="bg-white rounded-xl shadow-lg max-w-sm w-full p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-4 text-center">اختر نسخة الطباعة</h3>
            <div className="flex flex-col gap-3">
                <label className="flex items-center space-x-2">
                    <input type="checkbox" checked={selectedPrints.practical} onChange={e => setSelectedPrints({ ...selectedPrints, practical: e.target.checked })} className="form-checkbox" />
                    <span>طباعة عملية</span>
                </label>
                <label className="flex items-center space-x-2">
                    <input type="checkbox" checked={selectedPrints.prescription} onChange={e => setSelectedPrints({ ...selectedPrints, prescription: e.target.checked })} className="form-checkbox" />
                    <span>طباعة وصفة</span>
                </label>
                <label className="flex items-center space-x-2">
                    <input type="checkbox" checked={selectedPrints.comprehensive} onChange={e => setSelectedPrints({ ...selectedPrints, comprehensive: e.target.checked })} className="form-checkbox" />
                    <span>طباعة شاملة</span>
                </label>
                <div className="flex gap-2 mt-4">
                    <button
                        className="btn-primary flex-1"
                        onClick={() => {
                            const types = Object.entries(selectedPrints)
                                .filter(([_, v]) => v)
                                .map(([k]) => k);
                            types.forEach((type, idx) => {
                                setTimeout(() => triggerPrint(type), idx * 200);
                            });
                            setShowPrintOptions(false);
                        }}
                        disabled={Object.values(selectedPrints).every(v => !v)}
                    >
                        طباعة مختارة
                    </button>
                    <button
                        className="btn-secondary flex-1"
                        onClick={() => setShowPrintOptions(false)}
                    >
                        إلغاء
                    </button>
                </div>
            </div>
        </div>
    </div>
)}
{showPrintModal && (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-reveal">
        <div className="bg-white rounded-xl shadow-lg max-w-sm w-full p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-4 text-center">اختر نوع الطباعة</h3>
            <div className="flex flex-col gap-3">
                <button
                    className="btn-primary"
                    onClick={() => {
                        setPrintType('practical');
                        setShowPrintModal(false);
                        triggerPrint('practical');
                    }}
                >
                    💼 طباعة عملية
                </button>
                <button
                    className="btn-primary"
                    onClick={() => {
                        setPrintType('prescription');
                        setShowPrintModal(false);
                        triggerPrint('prescription');
                    }}
                >
                    👁️ طباعة وصفة
                </button>
                <button
                    className="btn-primary"
                    onClick={() => {
                        setPrintType('comprehensive');
                        setShowPrintModal(false);
                        triggerPrint('comprehensive');
                    }}
                >
                    📜 طباعة شاملة
                </button>
                <button
                    className="btn-secondary mt-2"
                    onClick={() => setShowPrintModal(false)}
                >
                    إلغاء
                </button>
            </div>
        </div>
    </div>
)}
        </div>
    );
}
