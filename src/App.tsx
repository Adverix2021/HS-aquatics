import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ShopApp from './pages/ShopApp';
import PolicyPage from './app/policy/page';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import AdminProducts from './pages/AdminProducts';
import CategoryManager from './pages/CategoryManager';
import Analytics from './pages/Analytics';
import AdminCoupons from './pages/AdminCoupons';
import AdminSettings from './pages/AdminSettings';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Consumer-facing aquarium storefront */}
          <Route path="/" element={<ShopApp />} />
          <Route path="/cart" element={<ShopApp />} />
          <Route path="/checkout" element={<ShopApp />} />
          <Route path="/fish" element={<ShopApp />} />
          <Route path="/shrimps" element={<ShopApp />} />
          <Route path="/snails" element={<ShopApp />} />
          <Route path="/plants" element={<ShopApp />} />
          <Route path="/equipment" element={<ShopApp />} />
          <Route path="/merchandise" element={<ShopApp />} />
          <Route path="/shipping" element={<ShopApp />} />
          <Route path="/policy" element={<PolicyPage />} />
          <Route path="/policies" element={<PolicyPage />} />
          <Route path="/terms" element={<PolicyPage />} />
          <Route path="/privacy" element={<PolicyPage />} />
          <Route path="/shipping-policy" element={<PolicyPage />} />
          <Route path="/about-us" element={<ShopApp />} />
          <Route path="/product/:id" element={<ShopApp />} />

          {/* Secure Admin Authentication portal */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected internal administration portals */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute>
                <AdminOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute>
                <AdminProducts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute>
                <CategoryManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/coupons"
            element={
              <ProtectedRoute>
                <AdminCoupons />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute>
                <AdminSettings />
              </ProtectedRoute>
            }
          />

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
