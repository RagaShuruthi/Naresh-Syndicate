import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import CataloguePage from './pages/CataloguePage';
import MachineDetailPage from './pages/MachineDetailPage';
import TrackingPage from './pages/TrackingPage';
import ContactPage from './pages/ContactPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ShowroomVisitModal from './components/ShowroomVisitModal';
import CartSidebar from './components/CartSidebar';
import { CartProvider } from './context/CartContext';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);
  return null;
}

function AppLayout() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [globalVisitModalOpen, setGlobalVisitModalOpen] = useState(false);

  return (
    <div className="app-container">
      {/* Show public header on non-admin routes */}
      {!isAdminRoute && (
        <Header onOpenShowroomModal={() => setGlobalVisitModalOpen(true)} />
      )}

      {/* Left Sidebar Enquiry Cart */}
      {!isAdminRoute && <CartSidebar />}

      {/* Main Content View */}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogue" element={<CataloguePage />} />
          <Route path="/machines" element={<CataloguePage />} />
          <Route path="/machines/:slug" element={<MachineDetailPage />} />
          <Route path="/contact" element={<ContactPage onOpenShowroomModal={() => setGlobalVisitModalOpen(true)} />} />
          <Route path="/track" element={<TrackingPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/*" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Show public footer on non-admin routes */}
      {!isAdminRoute && <Footer />}

      {/* Global Quick Visit Modal for header CTA */}
      <ShowroomVisitModal 
        isOpen={globalVisitModalOpen} 
        onClose={() => setGlobalVisitModalOpen(false)} 
      />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppLayout />
      </BrowserRouter>
    </CartProvider>
  );
}
