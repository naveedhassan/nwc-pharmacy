import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, TrendingUp, Clock, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalMedicines: 0,
        lowStock: 0,
        todaysSales: 0,
        pendingPOs: 0
    });
    const [lowStockItems, setLowStockItems] = useState([]);
    const [expiringItems, setExpiringItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, lowStockRes, expiringRes] = await Promise.all([
                    fetch('/api/dashboard/stats'),
                    fetch('/api/dashboard/low-stock'),
                    fetch('/api/dashboard/expiring-soon')
                ]);

                const statsData = await statsRes.json();
                const lowStockData = await lowStockRes.json();
                const expiringData = await expiringRes.json();

                setStats(statsData);
                setLowStockItems(lowStockData);
                setExpiringItems(expiringData);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const statCards = [
        { label: 'Total Medicines', value: stats.totalMedicines, color: 'text-blue-600', bg: 'bg-blue-100', icon: Package },
        { label: 'Low Stock Items', value: stats.lowStock, color: 'text-red-600', bg: 'bg-red-100', icon: AlertCircle },
        { label: 'Today\'s Sales', value: `₹ ${stats.todaysSales.toLocaleString()}`, color: 'text-green-600', bg: 'bg-green-100', icon: TrendingUp },
        { label: 'Pending POs', value: stats.pendingPOs, color: 'text-orange-600', bg: 'bg-orange-100', icon: Clock },
    ];

    if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, index) => (
                    <div key={index} className="bg-white rounded-xl shadow-sm p-6 flex items-center space-x-4 border border-gray-100 hover:shadow-md transition-shadow">
                        <div className={`p-3 rounded-full ${stat.bg} ${stat.color}`}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Low Stock Alerts */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b bg-red-50 flex justify-between items-center">
                        <h3 className="font-bold text-red-800 flex items-center">
                            <AlertTriangle size={18} className="mr-2" /> Low Stock Alerts
                        </h3>
                        <Link to="/inventory" className="text-xs text-red-600 hover:underline">View All</Link>
                    </div>
                    <div className="p-0">
                        {lowStockItems.length === 0 ? (
                            <p className="p-4 text-center text-gray-500 text-sm">No items with low stock.</p>
                        ) : (
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500 font-medium">
                                    <tr>
                                        <th className="px-4 py-2">Medicine</th>
                                        <th className="px-4 py-2">Stock</th>
                                        <th className="px-4 py-2">Location</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {lowStockItems.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                                            <td className="px-4 py-3 text-red-600 font-bold">{item.stock_quantity}</td>
                                            <td className="px-4 py-3 text-gray-500">{item.location || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* Expiring Soon */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b bg-yellow-50 flex justify-between items-center">
                        <h3 className="font-bold text-yellow-800 flex items-center">
                            <Clock size={18} className="mr-2" /> Expiring Soon (30 Days)
                        </h3>
                        <Link to="/inventory" className="text-xs text-yellow-700 hover:underline">View All</Link>
                    </div>
                    <div className="p-0">
                        {expiringItems.length === 0 ? (
                            <p className="p-4 text-center text-gray-500 text-sm">No items expiring soon.</p>
                        ) : (
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500 font-medium">
                                    <tr>
                                        <th className="px-4 py-2">Medicine</th>
                                        <th className="px-4 py-2">Expiry</th>
                                        <th className="px-4 py-2">Location</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {expiringItems.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                                            <td className="px-4 py-3 text-orange-600 font-bold">
                                                {new Date(item.expiry_date).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3 text-gray-500">{item.location || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
                <div className="flex space-x-4">
                    <Link to="/billing" className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors font-medium">New Bill</Link>
                    <Link to="/inventory" className="bg-green-50 text-green-700 px-4 py-2 rounded-lg hover:bg-green-100 transition-colors font-medium">Add Medicine</Link>
                    <Link to="/purchase-orders" className="bg-orange-50 text-orange-700 px-4 py-2 rounded-lg hover:bg-orange-100 transition-colors font-medium">Create PO</Link>
                </div>
            </div>
        </div>
    );
}
