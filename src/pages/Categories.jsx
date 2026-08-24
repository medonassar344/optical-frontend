import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import { on, off } from '../utils/eventBus';

export default function Categories() {
    const { t } = useLanguage();
    const [categories, setCategories] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        type: 'frames',
        alert_quantity: 5
    });

    useEffect(() => {
        fetchCategories();
        const handler = () => fetchCategories();
        on('categoryCreated', handler);
        return () => off('categoryCreated', handler);
    }, []);

    const fetchCategories = async () => {
        try {
            const { data } = await api.get('/categories');
            setCategories(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            type: category.type,
            alert_quantity: category.alert_quantity || 5
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm(t.categories.deleteConfirm)) return;
        try {
            await api.delete(`/categories/${id}`);
            fetchCategories();
        } catch (error) {
            if (error.response?.status === 422) {
                alert(t.categories.hasProducts);
            } else {
                alert(t.common.failed);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCategory) {
                await api.put(`/categories/${editingCategory.id}`, formData);
            } else {
                await api.post('/categories', formData);
            }
            setShowModal(false);
            setEditingCategory(null);
            setFormData({ name: '', type: 'frames', alert_quantity: 5 });
            fetchCategories();
        } catch (error) {
            console.error(error);
            alert(t.categories.failedSave);
        }
    };

    return (
        <div className="space-y-6 animate-reveal max-w-6xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.categories.title}</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">{categories.length} {t.categories.title.toLowerCase()} {t.dashboard.live}</p>
                </div>
                <button
                    onClick={() => { setEditingCategory(null); setFormData({ name: '', type: 'frames', alert_quantity: 5 }); setShowModal(true); }}
                    className="btn-primary"
                >
                    + {t.categories.addCategory}
                </button>
            </div>

            <div className="card overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.categories.name}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.categories.type}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category Champion</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.products.lowStockAlert}</th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.common.actions}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {categories.map((category, idx) => (
                            <tr key={category.id} className="hover:bg-slate-50 transition-colors animate-reveal" style={{ animationDelay: `${idx * 0.05}s` }}>
                                <td className="px-6 py-4">
                                    <div className="text-sm font-semibold text-slate-900">{category.name}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                        {t.products.types[category.type]}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    {category.top_seller ? (
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg">
                                                🏆
                                            </div>
                                            <div className="min-w-0">
                                                <ProductBadge product={category.top_seller} />
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-xs font-medium text-indigo-600">
                                                        {category.top_seller.total_sold || 0} units
                                                    </span>
                                                    <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                                                    <span className="text-xs text-slate-500">Top Performer</span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-sm text-slate-400 italic">No sales yet</span>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${category.alert_quantity > 0 ? 'bg-orange-400' : 'bg-slate-300'}`}></div>
                                        <span className="text-sm font-medium text-slate-700">{category.alert_quantity || 0}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right space-x-3 text-sm font-medium">
                                    <button onClick={() => handleEdit(category)} className="text-indigo-600 hover:text-indigo-900 transition-colors">{t.common.edit}</button>
                                    <button onClick={() => handleDelete(category.id)} className="text-red-600 hover:text-red-900 transition-colors">{t.common.delete}</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-reveal">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
                        
                        <div className="px-6 py-5 border-b border-slate-200">
                            <h2 className="text-xl font-bold text-slate-900">
                                {editingCategory ? t.categories.editCategory : t.categories.newCategory}
                            </h2>
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                            <div className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{t.categories.type}</label>
                                    <select
                                        className="input-field cursor-pointer"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="frames">{t.products.types.frames}</option>
                                        <option value="sunglasses">{t.products.types.sunglasses}</option>
                                        <option value="lenses">{t.products.types.lenses}</option>
                                        <option value="others">{t.products.types.others}</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{t.categories.name}</label>
                                    <input
                                        className="input-field"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        placeholder="e.g. Plastic, Metal..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{t.products.lowStockAlert}</label>
                                    <input
                                        type="number"
                                        className="input-field"
                                        value={formData.alert_quantity}
                                        onChange={e => setFormData({ ...formData, alert_quantity: e.target.value })}
                                        required
                                    />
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
                                    className="btn-primary"
                                >
                                    {t.common.save}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
