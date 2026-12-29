import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, FileText, Calendar, X, Printer } from 'lucide-react';
import ThermalInvoice from '../components/ThermalInvoice';

export default function Invoices() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [filterDate, setFilterDate] = useState('');
    const [total, setTotal] = useState(0);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [invoiceItems, setInvoiceItems] = useState([]);
    const [invoicePharmacy, setInvoicePharmacy] = useState(null);
    const [printInvoice, setPrintInvoice] = useState(null);
    const [printItems, setPrintItems] = useState([]);
    const [pharmacy, setPharmacy] = useState(null);

    useEffect(() => {
        fetchInvoices();
    }, [page, filterDate]);

    const fetchInvoices = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams({ page, limit: 10 });
            if (filterDate) queryParams.append('date', filterDate);

            const res = await fetch(`/api/invoices?${queryParams}`);
            const data = await res.json();

            setInvoices(data.invoices);
            setTotalPages(data.pagination.totalPages);
            setTotal(data.pagination.total);
        } catch (error) {
            console.error('Error fetching invoices:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDateChange = (e) => {
        setFilterDate(e.target.value);
        setPage(1);
    };

    const handleViewInvoice = async (id) => {
        try {
            const [invRes, settingsRes] = await Promise.all([
                fetch(`/api/invoices/${id}`),
                fetch('/api/settings')
            ]);
            if (!invRes.ok) throw new Error('Failed to fetch');
            const data = await invRes.json();
            const settings = await settingsRes.json();
            setSelectedInvoice(data.invoice);
            setInvoiceItems(data.items);
            setInvoicePharmacy(settings);
        } catch (error) {
            console.error('Error fetching invoice details:', error);
            alert('Failed to load invoice details');
        }
    };

    const handlePrintReceipt = async (id) => {
        try {
            const res = await fetch(`/api/invoices/${id}/print`);
            if (!res.ok) throw new Error('Failed to fetch');
            const data = await res.json();
            setPharmacy(data.pharmacy);
            setPrintInvoice(data.invoice);
            setPrintItems(data.items);
        } catch (error) {
            console.error('Error fetching print data:', error);
            alert('Failed to load print data');
        }
    };

    const closeDetails = () => {
        setSelectedInvoice(null);
        setInvoiceItems([]);
    };

    const closePrint = () => {
        setPrintInvoice(null);
        setPrintItems([]);
        setPharmacy(null);
    };

    return (
        <div className="flex h-full flex-col gap-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Invoices</h1>
                    <p className="text-sm text-gray-500">View and manage past transactions</p>
                </div>
                <div className="flex items-center space-x-2 bg-gray-50 border rounded-lg px-3 py-2">
                    <Calendar size={18} className="text-gray-400" />
                    <input
                        type="date"
                        value={filterDate}
                        onChange={handleDateChange}
                        className="bg-transparent text-sm focus:outline-none text-gray-600"
                    />
                </div>
            </div>

            <div className="flex-1 bg-white rounded-xl shadow-md flex flex-col overflow-hidden">
                <div className="overflow-auto flex-1">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan="6" className="px-6 py-10 text-center text-gray-500">Loading invoices...</td></tr>
                            ) : invoices.length === 0 ? (
                                <tr><td colSpan="6" className="px-6 py-10 text-center text-gray-500">No invoices found</td></tr>
                            ) : (
                                invoices.map((invoice, index) => (
                                    <tr
                                        key={invoice.id}
                                        className="hover:bg-gray-50 transition-colors duration-200 animate-fade-in-up"
                                        style={{ animationDelay: `${index * 50}ms` }}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                                            #{invoice.id}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(invoice.created_at).toLocaleDateString()} {new Date(invoice.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-medium">
                                            {invoice.customer_name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 text-right font-bold">
                                            ₹{parseFloat(invoice.total_amount_inr).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${invoice.payment_method === 'UPI' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                                                {invoice.payment_method || 'Cash'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <div className="flex justify-center space-x-2">
                                                <button onClick={() => handleViewInvoice(invoice.id)} className="text-blue-600 hover:text-blue-900 bg-blue-50 p-2 rounded-lg transition-colors" title="View">
                                                    <FileText size={16} />
                                                </button>
                                                <button onClick={() => handlePrintReceipt(invoice.id)} className="text-green-600 hover:text-green-900 bg-green-50 p-2 rounded-lg transition-colors" title="Print Receipt">
                                                    <Printer size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 border-t bg-gray-50 flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                        Showing <span className="font-medium">{invoices.length}</span> of <span className="font-medium">{total}</span> results
                    </div>
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="p-2 border rounded-lg bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <span className="text-sm font-medium px-2">
                            Page {page} of {Math.max(1, totalPages)}
                        </span>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages || totalPages === 0}
                            className="p-2 border rounded-lg bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up {
                    animation: fadeInUp 0.3s ease-out forwards;
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in {
                    animation: fadeIn 0.2s ease-out;
                }
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #invoice-modal-content, #invoice-modal-content * {
                        visibility: visible;
                    }
                    #invoice-modal-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        margin: 0;
                        padding: 0;
                        box-shadow: none;
                        max-height: none;
                        overflow: visible;
                    }
                    .no-print {
                        display: none !important;
                    }
                    table {
                        width: 100% !important;
                    }
                }
            `}</style>

            {selectedInvoice && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div id="invoice-modal-content" className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="p-6 border-b flex justify-between items-start bg-gray-50">
                            <div className="flex-1">
                                {invoicePharmacy?.pharmacy_name && (
                                    <div className="mb-3 pb-3 border-b border-gray-200 print:border-gray-300">
                                        <h3 className="text-lg font-bold text-gray-800">{invoicePharmacy.pharmacy_name}</h3>
                                        {invoicePharmacy.address && <p className="text-sm text-gray-600">{invoicePharmacy.address}</p>}
                                        {invoicePharmacy.pharmacy_gstin && <p className="text-xs text-gray-500">GSTIN: {invoicePharmacy.pharmacy_gstin}</p>}
                                        {invoicePharmacy.drug_licence_number && <p className="text-xs text-gray-500">Drug Licence: {invoicePharmacy.drug_licence_number}</p>}
                                    </div>
                                )}
                                <h2 className="text-xl font-bold text-gray-800">Invoice #{selectedInvoice.id}</h2>
                                <p className="text-sm text-gray-500">{new Date(selectedInvoice.created_at).toLocaleDateString()} {new Date(selectedInvoice.created_at).toLocaleTimeString()}</p>
                                <p className="text-sm mt-1">Payment: <strong>{selectedInvoice.payment_method || 'Cash'}</strong></p>
                            </div>
                            <button onClick={closeDetails} className="text-gray-400 hover:text-gray-600 transition-colors no-print">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            <div className="mb-6 bg-blue-50 p-4 rounded-lg flex justify-between items-center print:bg-transparent print:border print:border-gray-200">
                                <div>
                                    <span className="text-sm text-blue-600 font-medium uppercase tracking-wide">Customer</span>
                                    <div className="text-lg font-bold text-blue-900">{selectedInvoice.customer_name}</div>
                                </div>
                                <div className="text-right">
                                    <span className="text-sm text-blue-600 font-medium uppercase tracking-wide">Total Amount</span>
                                    <div className="text-2xl font-bold text-blue-900">₹{parseFloat(selectedInvoice.total_amount_inr).toFixed(2)}</div>

                                    {selectedInvoice.cgst_total > 0 && (
                                        <div className="mt-1 text-xs text-gray-500">
                                            <div>CGST: ₹{parseFloat(selectedInvoice.cgst_total).toFixed(2)}</div>
                                            <div>SGST: ₹{parseFloat(selectedInvoice.sgst_total).toFixed(2)}</div>
                                        </div>
                                    )}

                                    {invoiceItems.some(item => (item.discount_percentage || 0) > 0) && (
                                        <div className="mt-1 text-sm font-medium text-green-600">
                                            Saved: ₹{invoiceItems.reduce((acc, item) => {
                                                const discount = parseFloat(item.discount_percentage || 0);
                                                if (discount <= 0) return acc;
                                                const finalPrice = parseFloat(item.price_at_sale);
                                                const originalPrice = finalPrice / (1 - discount / 100);
                                                return acc + ((originalPrice - finalPrice) * item.quantity);
                                            }, 0).toFixed(2)}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Items</h3>
                            <table className="min-w-full divide-y divide-gray-200 border rounded-lg overflow-hidden print:border-gray-300">
                                <thead className="bg-gray-50 print:bg-gray-100">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">HSN</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Price</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Disc</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">CGST</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">SGST</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {invoiceItems.map((item, idx) => {
                                        const discount = parseFloat(item.discount_percentage || 0);
                                        const finalPrice = parseFloat(item.price_at_sale);
                                        const originalPrice = discount > 0 ? (finalPrice / (1 - discount / 100)) : finalPrice;
                                        const cgst = parseFloat(item.cgst_amount || 0);
                                        const sgst = parseFloat(item.sgst_amount || 0);

                                        return (
                                            <tr key={idx}>
                                                <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.medicine_name}</td>
                                                <td className="px-4 py-3 text-sm text-gray-500 text-center">{item.hsn_code || '-'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-500 text-right">{item.quantity}</td>
                                                <td className="px-4 py-3 text-sm text-gray-500 text-right">
                                                    {discount > 0 ? (
                                                        <div className="flex flex-col items-end">
                                                            <span className="line-through text-xs text-red-400">₹{originalPrice.toFixed(2)}</span>
                                                            <span className="text-green-600 font-bold">₹{finalPrice.toFixed(2)}</span>
                                                        </div>
                                                    ) : (
                                                        <span>₹{finalPrice.toFixed(2)}</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-center text-gray-500 text-right">
                                                    {discount > 0 ? <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full font-bold print:border print:border-gray-300">{discount}%</span> : '-'}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-500 text-right">₹{cgst.toFixed(2)}</td>
                                                <td className="px-4 py-3 text-sm text-gray-500 text-right">₹{sgst.toFixed(2)}</td>
                                                <td className="px-4 py-3 text-sm font-bold text-gray-800 text-right">
                                                    ₹{(item.quantity * finalPrice).toFixed(2)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="p-4 border-t bg-gray-50 flex justify-end space-x-3 no-print">
                            <button onClick={() => { const id = selectedInvoice.id; closeDetails(); handlePrintReceipt(id); }} className="flex items-center space-x-2 px-4 py-2 border rounded-lg text-green-600 hover:bg-white hover:border-green-400 transition-colors">
                                <Printer size={18} />
                                <span>Print Receipt</span>
                            </button>
                            <button onClick={() => window.print()} className="flex items-center space-x-2 px-4 py-2 border rounded-lg text-gray-600 hover:bg-white hover:border-gray-400 transition-colors">
                                <Printer size={18} />
                                <span>Print</span>
                            </button>
                            <button onClick={closeDetails} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {printInvoice && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="p-2 bg-gray-100 flex justify-end no-print">
                            <button onClick={closePrint} className="text-gray-400 hover:text-gray-600 p-2">
                                <X size={20} />
                            </button>
                        </div>
                        <ThermalInvoice
                            pharmacy={pharmacy}
                            invoice={printInvoice}
                            items={printItems}
                            onClose={closePrint}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
