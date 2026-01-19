import { Home, ShoppingCart, Heart, Info, Dumbbell, Baby } from 'lucide-react';
import Dock from './Dock';

export default function DockDemo() {
    const items = [
        {
            icon: <Home size={18} />,
            label: 'Home',
            onClick: () => alert('Home!')
        },
        {
            icon: <Baby size={18} />,
            label: 'Toys',
            onClick: () => alert('Toys!')
        },
        {
            icon: <Dumbbell size={18} />,
            label: 'Sports',
            onClick: () => alert('Sports!')
        },
        {
            icon: <Info size={18} />,
            label: 'About Us',
            onClick: () => alert('About Us!')
        },
        {
            icon: <Heart size={18} />,
            label: 'Wishlist',
            onClick: () => alert('Wishlist!')
        },
        {
            icon: <ShoppingCart size={18} />,
            label: 'Cart',
            onClick: () => alert('Cart!')
        },
    ];

    return (
        <div className="relative h-screen w-full bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
            <Dock
                items={items}
                panelHeight={68}
                baseItemSize={50}
                magnification={70}
            />
        </div>
    );
}
