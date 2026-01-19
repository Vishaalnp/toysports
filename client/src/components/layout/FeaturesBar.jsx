import React from 'react';
import { Award, Truck, Lock, MapPin, Calendar } from 'lucide-react';

const FeatureItem = ({ icon: Icon, title, subtitle }) => (
    <div className="flex items-center gap-5 group cursor-pointer p-4 rounded-2xl hover:bg-slate-50 transition-all duration-300">
        <div className="p-3 rounded-xl border border-slate-200 group-hover:border-accent group-hover:bg-accent/5 group-hover:text-accent transition-all duration-500 text-slate-400 shadow-sm">
            <Icon size={22} strokeWidth={2} />
        </div>
        <div>
            <h4 className="font-black text-primary text-[11px] tracking-[0.2em] uppercase group-hover:text-accent transition-colors">{title}</h4>
            {subtitle && <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wider">{subtitle}</p>}
        </div>
    </div>
);

const FeaturesBar = () => {
    const features = [
        { id: 'quality', icon: Award, title: "EXCEPTIONAL QUALITY" },
        { id: 'shipping', icon: Truck, title: "FREE EXPRESS SHIPPING" },
        { id: 'secure', icon: Lock, title: "SECURE PAYMENTS" },
        { id: 'tracking', icon: MapPin, title: "ORDER TRACKING" },
        { id: 'returns', icon: Calendar, title: "30-DAY RETURNS" }
    ];

    return (
        <div className="bg-white/40 backdrop-blur-xl py-10 border-y border-slate-100 shadow-sm">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
                    {features.map((feature) => (
                        <FeatureItem key={feature.id} icon={feature.icon} title={feature.title} subtitle={feature.subtitle} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default FeaturesBar;
