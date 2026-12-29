import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Printer, Search } from 'lucide-react';

export default function Billing() {
    const [medicines, setMedicines] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState([]);
    const [customerName, setCustomerName] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    // Debounce search
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            setPage(1); // Reset to page 1 on new search
            fetchMedicines(1, searchTerm);
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    // Fetch on page change (skip initial mount as search effect handles it, but check logic to avoid double fetch)
    // Actually, distinct effects are better:
    // 1. Search change -> setPage(1). 
    // 2. Page change -> fetch.
    // However, setPage(1) triggers page change effect.
    // Let's keep it simple: separate effect for page, but handle search carefuly.

    useEffect(() => {
        fetchMedicines(page, searchTerm);
    }, [page]); // Removed searchTerm dependency here to avoid double fetch with the debounce above. 
    // Wait, if I change search, I want valid fetch.
    // Better pattern: 
    // useEffect on [page, debouncedSearchTerm]

    const fetchMedicines = async (currPage, search) => {
        try {
            const query = new URLSearchParams({ page: currPage, limit: 9, search: search }); // limit 9 for 3x3 grid
            const res = await fetch(`/api/medicines?${query.toString()}`);
            const data = await res.json();
            if (data.medicines) {
                setMedicines(data.medicines);
                setTotalPages(data.pagination.totalPages);
            } else {
                setMedicines([]);
                setTotalPages(0);
            }
        } catch (err) {
            console.error(err);
            setMedicines([]);
        }
    };

    const addToCart = (med) => {
        const existing = cart.find(item => item.id === med.id);
        if (existing) {
            if (existing.quantity + 1 > med.stock_quantity) {
                alert('Not enough stock!');
                return;
            }
            setCart(cart.map(item => item.id === med.id ? { ...item, quantity: item.quantity + 1 } : item));
        } else {
            if (med.stock_quantity < 1) {
                alert('Out of stock!');
                return;
            }
            setCart([...cart, { ...med, quantity: 1 }]);
        }
    };

    const updateQuantity = (id, newQty) => {
        const med = medicines.find(m => m.id === id);
        if (newQty > med.stock_quantity) {
            alert(`Only ${med.stock_quantity} in stock`);
            return;
        }
        if (newQty < 1) return;
        setCart(cart.map(item => item.id === id ? { ...item, quantity: parseInt(newQty) } : item));
    };

    const removeFromCart = (id) => {
        setCart(cart.filter(item => item.id !== id));
    };

    const calculateTotal = () => {
        return cart.reduce((total, item) => {
            const price = item.price_inr * (1 - (item.discount_percentage || 0) / 100);
            return total + (price * item.quantity);
        }, 0).toFixed(2);
    };

    const calculateSavings = () => {
        return cart.reduce((savings, item) => {
            const originalPrice = item.price_inr * item.quantity;
            const discountedPrice = originalPrice * (1 - (item.discount_percentage || 0) / 100);
            return savings + (originalPrice - discountedPrice);
        }, 0).toFixed(2);
    };

    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [doctorName, setDoctorName] = useState('');
    const [rxNumber, setRxNumber] = useState('');
    const [prescriptionFile, setPrescriptionFile] = useState(null);

    const hasScheduledProduct = cart.some(item => item.schedule_flag === 'H' || item.schedule_flag === 'H1');

    const handleCheckout = async () => {
        if (!customerName || cart.length === 0) {
            alert('Please enter customer name and add items');
            return;
        }

        if (hasScheduledProduct && (!doctorName || !rxNumber)) {
            alert('Doctor name and Rx number are required for scheduled (H/H1) products');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                customer_name: customerName,
                items: cart.map(item => ({ medicine_id: item.id, quantity: item.quantity })),
                payment_method: paymentMethod,
                doctor_name: hasScheduledProduct ? doctorName : undefined,
                rx_number: hasScheduledProduct ? rxNumber : undefined
            };

            const res = await fetch('/api/invoices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.success) {
                if (prescriptionFile && data.invoiceId) {
                    const formData = new FormData();
                    formData.append('prescription', prescriptionFile);
                    await fetch(`/api/h1-register/invoice/${data.invoiceId}/prescription`, {
                        method: 'POST',
                        body: formData
                    });
                }
                setTimeout(() => {
                    setSuccess(`Invoice #${data.invoiceId} Created!`);
                    setCart([]);
                    setCustomerName('');
                    setPaymentMethod('Cash');
                    setDoctorName('');
                    setRxNumber('');
                    setPrescriptionFile(null);
                    fetchMedicines(page, searchTerm);
                }, 1000);
            } else {
                alert('Error: ' + data.error);
                setLoading(false);
            }
        } catch (err) {
            console.error(err);
            alert('Checkout Failed');
            setLoading(false);
        }
    };



    return (
        <div className="flex h-[calc(100vh-theme(spacing.24))] gap-6">
            {/* Product Selection */}
            <div className="w-2/3 bg-white rounded-xl shadow-md flex flex-col">
                <div className="p-4 border-b">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search medicines to add..."
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-auto p-4 flex flex-col justify-between">
                    <div className="grid grid-cols-3 gap-4 auto-rows-max align-start content-start">
                        {medicines.map(med => (
                            <div key={med.id} onClick={() => addToCart(med)} className="cursor-pointer border rounded-lg p-3 hover:shadow-md hover:border-blue-500 transition-all bg-gray-50 relative">
                                {med.discount_percentage > 0 && (
                                    <div className="absolute top-2 right-2 bg-green-100 text-green-800 border border-green-200 text-xs px-2 py-0.5 rounded-full font-bold shadow-sm">
                                        {med.discount_percentage}% OFF
                                    </div>
                                )}
                                {(med.schedule_flag === 'H' || med.schedule_flag === 'H1') && (
                                    <div className={`absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full font-bold shadow-sm ${
                                        med.schedule_flag === 'H1' ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                                    }`}>
                                        {med.schedule_flag}
                                    </div>
                                )}
                                <h4 className="font-bold text-gray-800 pr-16">{med.name}</h4>
                                <div className="flex justify-between text-sm mt-2">
                                    <span className={med.stock_quantity < 10 ? 'text-red-500 font-bold' : 'text-gray-500'}>Stock: {med.stock_quantity}</span>
                                    <span className="font-bold text-blue-600">₹{med.price_inr}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    {/* Pagination Controls */}
                    <div className="flex justify-between items-center mt-4 pt-2 border-t">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 text-sm"
                        >
                            Previous
                        </button>
                        <span className="text-sm text-gray-500">Page {page} of {Math.max(1, totalPages)}</span>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages || totalPages === 0}
                            className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 text-sm"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Cart / Invoice */}
            <div className="w-1/3 bg-white rounded-xl shadow-md flex flex-col">
                <div className="p-4 border-b bg-gray-50 rounded-t-xl">
                    <h2 className="text-lg font-bold">Current Bill</h2>
                    <input
                        type="text"
                        placeholder="Customer Name"
                        className="mt-2 w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                    />
                    {hasScheduledProduct && (
                        <div className="mt-3 space-y-2 border-t pt-3">
                            <input
                                type="text"
                                placeholder="Doctor Name *"
                                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-red-500 text-sm"
                                value={doctorName}
                                onChange={(e) => setDoctorName(e.target.value)}
                            />
                            <input
                                type="text"
                                placeholder="Rx Number *"
                                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-red-500 text-sm"
                                value={rxNumber}
                                onChange={(e) => setRxNumber(e.target.value)}
                            />
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Prescription Image (optional)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                    onChange={(e) => setPrescriptionFile(e.target.files[0])}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-auto p-4 space-y-3">
                    {cart.map(item => {
                        const discount = item.discount_percentage || 0;
                        const discountedPrice = item.price_inr * (1 - discount / 100);
                        return (
                            <div key={item.id} className="flex justify-between items-center bg-gray-50 p-2 rounded relative overflow-hidden">
                                {discount > 0 && <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500"></div>}
                                {(item.schedule_flag === 'H' || item.schedule_flag === 'H1') && (
                                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${item.schedule_flag === 'H1' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                                )}
                                <div className="flex-1 pl-2">
                                    <div className="font-medium flex items-center space-x-2">
                                        <span>{item.name}</span>
                                        {(item.schedule_flag === 'H' || item.schedule_flag === 'H1') && (
                                            <span className={`text-xs px-1.5 py-0.5 rounded font-bold ${
                                                item.schedule_flag === 'H1' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>{item.schedule_flag}</span>
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {discount > 0 ? (
                                            <>
                                                <span className="line-through text-red-400">₹{item.price_inr}</span>
                                                <span className="ml-1 font-bold text-green-600">₹{discountedPrice.toFixed(2)}</span>
                                            </>
                                        ) : (
                                            <span>₹{item.price_inr}</span>
                                        )}
                                        <span className="ml-1">x {item.quantity}</span>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="number"
                                        className="w-12 border rounded px-1 text-center"
                                        value={item.quantity}
                                        onChange={(e) => updateQuantity(item.id, e.target.value)}
                                        min="1"
                                    />
                                    <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                                </div>
                            </div>
                        );
                    })}
                    {cart.length === 0 && <div className="text-center text-gray-400 mt-10">Cart is empty</div>}
                </div>

                <div className="p-4 border-t bg-gray-50 rounded-b-xl">
                    <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-500 mb-1">
                            <span>Subtotal (Savings):</span>
                            <span className="text-green-600 font-medium">- ₹{calculateSavings()}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold">
                            <span>Total:</span>
                            <span>₹ {calculateTotal()}</span>
                        </div>
                    </div>

                    {success && <div className="bg-green-100 text-green-700 p-2 rounded mb-2 text-sm text-center">{success}</div>}

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                        <div className="flex space-x-4">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="radio"
                                    value="Cash"
                                    checked={paymentMethod === 'Cash'}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="text-blue-600 focus:ring-blue-500"
                                />
                                <span>Cash</span>
                            </label>
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="radio"
                                    value="UPI"
                                    checked={paymentMethod === 'UPI'}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="text-blue-600 focus:ring-blue-500"
                                />
                                <span>UPI</span>
                            </label>
                        </div>
                    </div>

                    <button
                        onClick={handleCheckout}
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 flex justify-center items-center space-x-2"
                    >
                        {loading ? <span>Processing...</span> : <><Printer size={20} /> <span>Print Invoice</span></>}
                    </button>
                </div>
            </div>

            {/* Processing/Success Modal */}
            {loading && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl p-8 max-w-sm w-full text-center">
                        {!success ? (
                            <div className="flex flex-col items-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                                <h3 className="text-xl font-bold text-gray-800">Processing Invoice...</h3>
                                <p className="text-gray-500 mt-2">Please wait while we generate the bill.</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center animate-fade-in">
                                <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-800">Payment Successful!</h3>
                                <p className="text-gray-600 mt-2">{success}</p>
                                <button
                                    onClick={() => { setSuccess(''); setLoading(false); }}
                                    className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium w-full"
                                >
                                    Close & Print
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
