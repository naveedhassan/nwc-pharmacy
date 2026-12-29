import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Archive, CheckCircle, Search, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Pagination & Search
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [search, setSearch] = useState('');
    const [tempSearch, setTempSearch] = useState(''); // For input debounce/enter

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '', base_price_inr: '', manufacturer: '', hsn_code: '', gst_rate: '0' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, [page, search]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const query = new URLSearchParams({ page, limit: 10, search });
            const response = await fetch(`/api/products?${query.toString()}`);
            const data = await response.json();

            // Backend now returns { products: [], pagination: {} }
            // Handling legacy structure if needed, but we assume backend is updated.
            if (data.pagination) {
                setProducts(data.products);
                setTotalPages(data.pagination.totalPages);
            } else {
                setProducts(data); // Fallback
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(tempSearch);
        setPage(1);
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const url = editingId
                ? `/api/products/${editingId}`
                : '/api/products';

            const method = editingId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setShowModal(false);
                setEditingId(null);
                setFormData({ name: '', description: '', base_price_inr: '', manufacturer: '', hsn_code: '', gst_rate: '0' });
                fetchProducts();
            } else {
                const data = await response.json();
                alert(`Error: ${data.error}`);
            }
        } catch (error) {
            console.error(error);
            alert('Failed to save product');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (product) => {
        setEditingId(product.id);
        setFormData({
            name: product.name,
            description: product.description || '',
            base_price_inr: product.base_price_inr || '',
            manufacturer: product.manufacturer || '',
            hsn_code: product.hsn_code || '',
            gst_rate: product.gst_rate || '0'
        });
        setShowModal(true);
    };

    const toggleActive = async (product) => {
        if (!window.confirm(`Are you sure you want to ${product.is_active ? 'deactivate' : 'activate'} this product?`)) return;
        try {
            const response = await fetch(`/api/products/${product.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_active: !product.is_active })
            });
            if (response.ok) fetchProducts();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Product Catalog</h2>
                <button
                    onClick={() => {
                        setEditingId(null);
                        setFormData({ name: '', description: '', base_price_inr: '', manufacturer: '', hsn_code: '', gst_rate: '0' });
                        setShowModal(true);
                    }}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    <Plus size={20} />
                    <span>Create Product</span>
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col h-[calc(100vh-200px)]">
                {/* Toolbar */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <form onSubmit={handleSearch} className="relative w-72">
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name or manufacturer..."
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            value={tempSearch}
                            onChange={(e) => setTempSearch(e.target.value)}
                        />
                    </form>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Page {page} of {Math.max(1, totalPages)}</span>
                        <div className="flex space-x-1">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="p-2 border rounded-md bg-white hover:bg-gray-50 disabled:opacity-50"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages || totalPages === 0}
                                className="p-2 border rounded-md bg-white hover:bg-gray-50 disabled:opacity-50"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="overflow-auto flex-1">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">HSN Code</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">GST Rate</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manufacturer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ref. Price (INR)</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan="7" className="px-6 py-10 text-center text-gray-500">Loading products...</td></tr>
                            ) : products.length === 0 ? (
                                <tr><td colSpan="7" className="px-6 py-10 text-center text-gray-500">No products found</td></tr>
                            ) : (
                                products.map((product) => (
                                    <tr key={product.id} className={`hover:bg-gray-50 ${!product.is_active ? 'bg-gray-25 opacity-75' : ''}`}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {product.is_active ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    <CheckCircle size={12} className="mr-1" /> Active
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                    <Archive size={12} className="mr-1" /> Inactive
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.hsn_code || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.gst_rate ? `${product.gst_rate}%` : '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.manufacturer || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{product.base_price_inr}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                                            <button onClick={() => handleEdit(product)} className="text-blue-600 hover:text-blue-900"><Edit2 size={18} /></button>
                                            <button onClick={() => toggleActive(product)} className={`${product.is_active ? 'text-orange-600 hover:text-orange-900' : 'text-green-600 hover:text-green-900'}`}>
                                                {product.is_active ? <Archive size={18} /> : <CheckCircle size={18} />}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-lg font-bold mb-4">{editingId ? 'Edit Product' : 'Create New Product'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Product Name</label>
                                <input type="text" name="name" required className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.name} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Manufacturer</label>
                                <input type="text" name="manufacturer" className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.manufacturer} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <textarea name="description" className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.description} onChange={handleInputChange} rows="3"></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">HSN Code</label>
                                    <input type="text" name="hsn_code" className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.hsn_code} onChange={handleInputChange} placeholder="e.g. 3003" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">GST Rate (%)</label>
                                    <select name="gst_rate" className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.gst_rate} onChange={handleInputChange}>
                                        <option value="0">0%</option>
                                        <option value="5">5%</option>
                                        <option value="12">12%</option>
                                        <option value="18">18%</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Base Price (INR)</label>
                                <input type="number" name="base_price_inr" step="0.01" required className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.base_price_inr} onChange={handleInputChange} />
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                                >
                                    {isSubmitting ? <><Loader2 className="animate-spin mr-2" size={18} /> Saving...</> : (editingId ? 'Update Product' : 'Create Product')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
