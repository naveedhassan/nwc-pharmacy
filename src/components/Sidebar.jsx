import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Pill, Receipt, ShoppingCart, LogOut, FileText, ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
    const { logout, user } = useAuth();

    const navItems = [
        { path: '/', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/inventory', label: 'Inventory', icon: Pill },
        { path: '/billing', label: 'Billing', icon: Receipt },
        { path: '/invoices', label: 'Invoices', icon: FileText },
        { path: '/purchase-orders', label: 'Purchase Orders', icon: ShoppingCart },
        { path: '/products', label: 'Products', icon: Pill }, // Using Pill icon for Products, Inventory can use Warehouse or Box
        { path: '/h1-register', label: 'H1 Register', icon: ClipboardList },
    ];

    return (
        <div className="w-64 bg-slate-900 min-h-screen text-white flex flex-col">
            <div className="p-6 border-b border-slate-700">
                <h1 className="text-xl font-bold text-blue-400">Nwc Pharmacy</h1>
                <p className="text-sm text-slate-400 mt-1">Hello, {user?.username}</p>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <item.icon size={20} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-700">
                <button
                    onClick={logout}
                    className="flex items-center space-x-3 px-4 py-3 w-full text-slate-300 hover:bg-red-900/20 hover:text-red-400 rounded-lg transition-colors"
                >
                    <LogOut size={20} />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );
}
