import { useEffect, useState, useMemo } from 'react';
import api from '../api/axios';
import CustomerForm from '../components/CustomerForm';
import { useLanguage } from '../context/LanguageContext';

export default function Customers() {
    const { t } = useLanguage();
    const [customers, setCustomers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [viewingHistory, setViewingHistory] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        const { data } = await api.get('/customers');
        setCustomers(data.data);
    };

    const filteredCustomers = useMemo(() => {
        return customers.filter(c =>
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.phone.includes(searchQuery)
        );
    }, [customers, searchQuery]);

    const handleSave = async (formData) => {
        try {
            if (editingCustomer) {
                await api.put(`/customers/${editingCustomer.id}`, formData);
            } else {
                await api.post('/customers', formData);
            }
            setShowModal(false);
            setEditingCustomer(null);
            fetchCustomers();
        } catch (e) {
            console.error(e);
            alert(t.customers.failedSave);
        }
    };

    const handleEdit = (customer) => {
        setEditingCustomer(customer);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm(t.common.areYouSure)) return;
        await api.delete(`/customers/${id}`);
        fetchCustomers();
    };

    const handleViewHistory = async (customer) => {
        try {
            const { data } = await api.get(`/customers/${customer.id}`);
            setViewingHistory(data);
        } catch (e) {
            console.error(e);
            alert(t.customers.failedHistory);
        }
    };

    return (
        <div className="space-y-6 pb-10 max-w-7xl mx-auto animate-reveal">
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row justify-between items-end gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.customers.customers}</h1>
                    <p className="text-sm font-medium text-slate-500 mt-1">
                        {filteredCustomers.length} {t.customers.customers.toLowerCase()} {t.dashboard.live}
                    </p>
                </div>
                <div className="flex w-full sm:w-auto gap-4 items-center">
                    <div className="relative flex-1 sm:min-w-[350px]">
                        <input
                            type="text"
                            placeholder={t.customers.searchPlaceholder}
                            className="input-field pl-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <span className="absolute left-3 top-2.5 text-slate-400">🔎</span>
                    </div>
                    <button
                        onClick={() => { setEditingCustomer(null); setShowModal(true); }}
                        className="btn-primary whitespace-nowrap"
                    >
                        + {t.customers.addCustomer}
                    </button>
                </div>
            </div>

            {/* Customers Table */}
            <div className="card overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.name}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.phone}</th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.actions}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {filteredCustomers.length > 0 ? (
                            filteredCustomers.map((customer, idx) => (
                                <tr key={customer.id} className="hover:bg-slate-50 transition-colors animate-reveal" style={{ animationDelay: `${idx * 0.05}s` }}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                                {customer.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="text-sm font-semibold text-slate-900">
                                                {customer.name}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-slate-500 font-medium">{customer.phone}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right whitespace-nowrap space-x-3 text-sm font-medium">
                                        <button onClick={() => handleViewHistory(customer)} className="text-emerald-600 hover:text-emerald-900 transition-colors">{t.customers.profile}</button>
                                        <button onClick={() => handleEdit(customer)} className="text-indigo-600 hover:text-indigo-900 transition-colors">{t.common.edit}</button>
                                        <button onClick={() => handleDelete(customer.id)} className="text-red-600 hover:text-red-900 transition-colors">{t.common.delete}</button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="3" className="px-6 py-12 text-center text-slate-500 font-medium text-sm">
                                    {t.dashboard.table.noDebts}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Edit/Add Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-reveal">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-6 py-5 border-b border-slate-200">
                            <h2 className="text-xl font-bold text-slate-900">
                                {editingCustomer ? t.customers.editCustomer : t.customers.newCustomer}
                            </h2>
                        </div>
                        <div className="overflow-y-auto p-6">
                            <CustomerForm
                                initialData={editingCustomer}
                                onSubmit={handleSave}
                                onCancel={() => setShowModal(false)}
                                darkTheme={false}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* History Modal */}
            {viewingHistory && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-reveal">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
                        
                        <div className="px-8 py-6 border-b border-slate-200 flex justify-between items-start bg-slate-50">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">{viewingHistory.name}</h2>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-semibold text-indigo-700 bg-indigo-100 px-3 py-1 rounded-full">{t.common.profile}</span>
                                    <span className="text-sm font-medium text-slate-600">{viewingHistory.phone}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setViewingHistory(null)}
                                className="w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 transition-all text-xl"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                            {/* Prescription Display */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 animate-reveal stagger-1">
                                <PrescriptionCard label="OD (Right Eye)" data={viewingHistory.medical_info?.od} color="indigo" ipd={viewingHistory.medical_info?.ipd} />
                                <PrescriptionCard label="OS (Left Eye)" data={viewingHistory.medical_info?.os} color="emerald" />
                            </div>

                            <div>
                                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6">{t.customers.orderHistory}</h3>

                                {viewingHistory.invoices && viewingHistory.invoices.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-6">
                                        {viewingHistory.invoices.map((invoice, invIdx) => (
                                            <div key={invoice.id} className="card overflow-hidden animate-reveal" style={{ animationDelay: `${invIdx * 0.1}s` }}>
                                                <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-b border-slate-200">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-sm font-bold text-indigo-600">ORD-#{invoice.id}</span>
                                                        <span className="text-xs font-medium text-slate-500">
                                                            {new Date(invoice.created_at).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    <div className="text-base font-bold text-slate-900">${invoice.total}</div>
                                                </div>
                                                <div className="p-6">
                                                    <table className="min-w-full text-left">
                                                        <thead className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                                            <tr>
                                                                <th className="pb-3">{t.common.name}</th>
                                                                <th className="pb-3 text-center">{t.common.qty}</th>
                                                                <th className="pb-3 text-right">{t.common.price}</th>
                                                                <th className="pb-3 text-right">TOTAL</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-slate-100">
                                                            {invoice.items.map(item => (
                                                                <tr key={item.id}>
                                                                    <td className="py-3">
                                                                        <div className="text-sm font-semibold text-slate-800">
                                                                            {item.product?.brand || 'Unknown'} {item.product?.model_code}
                                                                        </div>
                                                                        <div className="text-xs font-medium text-slate-500 mt-0.5">{item.product?.type}</div>
                                                                    </td>
                                                                    <td className="py-3 text-center text-sm text-slate-600">{item.quantity}</td>
                                                                    <td className="py-3 text-right text-sm text-slate-600">${item.price}</td>
                                                                    <td className="py-3 text-right text-sm font-semibold text-slate-900">${item.subtotal}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-16 bg-slate-50 border border-dashed border-slate-300 rounded-xl">
                                        <p className="text-sm font-medium text-slate-500">{t.customers.noOrders}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function PrescriptionCard({ label, data, color, ipd }) {
    const accents = {
        indigo: 'bg-indigo-50 border-indigo-100',
        emerald: 'bg-emerald-50 border-emerald-100'
    };
    return (
        <div className={`p-6 rounded-xl border ${accents[color]} relative overflow-hidden transition-all`}>
            <div className="flex justify-between items-center mb-6 relative z-10">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">{label}</h4>
                {ipd && <span className="text-xs font-semibold px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700">IPD: {ipd}</span>}
            </div>

            <div className="grid grid-cols-2 gap-6 relative z-10">
                <PrescrValue label="SPH" val={data?.sph} color={color} />
                <PrescrValue label="CYL" val={data?.cyl} color={color} />
                <PrescrValue label="AXIS" val={data?.axis} color={color} />
                <PrescrValue label="ADD" val={data?.add} color={color} />
            </div>
        </div>
    );
}

function PrescrValue({ label, val, color }) {
    const colors = {
        indigo: 'text-indigo-700',
        emerald: 'text-emerald-700'
    };
    return (
        <div className="space-y-1 bg-white p-3 rounded-lg border border-slate-100 shadow-sm text-center">
            <p className="text-xs font-medium text-slate-500 uppercase">{label}</p>
            <p className={`text-lg font-bold tracking-tight ${colors[color]}`}>{val || '0.00'}</p>
        </div>
    );
}
