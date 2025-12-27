import React, { useState, useEffect } from 'react';
import { Plus, Check, X, Search, Loader2, Printer, FileText, Ban, ChevronLeft, ChevronRight, Upload, Image as ImageIcon } from 'lucide-react';

export default function PurchaseOrders() {
    const [orders, setOrders] = useState([]);

    // Pagination & Search
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [search, setSearch] = useState('');
    const [tempSearch, setTempSearch] = useState('');

    const [products, setProducts] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Receive Modal
    const [showReceiveModal, setShowReceiveModal] = useState(false);
    const [receiveItems, setReceiveItems] = useState([]);
    const [receiptFile, setReceiptFile] = useState(null);

    // Upload Receipt Modal (Late Upload)
    const [showUploadModal, setShowUploadModal] = useState(false);

    // Print/View Modal
    const [showPrintModal, setShowPrintModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [viewReceiptUrl, setViewReceiptUrl] = useState(null);

    const [formData, setFormData] = useState({ supplier_name: '', items: [] });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Item Input State
    const [productFilter, setProductFilter] = useState('');
    const [itemInput, setItemInput] = useState({ productId: '', quantity: '' });

    useEffect(() => {
        fetchOrders();
    }, [page, search]);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const query = new URLSearchParams({ page, limit: 10, search });
            const res = await fetch(`/api/purchase-orders?${query.toString()}`);
            const data = await res.json();

            if (data.pagination) {
                setOrders(data.orders);
                setTotalPages(data.pagination.totalPages);
            } else {
                setOrders(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products?active=true&limit=1000');
            const data = await res.json();
            setProducts(data.products || data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(tempSearch);
        setPage(1);
    };

    const addItem = () => {
        if (!itemInput.productId || !itemInput.quantity) return;

        const product = products.find(p => p.id === parseInt(itemInput.productId));
        if (!product) return;

        setFormData({
            ...formData,
            items: [...formData.items, {
                product_id: product.id,
                name: product.name,
                quantity: itemInput.quantity,
                status: 'pending'
            }]
        });
        setItemInput({ productId: '', quantity: '' });
        setProductFilter('');
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        if (formData.items.length === 0) {
            alert('Add at least one item');
            return;
        }
        setIsSubmitting(true);
        try {
            await fetch('/api/purchase-orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            setShowCreateModal(false);
            setFormData({ supplier_name: '', items: [] });
            fetchOrders();
        } catch (err) {
            console.error(err);
            alert('Failed to create order');
        } finally {
            setIsSubmitting(false);
        }
    };

    const openReceiveModal = (order) => {
        setSelectedOrder(order);
        setReceiveItems(order.items.map(i => ({ ...i })));
        setReceiptFile(null);
        setShowReceiveModal(true);
    };

    const handleReceiveSubmit = async () => {
        if (!selectedOrder) return;
        setIsSubmitting(true);
        try {
            // Use FormData for file upload
            const data = new FormData();
            data.append('items', JSON.stringify(receiveItems));
            if (receiptFile) {
                data.append('receipt', receiptFile);
            }

            const res = await fetch(`/api/purchase-orders/${selectedOrder.id}/receive`, {
                method: 'POST',
                // Content-Type header is set automatically by browser for FormData
                body: data
            });

            if (res.ok) {
                setShowReceiveModal(false);
                setSelectedOrder(null);
                fetchOrders();
                alert('Order received successfully!');
            } else {
                let errorMsg = 'Unknown error';
                try {
                    const errData = await res.json();
                    errorMsg = errData.error || errorMsg;
                } catch (e) { }
                alert(`Error: ${errorMsg}`);
            }
        } catch (error) {
            console.error(error);
            alert('Failed to connect');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Late Receipt Upload
    const openUploadModal = (order) => {
        setSelectedOrder(order);
        setReceiptFile(null);
        setShowUploadModal(true);
    };

    const handleUploadSubmit = async () => {
        if (!selectedOrder || !receiptFile) return;
        setIsSubmitting(true);
        try {
            const data = new FormData();
            data.append('receipt', receiptFile);

            const res = await fetch(`/api/purchase-orders/${selectedOrder.id}/receipt`, {
                method: 'POST',
                body: data
            });

            if (res.ok) {
                setShowUploadModal(false);
                setSelectedOrder(null);
                alert('Receipt uploaded successfully!');
            } else {
                alert('Failed to upload receipt');
            }
        } catch (err) {
            console.error(err);
            alert('Error uploading receipt');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancelOrder = async (order) => {
        if (!window.confirm(`Are you sure you want to cancel PO-${order.id}?`)) return;
        try {
            const res = await fetch(`/api/purchase-orders/${order.id}/cancel`, { method: 'POST' });
            if (res.ok) fetchOrders();
            else alert('Failed to cancel');
        } catch (error) { alert('Network error'); }
    };

    const updateReceiveQuantity = (index, newQty) => {
        const updated = [...receiveItems];
        updated[index].quantity = parseInt(newQty) || 0;
        setReceiveItems(updated);
    };

    const openPrintModal = async (order) => {
        setSelectedOrder(order);
        // Check if receipt exists
        setViewReceiptUrl(null);
        try {
            const res = await fetch(`/api/purchase-orders/${order.id}/receipt`);
            if (res.ok) {
                // If OK, setting URL to endpoint will work for img src
                setViewReceiptUrl(`/api/purchase-orders/${order.id}/receipt`);
            }
        } catch (e) { }
        setShowPrintModal(true);
    };

    // Filter products for dropdown
    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(productFilter.toLowerCase())
    );

    return (
        <div>
            {/* Print Styles */}
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #po-print-content, #po-print-content * { visibility: visible; }
                    #po-print-content { 
                        position: absolute; left: 0; top: 0; width: 100%; 
                        margin: 0; padding: 20px; box-shadow: none; 
                    }
                    .no-print { display: none !important; }
                }
            `}</style>

            {/* Toolbar */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Purchase Orders</h2>
                    <p className="text-sm text-gray-500">Manage orders and received stock</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                    <span>New Order</span>
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col h-[calc(100vh-200px)]">
                {/* Search & Pagination */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <form onSubmit={handleSearch} className="relative w-72">
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by supplier or ID..."
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            value={tempSearch}
                            onChange={(e) => setTempSearch(e.target.value)}
                        />
                    </form>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Page {page} of {Math.max(1, totalPages)}</span>
                        <div className="flex space-x-1">
                            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 border rounded-md disabled:opacity-50"><ChevronLeft size={18} /></button>
                            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages || totalPages === 0} className="p-2 border rounded-md disabled:opacity-50"><ChevronRight size={18} /></button>
                        </div>
                    </div>
                </div>

                <div className="overflow-auto flex-1">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? <tr><td colSpan="6" className="text-center py-10">Loading...</td></tr> : orders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">PO-{order.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.supplier_name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.status === 'completed' ? 'bg-green-100 text-green-800' : (order.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800')}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {order.items && order.items.map((item, i) => <div key={i}>{item.name} x {item.quantity}</div>)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <button onClick={() => openPrintModal(order)} className="text-gray-600 hover:text-gray-900 bg-gray-100 px-2 py-1 rounded" title="View Details / Receipt">
                                            <FileText size={16} />
                                        </button>

                                        {order.status === 'pending' && (
                                            <>
                                                <button onClick={() => openReceiveModal(order)} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded-md">Receive</button>
                                                <button onClick={() => handleCancelOrder(order)} className="text-red-500 hover:text-red-700 bg-red-50 px-2 py-1 rounded-md"><Ban size={16} /></button>
                                            </>
                                        )}
                                        {order.status === 'completed' && (
                                            <button onClick={() => openUploadModal(order)} className="text-gray-500 hover:text-gray-700 bg-gray-50 px-2 py-1 rounded" title="Upload Receipt">
                                                <Upload size={16} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-lg font-bold mb-4">Create Purchase Order</h3>
                        <form onSubmit={handleCreateSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Supplier Name</label>
                                <input type="text" required className="mt-1 block w-full border rounded-md px-3 py-2" value={formData.supplier_name} onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value })} />
                            </div>
                            <div className="border p-3 rounded-md bg-gray-50">
                                <h4 className="text-sm font-bold mb-2">Add Items to Order</h4>
                                <input type="text" placeholder="Search product..." className="w-full text-sm border rounded px-2 py-1 mb-2" value={productFilter} onChange={(e) => setProductFilter(e.target.value)} />
                                <div className="flex gap-2 mb-2">
                                    <select className="flex-1 border rounded px-2 py-1 bg-white" value={itemInput.productId} onChange={(e) => setItemInput({ ...itemInput, productId: e.target.value })}>
                                        <option value="">-- Select Product --</option>
                                        {filteredProducts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                    <input placeholder="Qty" type="number" className="w-20 border rounded px-2 py-1" value={itemInput.quantity} onChange={(e) => setItemInput({ ...itemInput, quantity: e.target.value })} />
                                    <button type="button" onClick={addItem} className="bg-green-600 text-white px-2 rounded hover:bg-green-700">+</button>
                                </div>
                                <ul className="text-sm space-y-1">
                                    {formData.items.map((item, i) => <li key={i} className="flex justify-between bg-white px-2 py-1 rounded border"><span>{item.name}</span><span>{item.quantity}</span></li>)}
                                </ul>
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">{isSubmitting ? <Loader2 className="animate-spin mr-2" size={18} /> : 'Create Order'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Receive Modal */}
            {showReceiveModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="p-6 border-b flex justify-between items-center bg-indigo-50">
                            <h3 className="text-lg font-bold text-indigo-900">Receive Order PO-{selectedOrder?.id}</h3>
                            <button onClick={() => setShowReceiveModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-gray-500 mb-4">Verify quantities received.</p>
                            <div className="bg-gray-50 rounded-lg border p-1 max-h-64 overflow-auto mb-4">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-100 text-gray-500">
                                        <tr><th className="px-4 py-2 text-left">Item Name</th><th className="px-4 py-2 text-right">Ordered</th><th className="px-4 py-2 text-right w-24">Received</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {receiveItems.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="px-4 py-2 font-medium">{item.name}</td>
                                                <td className="px-4 py-2 text-right text-gray-500">{selectedOrder.items[idx].quantity}</td>
                                                <td className="px-4 py-2 text-right">
                                                    <input type="number" value={item.quantity} onChange={(e) => updateReceiveQuantity(idx, e.target.value)} className="w-16 border rounded px-1 py-0.5 text-right outline-none bg-white focus:ring-2 focus:ring-indigo-500" min="0" />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Receipt Upload */}
                            <div className="border border-dashed border-indigo-200 rounded-lg p-4 bg-indigo-50">
                                <label className="block text-sm font-medium text-indigo-900 mb-2">Upload Receipt (Optional)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setReceiptFile(e.target.files[0])}
                                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200"
                                />
                            </div>
                        </div>
                        <div className="p-4 border-t bg-gray-50 flex justify-end space-x-3">
                            <button onClick={() => setShowReceiveModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                            <button onClick={handleReceiveSubmit} disabled={isSubmitting} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center space-x-2">{isSubmitting ? <><Loader2 className="animate-spin mr-2" size={18} /> Processing...</> : <><Check size={18} /> <span>Confirm & Receive</span></>}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Late Upload Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-sm w-full p-6">
                        <h3 className="text-lg font-bold mb-4">Upload Receipt for PO-{selectedOrder?.id}</h3>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setReceiptFile(e.target.files[0])}
                            className="block w-full mb-4 text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        <div className="flex justify-end space-x-3">
                            <button onClick={() => setShowUploadModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                            <button onClick={handleUploadSubmit} disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{isSubmitting ? 'Uploading...' : 'Upload'}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Print/View Content */}
            {showPrintModal && selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-auto">
                    <div id="po-print-content" className="bg-white rounded-lg max-w-2xl w-full p-8 shadow-xl relative m-auto">
                        <div className="flex justify-between items-start mb-8 border-b pb-4">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Purchase Order</h1>
                                <p className="text-gray-500">PO-{selectedOrder.id}</p>
                                <p className={`mt-1 font-bold ${selectedOrder.status === 'cancelled' ? 'text-red-600' : 'text-gray-800'}`}>
                                    {selectedOrder.status.toUpperCase()}
                                </p>
                            </div>
                            <div className="text-right">
                                <h2 className="text-xl font-bold text-gray-800">Nwc Pharmacy</h2>
                                <p className="text-sm text-gray-500">Inventory Management Dept.</p>
                                <p className="text-sm text-gray-500">Date: {new Date(selectedOrder.created_at).toLocaleDateString()}</p>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h3 className="text-sm uppercase tracking-wider text-gray-500 font-bold mb-2">Vendor</h3>
                            <div className="text-lg font-medium">{selectedOrder.supplier_name}</div>
                        </div>

                        <table className="w-full mb-8">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">Product</th>
                                    <th className="px-4 py-2 text-right text-sm font-semibold text-gray-600">Quantity</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {selectedOrder.items.map((item, i) => (
                                    <tr key={i}>
                                        <td className="px-4 py-3">{item.name}</td>
                                        <td className="px-4 py-3 text-right font-mono">{item.quantity}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {viewReceiptUrl && (
                            <div className="mb-8 border-t pt-4 page-break-inside-avoid">
                                <h3 className="text-sm uppercase tracking-wider text-gray-500 font-bold mb-4 flex items-center"><ImageIcon size={16} className="mr-2" /> Receipt Attachment</h3>
                                <div className="border rounded-lg overflow-hidden flex justify-center bg-gray-50 p-4">
                                    <img src={viewReceiptUrl} alt="Receipt" className="max-w-full h-auto max-h-96 object-contain" />
                                </div>
                            </div>
                        )}

                        <div className="border-t pt-8 mt-8 flex justify-between items-center no-print">
                            <button onClick={() => setShowPrintModal(false)} className="text-gray-600 hover:text-gray-900">Close</button>
                            <button onClick={() => window.print()} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
                                <Printer size={18} />
                                <span>Print PO</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
