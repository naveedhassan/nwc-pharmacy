import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import InventoryAdjustments from './pages/InventoryAdjustments';
import Billing from './pages/Billing';
import Invoices from './pages/Invoices';
import PurchaseOrders from './pages/PurchaseOrders';
import Products from './pages/Products';
import PharmacySettings from './pages/PharmacySettings';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/login" element={<Login />} />

                    <Route path="/" element={
                        <PrivateRoute>
                            <Layout />
                        </PrivateRoute>
                    }>
                        <Route index element={<Dashboard />} />
                        {/* Placeholders for other routes */}
                        <Route path="inventory" element={<Inventory />} />
                        <Route path="inventory/adjustments" element={<InventoryAdjustments />} />
                        <Route path="billing" element={<Billing />} />
                        <Route path="invoices" element={<Invoices />} />
                        <Route path="invoices" element={<Invoices />} />
                        <Route path="purchase-orders" element={<PurchaseOrders />} />
                        <Route path="products" element={<Products />} />
                        <Route path="settings" element={<PharmacySettings />} />
                    </Route>
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
