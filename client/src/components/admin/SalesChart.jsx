import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const SalesChart = ({ orders = [], timeRange = '7d' }) => {
    const chartData = useMemo(() => {
        if (!orders || orders.length === 0) {
            return Array.from({ length: 7 }, (_, i) => ({
                day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i],
                amount: 0
            }));
        }

        const days = timeRange === '7d' ? 7 : 30;
        const data = Array.from({ length: days }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (days - 1 - i));
            const dayOrders = orders.filter(order => {
                const orderDate = new Date(order.createdAt || order.date);
                return orderDate.toDateString() === date.toDateString();
            });
            const amount = dayOrders.reduce((sum, order) => sum + (order.totalPrice || order.amount || 0), 0);
            
            return {
                day: days === 7 
                    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()]
                    : `${date.getDate()}`,
                amount
            };
        });

        return data;
    }, [orders, timeRange]);

    const maxAmount = Math.max(...chartData.map(d => d.amount), 1);
    const totalRevenue = chartData.reduce((sum, d) => sum + d.amount, 0);
    const avgRevenue = totalRevenue / chartData.length;

    return (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h2 className="text-lg font-bold text-slate-900 mb-1">Revenue Trend</h2>
                    <p className="text-sm text-slate-500">Last {timeRange === '7d' ? '7 days' : '30 days'}</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-slate-900">₹{totalRevenue.toFixed(2)}</p>
                    <div className="flex items-center justify-end gap-1 mt-1">
                        <TrendingUp size={14} className="text-emerald-500" />
                        <span className="text-xs font-bold text-emerald-600">+12.5%</span>
                    </div>
                </div>
            </div>

            {/* Bar Chart */}
            <div className="flex items-end justify-between gap-3 h-48">
                {chartData.map((data, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full flex flex-col justify-end h-40">
                            <div
                                className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all duration-500 hover:from-blue-600 hover:to-blue-500 relative group"
                                style={{ height: `${(data.amount / maxAmount) * 100}%` }}
                            >
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                    ₹{data.amount.toFixed(0)}
                                </div>
                            </div>
                        </div>
                        <span className="text-xs font-semibold text-slate-500">{data.day}</span>
                    </div>
                ))}
            </div>

            {/* Average Line */}
            <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Daily Average</span>
                <span className="text-sm font-bold text-slate-900">₹{avgRevenue.toFixed(2)}</span>
            </div>
        </div>
    );
};

export default SalesChart;
