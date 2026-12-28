import { Suspense, lazy, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AdminProvider } from './context/AdminContext';
import { RbacProvider } from './context/RbacContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { GlobalModals } from './components/Modals';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { SeoHead } from './components/SeoHead';
import { HomePage } from './pages/HomePage';
import { PackagesPage } from './pages/PackagesPage';
import { ServicesPage } from './pages/ServicesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { DownloadPage } from './pages/DownloadPage';
import { AuthPage } from './pages/AuthPage';
import { CustomerProfilePage } from './pages/CustomerProfilePage';
import { CrmDetailPage } from './pages/CrmDetailPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';
const AdminLayout = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const CrmWorkspacePage = lazy(() =>
  import('./pages/crm/CrmWorkspacePage').then((m) => ({ default: m.CrmWorkspacePage })),
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF8FF] text-xs font-bold text-[#5B21B6]">
      Loading workspace...
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function EnforceTenDigitPhones() {
  useEffect(() => {
    const isPhoneInput = (el: HTMLInputElement): boolean => {
      if (el.type === 'tel') return true;
      if (el.type !== 'text' && el.type !== 'number') return false;
      const placeholder = (el.placeholder || '').toLowerCase();
      const aria = (el.getAttribute('aria-label') || '').toLowerCase();
      const name = (el.name || '').toLowerCase();
      const id = (el.id || '').toLowerCase();
      const labelText = (
        el.closest('div')?.querySelector('label')?.textContent || ''
      ).toLowerCase();
      const combined = `${placeholder} ${aria} ${name} ${id} ${labelText}`;
      if (/search|filter|email|driver|vehicle|hub|address|emergency|alt/.test(combined) && !/mobile|phone/.test(labelText)) {
        return false;
      }
      if (/customer|name|&|\//.test(labelText)) {
        return false;
      }
      if (placeholder.includes('search')) return false;
      return /\b(phone|mobile|whatsapp)\b|10-digit/.test(combined);
    };

    const handleInput = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement) || !isPhoneInput(target)) return;
      const digitsOnly = target.value.replace(/\D/g, '').slice(0, 10);
      if (target.maxLength !== 10 && target.type !== 'number') {
        target.maxLength = 10;
      }
      if (target.value !== digitsOnly) {
        target.value = digitsOnly;
      }
    };

    document.addEventListener('input', handleInput, true);
    return () => document.removeEventListener('input', handleInput, true);
  }, []);

  return null;
}

function EnforceCleanNumberInputs() {
  useEffect(() => {
    const handleInput = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement) || target.type !== 'number') return;

      if (target.value === '') {
        target.dataset.emptyNum = '1';
        queueMicrotask(() => {
          if (
            document.activeElement === target &&
            target.dataset.emptyNum === '1' &&
            target.value === '0'
          ) {
            target.value = '';
          }
        });
      } else {
        delete target.dataset.emptyNum;
        if (/^0+\d/.test(target.value)) {
          target.value = target.value.replace(/^0+(?=\d)/, '');
        }
      }
    };

    const handleBlur = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement) || target.type !== 'number') return;
      delete target.dataset.emptyNum;
      if (target.value === '') {
        target.value = '0';
      }
    };

    document.addEventListener('input', handleInput, true);
    document.addEventListener('blur', handleBlur, true);
    return () => {
      document.removeEventListener('input', handleInput, true);
      document.removeEventListener('blur', handleBlur, true);
    };
  }, []);

  return null;
}

const STANDALONE_CRM_ROUTES = [
  '/catering-crm',
  '/hostel-crm',
  '/hotel-crm',
  // '/karampodi-crm',
  // '/karam-podi-crm',
  '/picklesales-crm',
  '/pickle-sales-crm',
  '/pickles-sales-crm',
  '/lunchboxes-crm',
  '/lunch-boxes-crm',
  '/lunch-box-crm',
  '/tiffin-crm',
  '/cloud-kitchen-crm',
  '/bakery-canteen-crm',
  '/bakery-crm',
  '/canteens-crm',
  '/canteen-crm',
];

