import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Loader2 } from 'lucide-react';

export default function Settings() {
    const [formData, setFormData] = useState({
        pharmacy_name: '',
        pharmacy_gstin: '',
        drug_licence_number: '',
        address: '',
        gst_rate: 0
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/settings');
            if (!res.ok) throw new Error('Failed to fetch');
            const data = await res.json();
            setFormData({
                pharmacy_name: data.pharmacy_name || '',
                pharmacy_gstin: data.pharmacy_gstin || '',
                drug_licence_number: data.drug_licence_number || '',
                address: data.address || '',
                gst_rate: data.gst_rate || 0
            });
        } catch (err) {
            console.error('Error fetching settings:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        let value = e.target.value;
        if (e.target.name === 'pharmacy_gstin') {
            value = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
        }
        setFormData(prev => ({ ...prev, [e.target.name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: '', text: '' });
        try {
            const payload = { ...formData, gst_rate: parseInt(formData.gst_rate, 10) };
            const res = await fetch('/api/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                setMessage({ type: 'success', text: 'Settings saved successfully' });
            } else {
                const data = await res.json();
                setMessage({ type: 'error', text: data.error || 'Failed to save settings' });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Network error' });
        } finally {
            setSaving(false);
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading settings...</div>;

    return (
        <div>
            <div className="flex items-center space-x-3 mb-6">
                <SettingsIcon className="text-blue-600" size={28} />
                <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 max-w-2xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Pharmacy Name</label>
                        <input
                            type="text"
                            name="pharmacy_name"
                            placeholder="Enter pharmacy name"
                            className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.pharmacy_name}
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Pharmacy GSTIN <span className="text-gray-400 text-xs">(15 characters)</span>
                        </label>
                        <input
                            type="text"
                            name="pharmacy_gstin"
                            placeholder="Enter 15-character GSTIN"
                            maxLength={15}
                            className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.pharmacy_gstin}
                            onChange={handleChange}
                        />
                        <p className="text-xs text-gray-400 mt-1">Format: 22AAAAA0000A1Z5</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Drug Licence Number</label>
                        <input
                            type="text"
                            name="drug_licence_number"
                            placeholder="Enter drug licence number"
                            className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.drug_licence_number}
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                        <textarea
                            name="address"
                            placeholder="Enter pharmacy address"
                            rows={3}
                            className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.address}
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Default GST Rate (%)</label>
                        <select
                            name="gst_rate"
                            className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.gst_rate}
                            onChange={handleChange}
                        >
                            <option value={0}>0%</option>
                            <option value={5}>5%</option>
                            <option value={12}>12%</option>
                            <option value={18}>18%</option>
                        </select>
                        <p className="text-xs text-gray-400 mt-1">Default GST rate for products without a specific rate</p>
                    </div>

                    {message.text && (
                        <div className={`p-3 rounded-lg text-sm ${
                            message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                            {message.text}
                        </div>
                    )}

                    <div className="flex items-center space-x-4 pt-2">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
