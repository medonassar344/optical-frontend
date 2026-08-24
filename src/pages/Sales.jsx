import { useState, useEffect } from 'react';
import api from '../api/axios';
import CustomerForm from '../components/CustomerForm';
import ProductBadge from '../components/ProductBadge';
import { useLanguage } from '../context/LanguageContext';
import { emit } from '../utils/eventBus';
export default function Sales() {
    const { t } = useLanguage();
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [search, setSearch] = useState('');
    const [customerSearch, setCustomerSearch] = useState('');
    const [showResults, setShowResults] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [selectedType, setSelectedType] = useState('all');
    const [amountPaid, setAmountPaid] = useState('');
    // Quick add category state
    const [showQuickCatModal, setShowQuickCatModal] = useState(false);
    const [showPrintModal, setShowPrintModal] = useState(false);
    const [selectedPrints, setSelectedPrints] = useState({ practical: false, prescription: false, comprehensive: false });
    const [quickCatName, setQuickCatName] = useState('');
    const [quickCatSaving, setQuickCatSaving] = useState(false);

    useEffect(() => {
        fetchProducts();
        fetchCustomers();
    }, []);

    const fetchProducts = async () => {
        const { data } = await api.get('/products');
        setProducts(data.data);
    };

    const fetchCustomers = async () => {
        const { data } = await api.get('/customers');
        setCustomers(data.data);
    };

    const selectCustomer = async (customer) => {
        setCustomerSearch(customer.name);
        setShowResults(false);
        const { data } = await api.get(`/customers/${customer.id}`);
        setSelectedCustomer(data);
    };

    const addToCart = (product, quantity = 1) => {
        const existing = cart.find(item => item.product_id === product.id);
        if (existing) {
            setCart(cart.map(item =>
                item.product_id === product.id
                    ? { ...item, quantity: item.quantity + quantity, subtotal: (item.quantity + quantity) * item.price }
                    : item
            ));
        } else {
            setCart([...cart, {
                product_id: product.id,
                brand: product.brand,
                model: product.model_code,
                type: product.type,
                category: product.category?.name || product.category || '',
                price: parseFloat(product.price),
                quantity: quantity,
                subtotal: parseFloat(product.price) * quantity
            }]);
        }
    };

    const addInvoiceToCart = (invoice) => {
        invoice.items.forEach(item => {
            if (item.product) {
                addToCart(item.product, item.quantity);
            }
        });
    };

    const removeFromCart = (productId) => {
        setCart(cart.filter(item => item.product_id !== productId));
    };

    const updateQuantity = (productId, qty) => {
        if (qty < 1) return;
        setCart(cart.map(item =>
            item.product_id === productId
                ? { ...item, quantity: qty, subtotal: qty * item.price }
                : item
        ));
    };

    const updatePrice = (productId, price) => {
        const newPrice = parseFloat(price) || 0;
        setCart(cart.map(item =>
            item.product_id === productId
                ? { ...item, price: newPrice, subtotal: item.quantity * newPrice }
                : item
        ));
    };

    const calculateTotal = () => {
        return cart.reduce((sum, item) => sum + item.subtotal, 0);
    };

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setLoading(true);
        try {
            await api.post('/invoices', {
                customer_id: selectedCustomer?.id || null,
                items: cart.map(item => ({
                    product_id: item.product_id,
                    quantity: item.quantity,
                    price: item.price
                })),
                amount_paid: amountPaid !== '' ? parseFloat(amountPaid) : calculateTotal(),
                payment_method: 'cash'
            });
            // Show print modal FIRST before clearing cart
            setShowPrintModal(true);
        } catch (e) {
            console.error(e);
            alert(t.sales.saleFailed + ': ' + (e.response?.data?.message || t.dashboard.noData));
        } finally {
            setLoading(false);
        }
    };

    const handleAfterPrint = () => {
        setShowPrintModal(false);
        setCart([]);
        setSelectedCustomer(null);
        setCustomerSearch('');
        setAmountPaid('');
        fetchProducts();
    };

    const handleAddQuickCategory = async () => {
        if (!quickCatName.trim()) return;
        setQuickCatSaving(true);
        try {
            const { data } = await api.post('/categories', {
                name: quickCatName.trim(),
                type: selectedType !== 'all' ? selectedType : 'frames', // fallback to frames
                alert_quantity: 5
            });
            // Emit event to notify other components (e.g., Categories page) of new category
            emit('categoryCreated', data);
            setQuickCatName('');
            setShowQuickCatModal(false);
        } catch (e) {
            alert(t.categories.failedSave || 'Failed to save category');
        } finally {
            setQuickCatSaving(false);
        }
    };

    const filteredProducts = products.filter(p => {
        const lowerSearch = search.toLowerCase();
        const matchesSearch = p.brand?.toLowerCase().includes(lowerSearch) ||
            p.model_code?.toLowerCase().includes(lowerSearch) ||
            p.type?.toLowerCase().includes(lowerSearch) ||
            (p.category?.name || '').toLowerCase().includes(lowerSearch) ||
            p.barcode?.includes(search);

        const matchesType = selectedType === 'all' || p.type === selectedType;

        return matchesSearch && matchesType;
    });

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.phone?.includes(customerSearch)
    );

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-6 animate-reveal">
            {/* Left: Product Selection */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
                {/* Search & Filter Arrangement */}
                <div className="card p-4 flex flex-col lg:flex-row items-center gap-4 flex-shrink-0">
                    <div className="relative flex-1 w-full">
                        <input
                            type="text"
                            placeholder={t.sales.searchProducts}
                            className="input-field pl-10"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                        <span className="absolute left-4 top-2.5 text-slate-400">🔎</span>
                    </div>

                    <div className="flex gap-2 w-full lg:w-auto overflow-x-auto no-scrollbar">
                        {['all', 'frames', 'lenses', 'sunglasses', 'others'].map(type => (
                            <button
                                key={type}
                                onClick={() => setSelectedType(type)}
                                className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap ${selectedType === type ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100'}`}
                            >
                                {t.nav[type] || t.products.types?.[type] || type}
                            </button>
                        ))}
                        {/* Quick Add Category Button */}
                        <button
                            type="button"
                            onClick={() => setShowQuickCatModal(true)}
                            className="flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 transition"
                        >
                            <span className="text-base leading-none">+</span> {t.categories.addCategory}
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 pb-6 content-start">
                    {filteredProducts.map((product, idx) => (
                        <div key={product.id}
                            className="card p-5 flex flex-col justify-between cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all group active:scale-[0.98] animate-reveal bg-white"
                            onClick={() => addToCart(product)}
                            style={{ animationDelay: `${idx * 0.03}s` }}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="min-w-0">
                                    <ProductBadge product={product} />
                                </div>
                                {product.image_path ? (
                                    <img
                                        src={`http://localhost:8000${product.image_path}`}
                                        className="w-14 h-14 rounded-xl object-cover border border-slate-100 shadow-sm group-hover:scale-105 transition-transform duration-300 flex-shrink-0"
                                    />
                                ) : (
                                    <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-xl text-slate-300 group-hover:text-slate-400 transition-colors">
                                        👓
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-end mt-2 pt-4 border-t border-slate-100">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{t.products.price}</span>
                                    <span className="text-xl font-bold text-slate-900">${parseFloat(product.price).toFixed(2)}</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <div className={`flex items-center gap-1.5 mb-1`}>
                                        <div className={`w-2 h-2 rounded-full ${product.stock_quantity > 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                        <span className={`text-xs font-bold ${product.stock_quantity > 0 ? 'text-slate-700' : 'text-red-600'}`}>
                                            {product.stock_quantity}
                                        </span>
                                    </div>
                                    <span className="text-[9px] font-medium text-slate-400 uppercase tracking-wider">{t.common.stock}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredProducts.length === 0 && (
                        <div className="col-span-full py-16 text-center card border-dashed border-slate-300 bg-slate-50">
                            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">{t.dashboard.noData}</p>
                            <p className="text-slate-400 font-medium text-sm">{t.invoices.noMatches}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Checkout Sidebar */}
            <aside className="w-full lg:w-[400px] flex flex-col gap-6 flex-shrink-0">
                {/* Customer Section */}
                <div className="card p-6 flex flex-col gap-5 flex-shrink-0">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t.common.customer}</h2>
                        <button
                            onClick={() => setShowCustomerModal(true)}
                            className="w-8 h-8 flex items-center justify-center bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-lg font-bold"
                        >
                            +
                        </button>
                    </div>

                    <div className="relative z-20">
                        <input
                            className="input-field pl-10"
                            placeholder={t.sales.searchCustomer}
                            value={customerSearch}
                            onChange={(e) => {
                                setCustomerSearch(e.target.value);
                                setShowResults(true);
                                if (e.target.value === '') setSelectedCustomer(null);
                            }}
                            onFocus={() => setShowResults(true)}
                        />
                        <span className="absolute left-3 top-2.5 text-slate-400">👤</span>

                        {showResults && customerSearch && (
                            <div className="absolute top-12 left-0 w-full bg-white border border-slate-200 shadow-xl rounded-xl z-50 max-h-60 overflow-y-auto custom-scrollbar animate-reveal">
                                {filteredCustomers.map(c => (
                                    <div
                                        key={c.id}
                                        className="p-4 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0 transition-colors"
                                        onClick={() => selectCustomer(c)}
                                    >
                                        <div className="font-semibold text-slate-900">{c.name}</div>
                                        <div className="text-xs text-slate-500 font-medium mt-1">{c.phone}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {selectedCustomer && (
                        <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl animate-reveal">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-base font-bold text-slate-900">{selectedCustomer.name}</p>
                                    <p className="text-xs text-slate-500 font-medium mt-0.5">{selectedCustomer.phone}</p>
                                </div>
                                <div className="px-2 py-1 bg-indigo-100 rounded text-indigo-700">
                                    <span className="text-xs font-bold uppercase">IPD: {selectedCustomer.medical_info?.ipd || 'N/A'}</span>
                                </div>
                            </div>

                            {selectedCustomer.medical_info && (
                                <div className="grid grid-cols-2 gap-2 mb-4">
                                    <EyeStat label="OD (Right)" data={selectedCustomer.medical_info.od} color="indigo" />
                                    <EyeStat label="OS (Left)" data={selectedCustomer.medical_info.os} color="purple" />
                                </div>
                            )}

                            {selectedCustomer.invoices?.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.customers.orderHistory}</p>
                                    <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar no-scrollbar">
                                        {selectedCustomer.invoices.slice(0, 3).map(inv => (
                                            <button
                                                key={inv.id}
                                                onClick={() => addInvoiceToCart(inv)}
                                                className="flex-shrink-0 bg-white border border-slate-200 hover:border-indigo-300 p-2 rounded-lg transition-colors group/inv text-left min-w-[80px]"
                                            >
                                                <p className="text-xs font-bold text-slate-700 uppercase">#{inv.id}</p>
                                                <p className="text-xs font-semibold text-indigo-600 mt-1">${inv.total}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Cart Control */}
                <div className="card flex-1 flex flex-col relative overflow-hidden min-h-0">
                    <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h2 className="text-xs font-bold text-slate-600 uppercase tracking-widest">{t.sales.currentSale}</h2>
                        <span className="px-2.5 py-1 bg-indigo-100 rounded-md text-xs font-bold text-indigo-700 uppercase">
                            {cart.length} {t.common.items}
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar bg-white">
                        {cart.map(item => (
                            <div key={item.product_id} className="flex justify-between items-center group animate-reveal border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                                <div className="min-w-0 flex-1">
                                    <ProductBadge product={item} />
                                    <div className="flex items-center gap-2 mt-2">
                                        <div className="relative">
                                            <span className="absolute left-2 top-0.5 text-slate-400 text-xs">$</span>
                                            <input
                                                type="number"
                                                className="w-20 pl-5 pr-2 py-0.5 bg-slate-50 border border-slate-200 rounded text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                                                value={item.price}
                                                onChange={(e) => updatePrice(item.product_id, e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 pl-3">
                                    <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                                        <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-white rounded shadow-sm transition-all">-</button>
                                        <span className="w-8 h-6 flex items-center justify-center text-xs font-bold text-slate-900">{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-white rounded shadow-sm transition-all">+</button>
                                    </div>
                                    <button onClick={() => removeFromCart(item.product_id)} className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors">
                                        &times;
                                    </button>
                                </div>
                            </div>
                        ))}
                        {cart.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-center py-10 opacity-60">
                                <span className="text-4xl mb-3">🛒</span>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t.sales.cartEmpty}</p>
                            </div>
                        )}
                    </div>

                    <div className="p-6 border-t border-slate-100 bg-slate-50 space-y-5">
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t.common.total}</span>
                                <span className="text-2xl font-bold text-slate-900">${calculateTotal().toFixed(2)}</span>
                            </div>

                            <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t.sales.amountPaid}</span>
                                <div className="relative">
                                    <input
                                        type="number"
                                        className="w-28 bg-white border border-slate-300 rounded-lg p-2 pl-6 text-right text-base font-bold text-slate-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-300"
                                        placeholder={calculateTotal().toFixed(2)}
                                        value={amountPaid}
                                        onChange={(e) => setAmountPaid(e.target.value)}
                                    />
                                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold">$</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={loading || cart.length === 0}
                            className="w-full btn-primary py-3 text-sm uppercase tracking-wider"
                        >
                            {loading ? t.sales.processing : t.sales.completeSale}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Redesigned Customer Modal (Light Theme inside) */}
            {showCustomerModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-reveal">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50">
                            <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">{t.customers.newCustomer}</h2>
                        </div>
                        <div className="overflow-y-auto p-6 custom-scrollbar">
                            <CustomerForm
                                onSubmit={handleNewCustomer}
                                onCancel={() => setShowCustomerModal(false)}
                                darkTheme={false}
                            />
                        </div>
                    </div>
                </div>
            )}
            {/* Quick Add Category Modal */}
            {showQuickCatModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-reveal">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
                        <div className="px-6 py-5 border-b border-slate-200 flex justify-between items-center">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">{t.categories.addCategory}</h3>
                                <p className="text-xs text-slate-400 mt-0.5 font-medium">{selectedType !== 'all' ? selectedType : 'frames'}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowQuickCatModal(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all text-lg"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">{t.categories.name}</label>
                                <input
                                    className="input-field"
                                    placeholder="e.g. Metal, Plastic..."
                                    value={quickCatName}
                                    onChange={e => setQuickCatName(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddQuickCategory(); } }}
                                    autoFocus
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowQuickCatModal(false)}
                                    className="btn-secondary flex-1"
                                >
                                    {t.common.cancel}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleAddQuickCategory}
                                    disabled={quickCatSaving || !quickCatName.trim()}
                                    className="btn-primary flex-1"
                                >
                                    {quickCatSaving ? '...' : t.common.save}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
{/* Print Choice Modal - Checkbox Style */}
{showPrintModal && (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[9999] animate-reveal">
        <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-2 text-center">🖨️ خيارات الطباعة</h3>
            <p className="text-sm text-slate-500 text-center mb-5">اختر النسخ التي تريد طباعتها</p>
            <div className="flex flex-col gap-3 mb-6">
                <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-all">
                    <input
                        type="checkbox"
                        checked={selectedPrints.practical}
                        onChange={e => setSelectedPrints(p => ({ ...p, practical: e.target.checked }))}
                        className="w-4 h-4 accent-indigo-600"
                    />
                    <span className="text-sm font-semibold text-slate-800">💼 فاتورة مالية (عملية)</span>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-all">
                    <input
                        type="checkbox"
                        checked={selectedPrints.prescription}
                        onChange={e => setSelectedPrints(p => ({ ...p, prescription: e.target.checked }))}
                        className="w-4 h-4 accent-indigo-600"
                    />
                    <span className="text-sm font-semibold text-slate-800">👁️ كارت قياسات النظر</span>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-all">
                    <input
                        type="checkbox"
                        checked={selectedPrints.comprehensive}
                        onChange={e => setSelectedPrints(p => ({ ...p, comprehensive: e.target.checked }))}
                        className="w-4 h-4 accent-indigo-600"
                    />
                    <span className="text-sm font-semibold text-slate-800">📜 طباعة شاملة</span>
                </label>
            </div>
            <div className="flex gap-3">
                <button
                    className="btn-primary flex-1"
                    disabled={!Object.values(selectedPrints).some(v => v)}
                    onClick={() => {
                        const types = Object.entries(selectedPrints).filter(([, v]) => v).map(([k]) => k);
                        types.forEach((type, idx) => {
                            setTimeout(() => window.print(), idx * 300);
                        });
                        setSelectedPrints({ practical: false, prescription: false, comprehensive: false });
                        handleAfterPrint();
                    }}
                >
                    طباعة المختار
                </button>
                <button
                    className="btn-secondary flex-1"
                    onClick={handleAfterPrint}
                >
                    بدون طباعة
                </button>
            </div>
        </div>
    </div>
)}
        </div>
    );
}

function EyeStat({ label, data, color }) {
    const colors = {
        indigo: 'bg-indigo-50 border-indigo-100',
        purple: 'bg-purple-50 border-purple-100'
    };
    return (
        <div className={`p-3 rounded-lg border ${colors[color]}`}>
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-2">{label}</p>
            <div className="grid grid-cols-2 gap-y-1 gap-x-2">
                <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">SPH</span>
                    <span className="text-xs font-semibold text-slate-900">{data?.sph || '0.00'}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">CYL</span>
                    <span className="text-xs font-semibold text-slate-900">{data?.cyl || '0.00'}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">AXIS</span>
                    <span className="text-xs font-semibold text-slate-900">{data?.axis || '0'}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">ADD</span>
                    <span className="text-xs font-semibold text-slate-900">{data?.add || '0.00'}</span>
                </div>
            </div>
        </div>
    );
}
