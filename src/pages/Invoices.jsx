import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, FileText, Calendar, X, Printer } from 'lucide-react';

export default function Invoices() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [filterDate, setFilterDate] = useState('');
    const [total, setTotal] = useState(0);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [invoiceItems, setInvoiceItems] = useState([]);
    const [pharmacySettings, setPharmacySettings] = useState(null);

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
            const [invoiceRes, settingsRes] = await Promise.all([
                fetch(`/api/invoices/${id}`),
                fetch('/api/pharmacy-settings')
            ]);
            if (!invoiceRes.ok) throw new Error('Failed to fetch');
            const data = await invoiceRes.json();
            const settings = settingsRes.ok ? await settingsRes.json() : null;
            setSelectedInvoice(data.invoice);
            setInvoiceItems(data.items);
            setPharmacySettings(settings);
        } catch (error) {
            console.error('Error fetching invoice details:', error);
            alert('Failed to load invoice details');
        }
    };

    const closeDetails = () => {
        setSelectedInvoice(null);
        setInvoiceItems([]);
        setPharmacySettings(null);
    };

    const handlePrint = () => {
        window.print();
    };

    const calcItemTotal = (item) => {
        const price = parseFloat(item.price_at_sale);
        return (item.quantity * price).toFixed(2);
    };

    const calcTaxable = (item) => {
        if (item.taxable_amount) return parseFloat(item.taxable_amount).toFixed(2);
        const gstRate = parseFloat(item.gst_rate || 0);
        const lineTotal = parseFloat(item.price_at_sale) * item.quantity;
        if (gstRate > 0) {
            return (lineTotal / (1 + gstRate / 100)).toFixed(2);
        }
        return lineTotal.toFixed(2);
    };

    const calcCGST = (item) => {
        if (item.cgst) return parseFloat(item.cgst).toFixed(2);
        const gstRate = parseFloat(item.gst_rate || 0);
        if (gstRate <= 0) return '0.00';
        const taxable = parseFloat(calcTaxable(item));
        return (taxable * (gstRate / 2) / 100).toFixed(2);
    };

    const calcSGST = (item) => {
        if (item.sgst) return parseFloat(item.sgst).toFixed(2);
        const gstRate = parseFloat(item.gst_rate || 0);
        if (gstRate <= 0) return '0.00';
        const taxable = parseFloat(calcTaxable(item));
        return (taxable * (gstRate / 2) / 100).toFixed(2);
    };

    const totalCGST = () => invoiceItems.reduce((acc, item) => acc + parseFloat(calcCGST(item) || 0), 0).toFixed(2);
    const totalSGST = () => invoiceItems.reduce((acc, item) => acc + parseFloat(calcSGST(item) || 0), 0).toFixed(2);
    const totalTaxable = () => invoiceItems.reduce((acc, item) => acc + parseFloat(calcTaxable(item) || 0), 0).toFixed(2);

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
                                            <button onClick={() => handleViewInvoice(invoice.id)} className="text-blue-600 hover:text-blue-900 bg-blue-50 p-2 rounded-lg transition-colors">
                                                <FileText size={16} />
                                            </button>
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
                .animate-fade-in {
                    animation: fadeIn 0.2s ease-out forwards;
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #receipt-content, #receipt-content * {
                        visibility: visible;
                    }
                    #receipt-content {
                        display: block !important;
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 80mm;
                        margin: 0;
                        padding: 0;
                        box-shadow: none;
                        overflow: visible;
                        background: white;
                    }
                    .no-print {
                        display: none !important;
                    }
                    @page {
                        margin: 0;
                        size: 80mm auto;
                    }
                }
            `}</style>

            {/* Invoice Details Modal */}
            {selectedInvoice && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] no-print">
                        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Invoice #{selectedInvoice.id}</h2>
                                <p className="text-sm text-gray-500">{new Date(selectedInvoice.created_at).toLocaleDateString()} {new Date(selectedInvoice.created_at).toLocaleTimeString()}</p>
                                <p className="text-sm mt-1">Payment: <strong>{selectedInvoice.payment_method || 'Cash'}</strong></p>
                            </div>
                            <button onClick={closeDetails} className="text-gray-400 hover:text-gray-600 transition-colors no-print">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            {/* Pharmacy Header */}
                            {pharmacySettings && (
                                <div className="mb-6 text-center border-b pb-4">
                                    <h2 className="text-xl font-bold text-gray-800">{pharmacySettings.pharmacy_name}</h2>
                                    {pharmacySettings.address && <p className="text-sm text-gray-500">{pharmacySettings.address}</p>}
                                    {pharmacySettings.phone && <p className="text-sm text-gray-500">Phone: {pharmacySettings.phone}</p>}
                                    {pharmacySettings.email && <p className="text-sm text-gray-500">Email: {pharmacySettings.email}</p>}
                                    <div className="flex justify-center gap-6 mt-2 text-xs text-gray-600 font-medium">
                                        {pharmacySettings.gstin && <span>GSTIN: {pharmacySettings.gstin}</span>}
                                        {pharmacySettings.drug_licence_no && <span>Licence: {pharmacySettings.drug_licence_no}</span>}
                                    </div>
                                </div>
                            )}

                            {/* Customer Info */}
                            <div className="mb-6 bg-blue-50 p-4 rounded-lg flex justify-between items-center">
                                <div>
                                    <span className="text-sm text-blue-600 font-medium uppercase tracking-wide">Customer</span>
                                    <div className="text-lg font-bold text-blue-900">{selectedInvoice.customer_name}</div>
                                </div>
                                <div className="text-right">
                                    <span className="text-sm text-blue-600 font-medium uppercase tracking-wide">Total Amount</span>
                                    <div className="text-2xl font-bold text-blue-900">₹{parseFloat(selectedInvoice.total_amount_inr).toFixed(2)}</div>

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
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 border rounded-lg overflow-hidden">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                                            <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                                            <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase">HSN</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Rate</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Disc%</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Taxable</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">GST%</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">CGST</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">SGST</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {invoiceItems.map((item, idx) => {
                                            const discount = parseFloat(item.discount_percentage || 0);
                                            const finalPrice = parseFloat(item.price_at_sale);
                                            const originalPrice = discount > 0 ? (finalPrice / (1 - discount / 100)) : finalPrice;

                                            return (
                                                <tr key={idx}>
                                                    <td className="px-3 py-3 text-sm text-gray-500">{idx + 1}</td>
                                                    <td className="px-3 py-3 text-sm font-medium text-gray-900">{item.medicine_name}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-500 text-center">{item.hsn_code || '-'}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-500 text-right">{item.quantity}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-500 text-right">
                                                        {discount > 0 ? (
                                                            <div className="flex flex-col items-end">
                                                                <span className="line-through text-xs text-red-400">₹{originalPrice.toFixed(2)}</span>
                                                                <span className="text-green-600 font-bold">₹{finalPrice.toFixed(2)}</span>
                                                            </div>
                                                        ) : (
                                                            <span>₹{finalPrice.toFixed(2)}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-3 text-sm text-center">
                                                        {discount > 0 ? <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full font-bold">{discount}%</span> : '-'}
                                                    </td>
                                                    <td className="px-3 py-3 text-sm text-gray-700 text-right font-medium">₹{calcTaxable(item)}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-500 text-right">{parseFloat(item.gst_rate || 0) > 0 ? `${item.gst_rate}%` : '-'}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-700 text-right">₹{calcCGST(item)}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-700 text-right">₹{calcSGST(item)}</td>
                                                    <td className="px-3 py-3 text-sm font-bold text-gray-800 text-right">₹{calcItemTotal(item)}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* GST Summary */}
                            {invoiceItems.some(item => parseFloat(item.gst_rate || 0) > 0) && (
                                <div className="mt-4 border-t pt-4">
                                    <div className="flex justify-end">
                                        <div className="w-64 space-y-1 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Total Taxable Amount:</span>
                                                <span className="font-medium">₹{totalTaxable()}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Total CGST:</span>
                                                <span className="font-medium">₹{totalCGST()}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Total SGST:</span>
                                                <span className="font-medium">₹{totalSGST()}</span>
                                            </div>
                                            <div className="flex justify-between text-base font-bold border-t pt-1">
                                                <span>Grand Total:</span>
                                                <span>₹{parseFloat(selectedInvoice.total_amount_inr).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Receipt Print Content */}
                            <div id="receipt-content" className="hidden">
                                <div style={{ fontFamily: 'monospace', width: '80mm', padding: '10px 5mm', fontSize: '10px', lineHeight: '1.4', color: '#000' }}>
                                    <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                                        <h2 style={{ fontSize: '14px', fontWeight: 'bold', margin: '0 0 4px 0' }}>{pharmacySettings?.pharmacy_name || 'Pharmacy'}</h2>
                                        {pharmacySettings?.address && <div style={{ fontSize: '9px' }}>{pharmacySettings.address}</div>}
                                        {pharmacySettings?.phone && <div style={{ fontSize: '9px' }}>Ph: {pharmacySettings.phone}</div>}
                                        {pharmacySettings?.gstin && <div style={{ fontSize: '9px' }}>GSTIN: {pharmacySettings.gstin}</div>}
                                        {pharmacySettings?.drug_licence_no && <div style={{ fontSize: '9px' }}>Licence: {pharmacySettings.drug_licence_no}</div>}
                                    </div>
                                    <div style={{ borderTop: '1px dashed #000', borderBottom: '1px dashed #000', padding: '4px 0', marginBottom: '6px', textAlign: 'center', fontSize: '9px' }}>
                                        Invoice #{selectedInvoice.id} | {new Date(selectedInvoice.created_at).toLocaleDateString()} {new Date(selectedInvoice.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                    <div style={{ marginBottom: '6px', fontSize: '9px' }}>
                                        Customer: <strong>{selectedInvoice.customer_name}</strong>
                                        <span style={{ float: 'right' }}>Payment: {selectedInvoice.payment_method || 'Cash'}</span>
                                    </div>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid #000' }}>
                                                <th style={{ textAlign: 'left', padding: '2px 2px' }}>#</th>
                                                <th style={{ textAlign: 'left', padding: '2px 2px' }}>Item</th>
                                                <th style={{ textAlign: 'center', padding: '2px 2px' }}>HSN</th>
                                                <th style={{ textAlign: 'right', padding: '2px 2px' }}>Qty</th>
                                                <th style={{ textAlign: 'right', padding: '2px 2px' }}>Rate</th>
                                                <th style={{ textAlign: 'right', padding: '2px 2px' }}>Taxable</th>
                                                <th style={{ textAlign: 'right', padding: '2px 2px' }}>CGST</th>
                                                <th style={{ textAlign: 'right', padding: '2px 2px' }}>SGST</th>
                                                <th style={{ textAlign: 'right', padding: '2px 2px' }}>Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {invoiceItems.map((item, idx) => (
                                                <tr key={idx}>
                                                    <td style={{ textAlign: 'left', padding: '1px 2px' }}>{idx + 1}</td>
                                                    <td style={{ textAlign: 'left', padding: '1px 2px' }}>{item.medicine_name}</td>
                                                    <td style={{ textAlign: 'center', padding: '1px 2px' }}>{item.hsn_code || '-'}</td>
                                                    <td style={{ textAlign: 'right', padding: '1px 2px' }}>{item.quantity}</td>
                                                    <td style={{ textAlign: 'right', padding: '1px 2px' }}>{parseFloat(item.price_at_sale).toFixed(2)}</td>
                                                    <td style={{ textAlign: 'right', padding: '1px 2px' }}>{calcTaxable(item)}</td>
                                                    <td style={{ textAlign: 'right', padding: '1px 2px' }}>{calcCGST(item)}</td>
                                                    <td style={{ textAlign: 'right', padding: '1px 2px' }}>{calcSGST(item)}</td>
                                                    <td style={{ textAlign: 'right', padding: '1px 2px' }}>{calcItemTotal(item)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <div style={{ borderTop: '1px dashed #000', marginTop: '6px', paddingTop: '4px' }}>
                                        {invoiceItems.some(item => parseFloat(item.gst_rate || 0) > 0) && (
                                            <>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px' }}>
                                                    <span>Taxable Amount:</span><span>₹{totalTaxable()}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px' }}>
                                                    <span>Total CGST:</span><span>₹{totalCGST()}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px' }}>
                                                    <span>Total SGST:</span><span>₹{totalSGST()}</span>
                                                </div>
                                            </>
                                        )}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 'bold', borderTop: '1px solid #000', marginTop: '4px', paddingTop: '4px' }}>
                                            <span>Grand Total:</span><span>₹{parseFloat(selectedInvoice.total_amount_inr).toFixed(2)}</span>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '9px', borderTop: '1px dashed #000', paddingTop: '6px' }}>
                                        Thank you for your visit!<br />
                                        Goods once sold will not be taken back.<br />
                                        <span style={{ fontSize: '8px' }}>Subject to local jurisdiction</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t bg-gray-50 flex justify-end space-x-3 no-print">
                            <button onClick={handlePrint} className="flex items-center space-x-2 px-4 py-2 border rounded-lg text-gray-600 hover:bg-white hover:border-gray-400 transition-colors">
                                <Printer size={18} />
                                <span>Print Invoice</span>
                            </button>
                            <button onClick={closeDetails} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}