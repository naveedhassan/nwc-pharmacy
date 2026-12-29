import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Calendar, Eye, X } from 'lucide-react';

export default function H1Register() {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [prescriptionUrl, setPrescriptionUrl] = useState(null);

    useEffect(() => {
        fetchEntries();
    }, [page, startDate, endDate]);

    const fetchEntries = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page, limit: 10 });
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);

            const res = await fetch(`/api/h1-register?${params}`);
            const data = await res.json();
            setEntries(data.entries);
            setTotalPages(data.pagination.totalPages);
        } catch (error) {
            console.error('Error fetching H1 register:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewPrescription = async (entry) => {
        setSelectedEntry(entry);
        try {
            const res = await fetch(`/api/h1-register/${entry.id}/prescription`);
            if (res.ok) {
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                setPrescriptionUrl(url);
            } else {
                setPrescriptionUrl(null);
            }
        } catch (err) {
            console.error('Error fetching prescription:', err);
            setPrescriptionUrl(null);
        }
    };

    const closeModal = () => {
        setSelectedEntry(null);
        if (prescriptionUrl) {
            URL.revokeObjectURL(prescriptionUrl);
            setPrescriptionUrl(null);
        }
    };

    return (
        <div className="flex h-full flex-col gap-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">H1 Register</h1>
                    <p className="text-sm text-gray-500">Schedule H/H1 prescription tracking</p>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-2 bg-gray-50 border rounded-lg px-3 py-2">
                        <Calendar size={18} className="text-gray-400" />
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
                            className="bg-transparent text-sm focus:outline-none text-gray-600"
                        />
                    </div>
                    <span className="text-gray-400">to</span>
                    <div className="flex items-center space-x-2 bg-gray-50 border rounded-lg px-3 py-2">
                        <Calendar size={18} className="text-gray-400" />
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
                            className="bg-transparent text-sm focus:outline-none text-gray-600"
                        />
                    </div>
                </div>
            </div>

            <div className="flex-1 bg-white rounded-xl shadow-md flex flex-col overflow-hidden">
                <div className="overflow-auto flex-1">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rx #</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Prescription</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan="7" className="px-6 py-10 text-center text-gray-500">Loading register...</td></tr>
                            ) : entries.length === 0 ? (
                                <tr><td colSpan="7" className="px-6 py-10 text-center text-gray-500">No H1 register entries found</td></tr>
                            ) : (
                                entries.map((entry) => (
                                    <tr key={entry.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(entry.dispensed_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {entry.product_name || '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{entry.patient_name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{entry.doctor_name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-700">{entry.rx_number}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-700">{entry.quantity}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <button
                                                onClick={() => handleViewPrescription(entry)}
                                                className="text-blue-600 hover:text-blue-900 bg-blue-50 p-2 rounded-lg transition-colors"
                                                title="View Prescription"
                                            >
                                                <Eye size={16} />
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
                        Showing {entries.length} entries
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

            {selectedEntry && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                            <h2 className="text-lg font-bold text-gray-800">Prescription Details</h2>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 space-y-3">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-gray-500">Patient:</span>
                                    <p className="font-medium">{selectedEntry.patient_name}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Doctor:</span>
                                    <p className="font-medium">{selectedEntry.doctor_name}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Rx #:</span>
                                    <p className="font-medium font-mono">{selectedEntry.rx_number}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Product:</span>
                                    <p className="font-medium">{selectedEntry.product_name || '-'}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Quantity:</span>
                                    <p className="font-medium">{selectedEntry.quantity}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Date:</span>
                                    <p className="font-medium">{new Date(selectedEntry.dispensed_date).toLocaleDateString()}</p>
                                </div>
                            </div>
                            {prescriptionUrl ? (
                                <div className="mt-4">
                                    <span className="text-sm text-gray-500 block mb-2">Prescription Image:</span>
                                    <img src={prescriptionUrl} alt="Prescription" className="max-w-full rounded border" />
                                </div>
                            ) : (
                                <div className="mt-4 text-sm text-gray-400 text-center py-8 bg-gray-50 rounded">
                                    No prescription image uploaded
                                </div>
                            )}
                        </div>
                        <div className="p-4 border-t bg-gray-50 flex justify-end">
                            <button onClick={closeModal} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
