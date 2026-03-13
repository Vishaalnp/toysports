import React, { useMemo } from 'react';
import { Package, TrendingUp } from 'lucide-react';

const CategoryBreakdown = ({ products = [] }) => {
    const categoryData = useMemo(() => {
        if (!products || products.length === 0) return [];

        const categories = {};
        products.forEach(product => {
            let cat = product.category || 'Other';
            // Normalize "Gift" to "Gifts" to avoid duplicates
            if (cat === 'Gift') cat = 'Gifts';
            
            if (!categories[cat]) {
                categories[cat] = {
                    name: cat,
                    count: 0,
                    stock: 0,
                    value: 0,
                    trending: 0
                };
            }
            categories[cat].count++;
            categories[cat].stock += product.stock || 0;
            categories[cat].value += (product.price || 0) * (product.stock || 0);
            if (product.isTrending) categories[cat].trending++;
        });

        return Object.values(categories).sort((a, b) => b.count - a.count);
    }, [products]);

    const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-purple-500'];
    const totalProducts = products.length;

    return (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-lg font-bold text-slate-900 mb-1">Category Breakdown</h2>
                    <p className="text-sm text-slate-500">{totalProducts} total products</p>
                </div>
                <Package size={24} className="text-slate-400" />
            </div>

            <div className="space-y-5">
                {categoryData.map((category, index) => {
                    const percentage = (category.count / totalProducts) * 100;
                    const color = colors[index % colors.length];

                    return (
                        <div key={category.name}>
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className={`w-3 h-3 rounded-full ${color}`}></div>
                                    <span className="text-sm font-bold text-slate-900">{category.name}</span>
                                    {category.trending > 0 && (
                                        <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full">
                                            <TrendingUp size={10} className="text-amber-600" />
                                            <span className="text-[10px] font-bold text-amber-600">{category.trending}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-slate-900">{category.count}</p>
                                    <p className="text-xs text-slate-500">{percentage.toFixed(1)}%</p>
                                </div>
                            </div>
                            <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className={`absolute top-0 left-0 h-full ${color} transition-all duration-500`}
                                    style={{ width: `${percentage}%` }}
                                ></div>
                            </div>
                            <div className="flex items-center justify-between mt-2 text-xs">
                                <span className="text-slate-500">Stock: {category.stock}</span>
                                <span className="font-bold text-slate-700">₹{category.value.toFixed(0)}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {categoryData.length === 0 && (
                <div className="text-center py-12">
                    <Package size={48} className="mx-auto text-slate-300 mb-3" />
                    <p className="text-sm text-slate-500">No products yet</p>
                </div>
            )}
        </div>
    );
};

export default CategoryBreakdown;
