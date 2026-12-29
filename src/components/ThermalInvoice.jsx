import React from 'react';

export default function ThermalInvoice({ pharmacy, invoice, items, onClose }) {
    const total = parseFloat(invoice.total_amount_inr || 0);
    const cgstTotal = parseFloat(invoice.cgst_total || 0);
    const sgstTotal = parseFloat(invoice.sgst_total || 0);
    const taxableAmount = total - cgstTotal - sgstTotal;

    const handlePrint = () => {
        window.print();
    };

    return (
        <>
            <style>{`
                @page {
                    size: 58mm auto;
                    margin: 0;
                }
                @media print {
                    body { margin: 0; padding: 0; }
                    body * { visibility: hidden; }
                    #thermal-invoice, #thermal-invoice * { visibility: visible; }
                    #thermal-invoice {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 58mm;
                        padding: 2mm;
                        font-family: 'Courier New', monospace;
                        font-size: 10px;
                        line-height: 1.3;
                        background: white;
                    }
                    .no-print { display: none !important; }
                    .receipt-table td, .receipt-table th {
                        padding: 1px 2px;
                    }
                }
                @media screen {
                    #thermal-invoice {
                        background: white;
                        border-radius: 0;
                        width: 100%;
                        max-width: 500px;
                        margin: 0 auto;
                        font-family: 'Courier New', monospace;
                        font-size: 12px;
                        line-height: 1.4;
                    }
                    #thermal-invoice .receipt-body {
                        padding: 16px;
                    }
                }
                #thermal-invoice {
                    background: white;
                }
                .receipt-header {
                    text-align: center;
                    border-bottom: 1px dashed #333;
                    padding-bottom: 8px;
                    margin-bottom: 8px;
                }
                .receipt-header h2 {
                    font-size: 14px;
                    font-weight: bold;
                    margin: 0 0 4px 0;
                    text-transform: uppercase;
                }
                .receipt-header p {
                    margin: 2px 0;
                    font-size: 10px;
                }
                .receipt-divider {
                    border-top: 1px dashed #333;
                    margin: 6px 0;
                }
                .receipt-info {
                    margin-bottom: 8px;
                }
                .receipt-info p {
                    margin: 2px 0;
                    font-size: 10px;
                }
                .receipt-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 8px;
                }
                .receipt-table th {
                    text-align: left;
                    font-size: 9px;
                    border-bottom: 1px solid #333;
                    padding: 3px 2px;
                    text-transform: uppercase;
                }
                .receipt-table td {
                    font-size: 10px;
                    padding: 2px;
                    vertical-align: top;
                }
                .receipt-table .item-name {
                    max-width: 120px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .receipt-totals {
                    border-top: 1px dashed #333;
                    padding-top: 6px;
                    margin-top: 6px;
                }
                .receipt-totals .line {
                    display: flex;
                    justify-content: space-between;
                    font-size: 10px;
                    padding: 1px 0;
                }
                .receipt-totals .grand-total {
                    font-size: 14px;
                    font-weight: bold;
                    border-top: 1px solid #333;
                    padding-top: 4px;
                    margin-top: 4px;
                }
                .receipt-footer {
                    text-align: center;
                    margin-top: 12px;
                    padding-top: 8px;
                    border-top: 1px dashed #333;
                    font-size: 9px;
                }
                .text-right { text-align: right; }
                .text-center { text-align: center; }
                .text-muted { color: #555; }
            `}</style>

            <div id="thermal-invoice">
                <div className="receipt-body">
                    <div className="receipt-header">
                        <h2>{pharmacy?.pharmacy_name || 'Nafia Wellness Clinic Pharmacy'}</h2>
                        {pharmacy?.address && <p>{pharmacy.address}</p>}
                        {pharmacy?.pharmacy_gstin && <p>GSTIN: {pharmacy.pharmacy_gstin}</p>}
                        {pharmacy?.drug_licence_number && <p>Drug Licence: {pharmacy.drug_licence_number}</p>}
                    </div>

                    <div className="receipt-info">
                        <p><strong>Invoice #:</strong> {invoice.id}</p>
                        <p><strong>Date:</strong> {new Date(invoice.created_at).toLocaleDateString()} {new Date(invoice.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        <p><strong>Customer:</strong> {invoice.customer_name}</p>
                        <p><strong>Payment:</strong> {invoice.payment_method || 'Cash'}</p>
                    </div>

                    <div className="receipt-divider" />

                    <table className="receipt-table">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th className="text-right">Qty</th>
                                <th className="text-right">Rate</th>
                                <th className="text-right">Amt</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, idx) => {
                                const qty = parseInt(item.quantity);
                                const rate = parseFloat(item.price_at_sale);
                                const itemTotal = qty * rate;
                                const cgst = parseFloat(item.cgst_amount || 0);
                                const sgst = parseFloat(item.sgst_amount || 0);
                                const gstRate = item.gst_rate || 0;
                                return (
                                    <tr key={idx}>
                                        <td className="item-name">
                                            {item.medicine_name}
                                            {item.hsn_code && <span className="text-muted" style={{ fontSize: 8 }}> [{item.hsn_code}]</span>}
                                        </td>
                                        <td className="text-right">{qty}</td>
                                        <td className="text-right">{rate.toFixed(2)}</td>
                                        <td className="text-right">{itemTotal.toFixed(2)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    <div className="receipt-totals">
                        <div className="line">
                            <span>Taxable Amount</span>
                            <span>₹{taxableAmount.toFixed(2)}</span>
                        </div>
                        {cgstTotal > 0 && (
                            <div className="line">
                                <span>CGST</span>
                                <span>₹{cgstTotal.toFixed(2)}</span>
                            </div>
                        )}
                        {sgstTotal > 0 && (
                            <div className="line">
                                <span>SGST</span>
                                <span>₹{sgstTotal.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="line grand-total">
                            <span>Total</span>
                            <span>₹{total.toFixed(2)}</span>
                        </div>
                    </div>

                    {items.some(item => (item.discount_percentage || 0) > 0) && (
                        <div className="receipt-divider" />
                    )}

                    {items.some(item => (item.discount_percentage || 0) > 0) && (
                        <div className="receipt-totals">
                            <div className="line" style={{ fontSize: 9 }}>
                                <span>Savings on discount</span>
                                <span className="text-muted">- ₹{items.reduce((acc, item) => {
                                    const discount = parseFloat(item.discount_percentage || 0);
                                    if (discount <= 0) return acc;
                                    const finalPrice = parseFloat(item.price_at_sale);
                                    const originalPrice = finalPrice / (1 - discount / 100);
                                    return acc + ((originalPrice - finalPrice) * item.quantity);
                                }, 0).toFixed(2)}</span>
                            </div>
                        </div>
                    )}

                    <div className="receipt-footer">
                        <p>Thank you for your visit!</p>
                        <p style={{ fontSize: 8 }}>Powered by NWC Pharmacy</p>
                    </div>
                </div>

                <div className="no-print" style={{ textAlign: 'center', marginTop: 16, padding: 8 }}>
                    <button
                        onClick={handlePrint}
                        style={{
                            background: '#2563eb',
                            color: 'white',
                            border: 'none',
                            padding: '8px 24px',
                            borderRadius: 8,
                            fontSize: 14,
                            cursor: 'pointer',
                            marginRight: 8
                        }}
                    >
                        Print Receipt
                    </button>
                    {onClose && (
                        <button
                            onClick={onClose}
                            style={{
                                background: '#6b7280',
                                color: 'white',
                                border: 'none',
                                padding: '8px 24px',
                                borderRadius: 8,
                                fontSize: 14,
                                cursor: 'pointer'
                            }}
                        >
                            Close
                        </button>
                    )}
                </div>
            </div>
        </>
    );
}
