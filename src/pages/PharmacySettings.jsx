import React, { useState, useEffect } from 'react';
import { Settings, Save, Loader2 } from 'lucide-react';

export default function PharmacySettings() {
    const [formData, setFormData] = useState({ gstin: '', drug_licence_number: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await fetch('/api/pharmacy-settings');
            const data = await response.json();
            setFormData({
                gstin: data.gstin || '',
                drug_licence_number: data.drug_licence_number || ''
            });
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        try {
            const response = await fetch('/api/pharmacy-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (response.ok) {
                setMessage('Settings saved successfully');
                setTimeout(() => setMessage(''), 3000);
            } else {
                const data = await response.json();
                setMessage(`Error: ${data.error}`);
            }
        } catch (error) {
            setMessage('Failed to save settings');
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center space-x-3 mb-6">
                <Settings className="text-blue-600" size={28} />
                <h2 className="text-2xl font-bold text-gray-800">Pharmacy Settings</h2>
            </div>

            <div className="bg-white rounded-xl shadow-md max-w-lg p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">GSTIN</label>
                        <input
                            type="text"
                            name="gstin"
                            maxLength="20"
                            className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.gstin}
                            onChange={handleInputChange}
                            placeholder="e.g. 22AAAAA0000A1Z5"
                        />
                        <p className="mt-1 text-xs text-gray-500">15-character GST Identification Number</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Drug Licence Number</label>
                        <input
                            type="text"
                            name="drug_licence_number"
                            maxLength="50"
                            className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.drug_licence_number}
                            onChange={handleInputChange}
                            placeholder="e.g. DL-123456"
                        />
                    </div>
                    {message && (
                        <div className={`p-3 rounded-lg text-sm ${message.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                            {message}
                        </div>
                    )}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2 disabled:opacity-50"
                        >
                            {saving ? <><Loader2 className="animate-spin mr-2" size={18} /> Saving...</> : <><Save size={18} className="mr-2" /> Save Settings</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
