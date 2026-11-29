import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { PrescriptionCheckerPage } from './pages/PrescriptionCheckerPage';
import { BloodReportPage } from './pages/BloodReportPage';
import { SystemSpecsPage } from './pages/SystemSpecsPage';
import { ContactPage } from './pages/ContactPage';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-background text-foreground antialiased selection:bg-mint selection:text-primary">
        <ScrollToTop />
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/prescription-checker" element={<PrescriptionCheckerPage />} />
            <Route path="/blood-report-analysis" element={<BloodReportPage />} />
            <Route path="/presentation" element={<SystemSpecsPage />} />
            <Route path="/system-specs" element={<SystemSpecsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
