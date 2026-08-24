import { useLanguage } from '../context/LanguageContext';

export default function ProductBadge({ product, className = '' }) {
    const { t } = useLanguage();

    const brand = product?.brand || product?.product?.brand || 'Unknown';
    const model = product?.model_code || product?.model || product?.product?.model_code || '';
    const type = product?.type || product?.product?.type || '';
    const category = product?.category?.name || product?.category || product?.product?.category?.name || '';

    return (
        <div className={className}>
            <div className="text-sm font-semibold text-slate-900 truncate uppercase">
                {brand} {model}
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
                {type && (
                    <span className="text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">
                        {t.products.types?.[type] || type}
                    </span>
                )}
                {category && (
                    <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">
                        {category}
                    </span>
                )}
            </div>
        </div>
    );
}
