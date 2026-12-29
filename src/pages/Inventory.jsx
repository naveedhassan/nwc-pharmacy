import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Search, Loader2, ChevronLeft, ChevronRight, ClipboardEdit, History } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Inventory() {
    const [medicines, setMedicines] = useState([]);

    // Pagination & Search
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [search, setSearch] = useState('');
    const [tempSearch, setTempSearch] = useState('');

    // Catalog for Dropdown
    const [products, setProducts] = useState([]);

    const [showModal, setShowModal] = useState(false);
    const [showAdjustModal, setShowAdjustModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [adjustItem, setAdjustItem] = useState(null);
    const [adjustFormData, setAdjustFormData] = useState({ new_quantity: '', reason: '' });

    // Product Selector State
    const [productFilter, setProductFilter] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        product_id: '',
        name: '',
        batch_number: '',
        stock_quantity: '',
        price_inr: '',
        cost_price: '',
        expiry_date: '',
        discount_percentage: '',
        location: '',
        hsn_code: '',
        gst_rate: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchMedicines();
    }, [page, search]);

    useEffect(() => {
        fetchProducts(); // Fetch catalog for dropdown
    }, []);

    const fetchMedicines = async () => {
        setLoading(true);
        try {
            const query = new URLSearchParams({ page, limit: 10, search });
            const response = await fetch(`/api/medicines?${query.toString()}`);
            const data = await response.json();
            if (data.pagination) {
                setMedicines(data.medicines);
                setTotalPages(data.pagination.totalPages);
            } else {
                setMedicines(data);
            }
        } catch (error) {
            console.error('Error fetching medicines:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            // Fetch a large list for the dropdown for now, or implement async select later.
            // Using limit=1000 to get most active products.
            const response = await fetch('/api/products?active=true&limit=1000');
            const data = await response.json();
            setProducts(data.products || data);
        } catch (error) {
            console.error('Error fetching products:', error);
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

    const handleProductSelect = (e) => {
        const prodId = e.target.value;
        if (!prodId) {
            setFormData({ ...formData, product_id: '', name: '', price_inr: '' });
            return;
        }
        const prod = products.find(p => p.id === parseInt(prodId));
        if (prod) {
            setFormData({
                ...formData,
                product_id: prod.id,
                name: prod.name,
                price_inr: prod.base_price_inr || ''
            });
        }
    };

    const handleEdit = (med) => {
        setEditingId(med.id);
        const prodName = med.name;
        setProductFilter(prodName);

        setFormData({
            product_id: med.product_id || '',
            name: med.name,
            batch_number: med.batch_number,
            stock_quantity: med.stock_quantity,
            price_inr: med.price_inr,
            cost_price: med.cost_price || '',
            expiry_date: med.expiry_date ? new Date(med.expiry_date).toISOString().split('T')[0] : '',
            discount_percentage: med.discount_percentage || '',
            location: med.location || '',
            hsn_code: med.hsn_code || '',
            gst_rate: med.gst_rate || ''
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setEditingId(null);
        setProductFilter('');
        setProductFilter('');
        setFormData({ product_id: '', name: '', batch_number: '', stock_quantity: '', price_inr: '', cost_price: '', expiry_date: '', discount_percentage: '', location: '', hsn_code: '', gst_rate: '' });
        setShowModal(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const url = editingId
                ? `/api/medicines/${editingId}`
                : '/api/medicines';

            const method = editingId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (response.ok) {
                resetForm();
                fetchMedicines();
            } else {
                const data = await response.json();
                alert(`Error: ${data.error || 'Failed to save medicine'}`);
            }
        } catch (error) {
            console.error('Error saving medicine:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await fetch(`/api/medicines/${id}`, { method: 'DELETE' });
            fetchMedicines();
        } catch (error) {
            console.error('Error deleting medicine:', error);
        }
    };

    const handleOpenAdjust = (med) => {
        setAdjustItem(med);
        setAdjustFormData({ new_quantity: med.stock_quantity, reason: '' });
        setShowAdjustModal(true);
    };

    const handleAdjustSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/medicines/${adjustItem.id}/adjust`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(adjustFormData)
            });
            if (response.ok) {
                setShowAdjustModal(false);
                fetchMedicines();
            } else {
                const data = await response.json();
                alert(`Error: ${data.error || 'Failed to adjust stock'}`);
            }
        } catch (error) {
            console.error('Error adjusting stock:', error);
        } finally {
            setIsSubmitting(false);
        }
    };



    // Filter product dropdown client-side
    const availableProducts = products.filter(p =>
        p.name.toLowerCase().includes(productFilter.toLowerCase())
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Medicine Inventory</h2>
                <div className="flex space-x-3">
                    <Link
                        to="/inventory/adjustments"
                        className="flex items-center space-x-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
                    >
                        <History size={20} />
                        <span>History</span>
                    </Link>
                    <button
                        onClick={() => {
                            resetForm();
                            setShowModal(true);
                        }}
                        className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                        <Plus size={20} />
                        <span>Add Stock</span>
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col h-[calc(100vh-200px)]">
                {/* Toobar */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <form onSubmit={handleSearch} className="relative w-72">
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search inventory..."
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
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">HSN</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">GST%</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Batch No</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (INR)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Discount (%)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan="10" className="px-6 py-10 text-center text-gray-500">Loading inventory...</td></tr>
                            ) : medicines.length === 0 ? (
                                <tr><td colSpan="10" className="px-6 py-10 text-center text-gray-500">No medicines found</td></tr>
                            ) : (
                                medicines.map((med) => (
                                    <tr key={med.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{med.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{med.hsn_code || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{med.gst_rate ? `${med.gst_rate}%` : '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{med.batch_number}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${med.stock_quantity < 10 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                                {med.stock_quantity}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{med.price_inr}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {med.discount_percentage > 0 ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    {med.discount_percentage}%
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {med.location || <span className="text-gray-400">-</span>}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(med.expiry_date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => handleOpenAdjust(med)} className="text-orange-600 hover:text-orange-900 mr-4" title="Adjust Stock"><ClipboardEdit size={18} /></button>
                                            <button onClick={() => handleEdit(med)} className="text-blue-600 hover:text-blue-900 mr-4"><Edit2 size={18} /></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-lg font-bold mb-4">{editingId ? 'Edit Stock' : 'Add Batch to Inventory'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Product Selection */}
                            <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                                <label className="block text-sm font-medium text-blue-900 mb-1">Select Product</label>
                                <input
                                    type="text"
                                    placeholder="Filter products..."
                                    className="w-full text-sm border rounded px-2 py-1 mb-2"
                                    value={productFilter}
                                    onChange={(e) => setProductFilter(e.target.value)}
                                />
                                <select
                                    required
                                    className="w-full border rounded px-2 py-2"
                                    value={formData.product_id}
                                    onChange={handleProductSelect}
                                    disabled={!!editingId} // Disable product change on edit
                                >
                                    <option value="">-- Choose Product --</option>
                                    {availableProducts.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                                {!editingId && (
                                    <div className="text-xs text-blue-500 mt-1">
                                        Product missing? <span className="font-bold">Add to Catalog first.</span>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Batch Number</label>
                                <input type="text" name="batch_number" required className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.batch_number} onChange={handleInputChange} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Stock</label>
                                    <input type="number" name="stock_quantity" required className="mt-1 block w-full border rounded-md px-3 py-2 disabled:bg-gray-100 disabled:text-gray-500" value={formData.stock_quantity} onChange={handleInputChange} disabled={!!editingId} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Cost Price (INR)</label>
                                    <input type="number" name="cost_price" step="0.01" className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.cost_price} onChange={handleInputChange} placeholder="Optional" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Selling Price (INR)</label>
                                    <input type="number" name="price_inr" step="0.01" required className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.price_inr} onChange={handleInputChange} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Expiry Date</label>
                                    <input type="date" name="expiry_date" required className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.expiry_date} onChange={handleInputChange} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Discount (%)</label>
                                    <input type="number" name="discount_percentage" step="0.01" min="0" max="100" className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.discount_percentage} onChange={handleInputChange} placeholder="0" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">HSN Code</label>
                                    <input type="text" name="hsn_code" className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.hsn_code} onChange={handleInputChange} placeholder="e.g., 300490" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">GST Rate (%)</label>
                                    <input type="number" name="gst_rate" step="0.01" min="0" max="100" className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.gst_rate} onChange={handleInputChange} placeholder="e.g., 18" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Storage Location</label>
                                <input type="text" name="location" className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.location} onChange={handleInputChange} placeholder="e.g., Shelf A-3, Refrigerator" />
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={resetForm} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                                >
                                    {isSubmitting ? <><Loader2 className="animate-spin mr-2" size={18} /> Saving...</> : (editingId ? 'Update Stock' : 'Save Stock')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {showAdjustModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-sm w-full p-6">
                        <h3 className="text-lg font-bold mb-4">Adjust Stock: {adjustItem?.name}</h3>
                        <form onSubmit={handleAdjustSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">New Quantity</label>
                                <input
                                    type="number"
                                    required
                                    className="mt-1 block w-full border rounded-md px-3 py-2"
                                    value={adjustFormData.new_quantity}
                                    onChange={(e) => setAdjustFormData({ ...adjustFormData, new_quantity: e.target.value })}
                                />
                                <p className="text-xs text-gray-500 mt-1">Current: {adjustItem?.stock_quantity}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Reason</label>
                                <textarea
                                    required
                                    className="mt-1 block w-full border rounded-md px-3 py-2"
                                    rows="3"
                                    placeholder="e.g., Damaged, Found, Correction"
                                    value={adjustFormData.reason}
                                    onChange={(e) => setAdjustFormData({ ...adjustFormData, reason: e.target.value })}
                                ></textarea>
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setShowAdjustModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin mr-2" size={18} /> : 'Confirm Adjustment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
