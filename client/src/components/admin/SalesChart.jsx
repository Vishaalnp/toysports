import React, { useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';

const SalesChart = ({ orders = [] }) => {
    const [timeRange, setTimeRange] = useState('week');
    const chartData = useMemo(() => {
        if (!orders || orders.length === 0) {
            const defaultLength = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 12;
            return Array.from({ length: defaultLength }, (_, i) => ({
                label: timeRange === 'week' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i] : 
                       timeRange === 'month' ? `${i + 1}` : 
                       ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
                amount: 0
            }));
        }

        if (timeRange === 'week') {
            // Last 7 days
            const data = Array.from({ length: 7 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (6 - i));
                const dayOrders = orders.filter(order => {
                    const orderDate = new Date(order.createdAt || order.date);
                    return orderDate.toDateString() === date.toDateString();
                });
                const amount = dayOrders.reduce((sum, order) => sum + (order.totalPrice || order.amount || 0), 0);
                
                return {
                    label: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()],
                    amount
                };
            });
            return data;
        } else if (timeRange === 'month') {
            // Last 30 days
            const data = Array.from({ length: 30 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (29 - i));
                const dayOrders = orders.filter(order => {
                    const orderDate = new Date(order.createdAt || order.date);
                    return orderDate.toDateString() === date.toDateString();
                });
                const amount = dayOrders.reduce((sum, order) => sum + (order.totalPrice || order.amount || 0), 0);
                
                return {
                    label: `${date.getDate()}`,
                    amount
                };
            });
            return data;
        } else {
            // Year - 12 months
            const data = Array.from({ length: 12 }, (_, i) => {
                const monthOrders = orders.filter(order => {
                    const orderDate = new Date(order.createdAt || order.date);
                    return orderDate.getMonth() === i && orderDate.getFullYear() === new Date().getFullYear();
                });
                const amount = monthOrders.reduce((sum, order) => sum + (order.totalPrice || order.amount || 0), 0);
                
                return {
                    label: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
                    amount
                };
            });
            return data;
        }
    }, [orders, timeRange]);

    const maxAmount = Math.max(...chartData.map(d => d.amount), 1);
    const totalRevenue = chartData.reduce((sum, d) => sum + d.amount, 0);
    const avgRevenue = totalRevenue / chartData.length;

    return (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h2 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
                        <Calendar size={20} className="text-blue-600" />
                        Revenue Chart
                    </h2>
                    <p className="text-sm text-slate-500">
                        {timeRange === 'week' ? 'Last 7 days' : timeRange === 'month' ? 'Last 30 days' : 'This year'}
                    </p>
                </div>
                <div className="flex flex-col items-end gap-3">
                    <div className="text-right">
                        <p className="text-2xl font-bold text-slate-900">₹{totalRevenue.toFixed(2)}</p>
                        <div className="flex items-center justify-end gap-1 mt-1">
                            <TrendingUp size={14} className="text-emerald-500" />
                            <span className="text-xs font-bold text-emerald-600">+12.5%</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-1 border border-slate-200">
                        <button
                            onClick={() => setTimeRange('week')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                timeRange === 'week' 
                                    ? 'bg-blue-600 text-white shadow-sm' 
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Week
                        </button>
                        <button
                            onClick={() => setTimeRange('month')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                timeRange === 'month' 
                                    ? 'bg-blue-600 text-white shadow-sm' 
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Month
                        </button>
                        <button
                            onClick={() => setTimeRange('year')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                timeRange === 'year' 
                                    ? 'bg-blue-600 text-white shadow-sm' 
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Year
                        </button>
                    </div>
                </div>
            </div>

            {/* Bar Chart */}
            <div className="flex items-end justify-between gap-2 h-48 overflow-x-auto pb-2">
                {chartData.map((data, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2 min-w-[20px]">
                        <div className="w-full flex flex-col justify-end h-40">
                            <div
                                className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all duration-500 hover:from-blue-600 hover:to-blue-500 relative group"
                                style={{ height: `${maxAmount > 0 ? (data.amount / maxAmount) * 100 : 0}%` }}
                            >
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                    ₹{data.amount.toFixed(0)}
                                </div>
                            </div>
                        </div>
                        <span className="text-xs font-semibold text-slate-500 truncate max-w-full">{data.label}</span>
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