function AppContent() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const isCrmRoute =
    pathname.startsWith('/app') ||
    STANDALONE_CRM_ROUTES.some((r) => pathname === r || pathname.startsWith(r + '/'));

  if (isAdminRoute) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/admin/*" element={<AdminLayout />} />
          <Route path="/admin" element={<AdminLayout />} />
        </Routes>
      </Suspense>
    );
  }

  if (isCrmRoute) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          {/* Dedicated Standalone CRM URLs */}
          <Route path="/catering-crm" element={<CrmWorkspacePage fixedCrmId="catering-crm" />} />
          <Route path="/hostel-crm" element={<CrmWorkspacePage fixedCrmId="hostel-crm" />} />
          <Route path="/hotel-crm" element={<CrmWorkspacePage fixedCrmId="hotel-crm" />} />
          {/* <Route path="/karampodi-crm" element={<CrmWorkspacePage fixedCrmId="karam-podi-crm" />} /> */}
          {/* <Route path="/karam-podi-crm" element={<CrmWorkspacePage fixedCrmId="karam-podi-crm" />} /> */}
          <Route path="/picklesales-crm" element={<CrmWorkspacePage fixedCrmId="pickles-sales-crm" />} />
          <Route path="/pickle-sales-crm" element={<CrmWorkspacePage fixedCrmId="pickles-sales-crm" />} />
          <Route path="/pickles-sales-crm" element={<CrmWorkspacePage fixedCrmId="pickles-sales-crm" />} />
          <Route path="/lunchboxes-crm" element={<CrmWorkspacePage fixedCrmId="lunch-box-crm" />} />
          <Route path="/lunch-boxes-crm" element={<CrmWorkspacePage fixedCrmId="lunch-box-crm" />} />
          <Route path="/lunch-box-crm" element={<CrmWorkspacePage fixedCrmId="lunch-box-crm" />} />
          <Route path="/tiffin-crm" element={<CrmWorkspacePage fixedCrmId="lunch-box-crm" />} />
          <Route path="/cloud-kitchen-crm" element={<CrmWorkspacePage fixedCrmId="cloud-kitchen-crm" />} />
          <Route path="/bakery-canteen-crm" element={<CrmWorkspacePage fixedCrmId="bakery-canteen-crm" />} />
          <Route path="/bakery-crm" element={<CrmWorkspacePage fixedCrmId="bakery-canteen-crm" />} />
          <Route path="/canteens-crm" element={<CrmWorkspacePage fixedCrmId="bakery-canteen-crm" />} />
          <Route path="/canteen-crm" element={<CrmWorkspacePage fixedCrmId="bakery-canteen-crm" />} />

          {/* Generic & Legacy /app routes */}
          <Route path="/app/:crmId" element={<CrmWorkspacePage />} />
          <Route path="/app" element={<CrmWorkspacePage />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#5B21B6] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/crms/:crmId" element={<CrmDetailPage />} />
          <Route path="/packages" element={<PackagesPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />
          <Route path="/profile" element={<CustomerProfilePage initialSection="overview" />} />
          <Route path="/profile/plans" element={<CustomerProfilePage initialSection="plans" />} />
          <Route path="/profile/tickets" element={<CustomerProfilePage initialSection="tickets" />} />
          <Route path="/profile/console" element={<CustomerProfilePage initialSection="console" />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/download" element={<DownloadPage />} />
          <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <GlobalModals />
      <FloatingWhatsApp />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppProvider>
          <AdminProvider>
            <RbacProvider>
              <ScrollToTop />
              <EnforceTenDigitPhones />
              <EnforceCleanNumberInputs />
              <SeoHead />
              <AppContent />
            </RbacProvider>
          </AdminProvider>
        </AppProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
