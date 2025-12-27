import React, { useState, useEffect } from 'react';
import { ChevronLeft, Filter, RefreshCw, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function InventoryAdjustments() {
    const [adjustments, setAdjustments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        medicine_id: ''
    });

    useEffect(() => {
        fetchAdjustments();
    }, []);

    const fetchAdjustments = async () => {
        setLoading(true);
        try {
            const query = new URLSearchParams(filters);
            // Remove empty keys
            for (const key of query.keys()) {
                if (!query.get(key)) {
                    query.delete(key);
                }
            }

            const response = await fetch(`/api/inventory/adjustments?${query.toString()}`);
            const data = await response.json();
            setAdjustments(data);
        } catch (error) {
            console.error('Error fetching adjustments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const applyFilters = (e) => {
        e.preventDefault();
        fetchAdjustments();
    };

    return (
        <div>
            <div className="flex items-center space-x-4 mb-6">
                <Link to="/inventory" className="text-gray-500 hover:text-gray-700">
                    <ArrowLeft size={24} />
                </Link>
                <h2 className="text-2xl font-bold text-gray-800">Inventory Adjustments History</h2>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                {/* Filters */}
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                    <form onSubmit={applyFilters} className="flex flex-wrap items-end gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
                            <input
                                type="date"
                                name="startDate"
                                value={filters.startDate}
                                onChange={handleFilterChange}
                                className="border rounded-md px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">End Date</label>
                            <input
                                type="date"
                                name="endDate"
                                value={filters.endDate}
                                onChange={handleFilterChange}
                                className="border rounded-md px-3 py-2 text-sm"
                            />
                        </div>
                        {/* 
                         In a real app, you might have a dropdown for medicines here 
                         but skipping for simplicity or allowing simple ID input if known
                        */}
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center text-sm"
                        >
                            <Filter size={16} className="mr-2" />
                            Filter
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setFilters({ startDate: '', endDate: '', medicine_id: '' });
                                // fetchAdjustments(); // Optional: auto-fetch on reset
                            }}
                            className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm"
                        >
                            Reset
                        </button>
                    </form>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Medicine</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Old Stock</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">New Stock</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Change</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan="6" className="px-6 py-10 text-center text-gray-500">Loading history...</td></tr>
                            ) : adjustments.length === 0 ? (
                                <tr><td colSpan="6" className="px-6 py-10 text-center text-gray-500">No adjustments found</td></tr>
                            ) : (
                                adjustments.map((adj) => {
                                    const change = adj.new_quantity - adj.old_quantity;
                                    const isPositive = change > 0;
                                    return (
                                        <tr key={adj.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(adj.created_at).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {adj.medicine_name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {adj.old_quantity}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {adj.new_quantity}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${isPositive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {isPositive ? '+' : ''}{change}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {adj.reason || '-'}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
