import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import ProductBadge from '../components/ProductBadge';

export default function Products() {
    const { t } = useLanguage();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filteredCategories, setFilteredCategories] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [showQuickCatModal, setShowQuickCatModal] = useState(false);
    const [quickCatName, setQuickCatName] = useState('');
    const [quickCatSaving, setQuickCatSaving] = useState(false);
    const [formData, setFormData] = useState({
        type: 'frames',
        category_id: '',
        brand: '',
        model_code: '',
        price: '',
        stock_quantity: '',
        alert_quantity: 5,
        barcode: '',
        material: '',
        customer_notes: '',
        image: null,
        wholesale_price: ''
    });

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    useEffect(() => {
        setFilteredCategories(categories.filter(c => c.type === formData.type));
    }, [formData.type, categories]);

    const fetchProducts = async () => {
        const { data } = await api.get('/products');
        setProducts(data.data);
    };

    const fetchCategories = async () => {
        const { data } = await api.get('/categories');
        setCategories(data);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            type: product.type || 'frames',
            category_id: product.category_id || '',
            brand: product.brand || '',
            model_code: product.model_code || '',
            price: product.price || '',
            stock_quantity: product.stock_quantity || '',
            alert_quantity: product.alert_quantity || 5,
            barcode: product.barcode || '',
            material: product.material || '',
            customer_notes: product.customer_notes || '',
            image: null,
            wholesale_price: product.wholesale_price || ''
        });
        setShowModal(true);
    };

    const handleAddQuickCategory = async () => {
        if (!quickCatName.trim()) return;
        setQuickCatSaving(true);
        try {
            const { data } = await api.post('/categories', {
                name: quickCatName.trim(),
                type: formData.type,
                alert_quantity: 5
            });
            await fetchCategories();
            setFormData(prev => ({ ...prev, category_id: String(data.id) }));
            setQuickCatName('');
            setShowQuickCatModal(false);
        } catch (e) {
            alert(t.categories.failedSave);
        } finally {
            setQuickCatSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm(t.common.areYouSure)) return;
        await api.delete(`/products/${id}`);
        fetchProducts();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (formData[key] !== null && formData[key] !== '') {
                data.append(key, formData[key]);
            }
        });

        if (editingProduct) {
            data.append('_method', 'PUT');
        }

        try {
            const config = { headers: { 'Content-Type': 'multipart/form-data' } };

            if (editingProduct) {
                await api.post(`/products/${editingProduct.id}`, data, config);
            } else {
                await api.post('/products', data, config);
            }

            setShowModal(false);
            setEditingProduct(null);
            fetchProducts();
            setFormData({
                type: 'frames',
                category_id: '',
                brand: '',
                model_code: '',
                price: '',
                stock_quantity: '',
                alert_quantity: 5,
                barcode: '',
                material: '',
                customer_notes: '',
                image: null,
                wholesale_price: ''
            });
        } catch (e) {
            console.error(e);
            alert(t.products.failedSave);
        }
    };

    return (
        <div className="space-y-6 pb-10 max-w-7xl mx-auto animate-reveal">
            {/* Header Area */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.products.inventory}</h1>
                    <p className="text-sm font-medium text-slate-500 mt-1">
                        {products.length} {t.products.inventory.toLowerCase()} {t.dashboard.live}
                    </p>
                </div>
                <button
                    onClick={() => { setEditingProduct(null); setShowModal(true); }}
                    className="btn-primary"
                >
                    + {t.products.addProduct}
                </button>
            </div>

            {/* Inventory Table */}
            <div className="card overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.image}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.products.brandModel}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.details}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.products.sellPrice}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.stock}</th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.actions}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {products.map((product, idx) => (
                            <tr key={product.id} className="hover:bg-slate-50 transition-colors animate-reveal" style={{ animationDelay: `${idx * 0.05}s` }}>
                                <td className="px-6 py-4">
                                    {product.image_path ? (
                                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shadow-sm border border-slate-200">
                                            <img src={`http://localhost:8000${product.image_path}`} alt="" className="w-full h-full object-cover" />
                                        </div>
                                    ) : (
                                        <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center text-xs font-semibold text-slate-400">
                                            {t.products.noImg}
                                        </div>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    <ProductBadge product={product} />
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-xs text-slate-500">{t.products.types[product.type] || product.type}</span>
                                        {product.material && (
                                            <span className="text-xs text-slate-500">Mat: {product.material}</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-base font-bold text-slate-900">
                                        ${parseFloat(product.price).toFixed(2)}
                                    </div>
                                    <div className="text-xs text-slate-500 font-medium">
                                        Cost: ${parseFloat(product.wholesale_price || 0).toFixed(2)}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    {(() => {
                                        const isLow = (product.category_id && product.stock_quantity <= product.category?.alert_quantity) ||
                                            (!product.category_id && product.stock_quantity <= product.alert_quantity);
                                        return (
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${isLow ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                                                    <span className={`text-sm font-bold ${isLow ? 'text-red-600' : 'text-emerald-600'}`}>
                                                        {product.stock_quantity}
                                                    </span>
                                                </div>
                                                {isLow && <span className="text-xs font-medium text-red-500">{t.products.lowStockAlert}</span>}
                                            </div>
                                        );
                                    })()}
                                </td>
                                <td className="px-6 py-4 text-right whitespace-nowrap space-x-3 text-sm font-medium">
                                    <button onClick={() => handleEdit(product)} className="text-indigo-600 hover:text-indigo-900 transition-colors">{t.common.edit}</button>
                                    <button onClick={() => handleDelete(product.id)} className="text-red-600 hover:text-red-900 transition-colors">{t.common.delete}</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Redesigned Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-reveal">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="px-6 py-5 border-b border-slate-200">
                            <h2 className="text-xl font-bold text-slate-900">
                                {editingProduct ? t.products.editProduct : t.products.addNewProduct}
                            </h2>
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                            <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">
                                {/* Type & Category */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-xl border border-slate-200">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{t.products.type}</label>
                                        <select
                                            className="input-field cursor-pointer"
                                            value={formData.type}
                                            onChange={e => setFormData({ ...formData, type: e.target.value, category_id: '' })}
                                        >
                                            <option value="frames">{t.products.types.frames}</option>
                                            <option value="sunglasses">{t.products.types.sunglasses}</option>
                                            <option value="lenses">{t.products.types.lenses}</option>
                                            <option value="others">{t.products.types.others}</option>
                                        </select>
                                    </div>
                                    <div>
                                        <div className="flex justify-between items-center mb-1">
                                            <label className="block text-sm font-medium text-slate-700">{t.products.category}</label>
                                            <button
                                                type="button"
                                                onClick={() => { setQuickCatName(''); setShowQuickCatModal(true); }}
                                                className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                                            >
                                                <span className="text-base leading-none">+</span> {t.categories.addCategory}
                                            </button>
                                        </div>
                                        <select
                                            className="input-field cursor-pointer"
                                            value={formData.category_id}
                                            onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                                            required
                                        >
                                            <option value="">{t.common.search}</option>
                                            {filteredCategories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Main Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{t.products.modelCode}</label>
                                        <input
                                            className="input-field"
                                            value={formData.model_code}
                                            onChange={e => setFormData({ ...formData, model_code: e.target.value })}
                                            placeholder="A102-BLUE-..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{t.products.brand} (Optional)</label>
                                        <input
                                            className="input-field"
                                            value={formData.brand}
                                            onChange={e => setFormData({ ...formData, brand: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {/* Extras */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{t.products.barcode}</label>
                                        <input
                                            className="input-field"
                                            value={formData.barcode}
                                            onChange={e => setFormData({ ...formData, barcode: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{t.products.material}</label>
                                        <select
                                            className="input-field cursor-pointer"
                                            value={formData.material}
                                            onChange={e => setFormData({ ...formData, material: e.target.value })}
                                        >
                                            <option value="">{t.products.materials.select}</option>
                                            <option value="plastic">{t.products.materials.plastic}</option>
                                            <option value="metal">{t.products.materials.metal}</option>
                                            <option value="titanium">{t.products.materials.titanium}</option>
                                            <option value="mixed">{t.products.materials.mixed}</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Pricing */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                                    <div>
                                        <label className="block text-sm font-medium text-indigo-900 mb-1">{t.products.sellPrice}</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="w-full px-4 py-3 bg-white border border-indigo-200 rounded-lg text-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            value={formData.price}
                                            onChange={e => setFormData({ ...formData, price: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{t.products.wholesalePrice}</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-xl font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            value={formData.wholesale_price}
                                            onChange={e => setFormData({ ...formData, wholesale_price: e.target.value })}
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                {/* Stock & Notes */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="md:col-span-1">
                                        <label className="block text-sm font-medium text-emerald-700 mb-1">
                                            {editingProduct ? t.common.stock : t.products.initialStock}
                                        </label>
                                        <input
                                            type="number"
                                            className="w-full px-4 py-3 bg-white border border-emerald-200 rounded-lg text-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                            value={formData.stock_quantity}
                                            onChange={e => setFormData({ ...formData, stock_quantity: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{t.products.notes}</label>
                                        <textarea
                                            className="input-field h-24 resize-none"
                                            value={formData.customer_notes}
                                            onChange={e => setFormData({ ...formData, customer_notes: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {/* Image Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{t.products.productImg}</label>
                                    <div className="relative group">
                                        <input
                                            type="file"
                                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                            onChange={e => setFormData({ ...formData, image: e.target.files[0] })}
                                            accept="image/*"
                                        />
                                        <div className="w-full bg-slate-50 border-2 border-dashed border-slate-300 p-8 rounded-xl flex flex-col items-center justify-center group-hover:bg-slate-100 group-hover:border-indigo-400 transition-all">
                                            <span className="text-3xl mb-2 text-slate-400 group-hover:text-indigo-500">📸</span>
                                            <p className="text-sm font-medium text-slate-600">
                                                {formData.image ? formData.image.name : "Select product image"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="btn-secondary"
                                >
                                    {t.common.cancel}
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary px-8"
                                >
                                    {t.products.saveProduct}
                                </button>
                            </div>
                        </form>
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
                                <p className="text-xs text-slate-400 mt-0.5 font-medium">
                                    {t.products.types[formData.type] || formData.type}
                                </p>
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
        </div>
    );
}
