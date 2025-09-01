import React, { useEffect, useContext, lazy, Suspense } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { ServiceProvider, ServiceContext } from './context/ServiceContext';
import { ThemeProvider } from './context/ThemeContext';
import BottomNavBar from './components/BottomNavBar';
import HelmetManager from './components/HelmetManager';
import WhatsAppButton from './components/WhatsAppButton';
import AdminLayout from './pages/admin/AdminLayout';
import AdminRoute from './components/AdminRoute';

const { HashRouter, Routes, Route, Outlet, useLocation } = ReactRouterDOM as any;

// Lazy-loaded page components
const HomePage = lazy(() => import('./pages/HomePage'));
const ServicePage = lazy(() => import('./pages/ServicePage'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const PaymentPage = lazy(() => import('./pages/PaymentPage'));
const PaymentSuccessPage = lazy(() => import('./pages/PaymentSuccessPage'));
const PaymentFailedPage = lazy(() => import('./pages/PaymentFailedPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const UpdatePasswordPage = lazy(() => import('./pages/UpdatePasswordPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(module => ({ default: module.ProfilePage })));
const AllServicesPage = lazy(() => import('./pages/AllServicesPage'));
const SearchResultsPage = lazy(() => import('./pages/SearchResultsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const LatestJobsPage = lazy(() => import('./pages/LatestJobsPage'));
const AdmitCardPage = lazy(() => import('./pages/AdmitCardPage'));
const AnswerKeyPage = lazy(() => import('./pages/AnswerKeyPage'));
const ResultPage = lazy(() => import('./pages/ResultPage'));
const PostDetailPage = lazy(() => import('./pages/PostDetailPage'));

// Lazy-loaded admin components
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminServicesPage = lazy(() => import('./pages/admin/AdminServicesPage'));
const AdminBookingsPage = lazy(() => import('./pages/admin/AdminBookingsPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));
const AdminPromoBannerPage = lazy(() => import('./pages/admin/AdminPromoBannerPage'));
const AdminNotificationsPage = lazy(() => import('./pages/admin/AdminNotificationsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminPaymentGatewaysPage = lazy(() => import('./pages/admin/AdminPaymentGatewaysPage'));
const AdminReviewsPage = lazy(() => import('./pages/admin/AdminReviewsPage'));
const AdminIncomePage = lazy(() => import('./pages/admin/AdminIncomePage'));
const AdminTransactionsPage = lazy(() => import('./pages/admin/AdminTransactionsPage'));
const AdminAudioSettingsPage = lazy(() => import('./pages/admin/AdminAudioSettingsPage'));
const AdminMessagesPage = lazy(() => import('./pages/admin/AdminMessagesPage'));
const AdminCouponsPage = lazy(() => import('./pages/admin/AdminCouponsPage'));
const AdminPostsPage = lazy(() => import('./pages/admin/AdminPostsPage'));
const AdminPostFormPage = lazy(() => import('./pages/admin/AdminPostFormPage'));


// A new layout for all public-facing pages
const SiteLayout = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-900 font-sans">
            <Header />
            <main className="flex-grow container mx-auto max-w-7xl px-4 pt-8 pb-24 md:pb-1">
                <Outlet />
            </main>
            <Footer />
            <BottomNavBar />
            <WhatsAppButton />
        </div>
    );
};

const LoaderHandler = () => {
    const { loading } = useContext(ServiceContext);

    useEffect(() => {
        const loaderWrapper = document.getElementById('page-loader-wrapper');
        if (!loaderWrapper) return;

        if (loading) {
            loaderWrapper.classList.remove('fade-out');
            loaderWrapper.style.display = 'flex';
        } else {
            loaderWrapper.classList.add('fade-out');
            const timer = setTimeout(() => {
                loaderWrapper.style.display = 'none';
            }, 500); // Must match CSS transition duration

            return () => clearTimeout(timer);
        }
    }, [loading]);

    return null; // This component does not render anything
};

const SuspenseLoader = () => (
    <div className="flex justify-center items-center h-screen bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-cyan-500"></div>
    </div>
);


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ServiceProvider>
          <HelmetManager />
          <LoaderHandler />
          <HashRouter>
            <Suspense fallback={<SuspenseLoader />}>
              <Routes>
                {/* Public Routes with standard layout */}
                <Route element={<SiteLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/update-password" element={<UpdatePasswordPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/service/:serviceId" element={<ServicePage />} />
                    <Route path="/services" element={<AllServicesPage />} />
                    <Route path="/search" element={<SearchResultsPage />} />
                    <Route path="/latest-jobs" element={<LatestJobsPage />} />
                    <Route path="/latest-jobs/:postId" element={<PostDetailPage />} />
                    <Route path="/admit-cards" element={<AdmitCardPage />} />
                    <Route path="/answer-keys" element={<AnswerKeyPage />} />
                    <Route path="/results" element={<ResultPage />} />
                    <Route 
                      path="/booking/:serviceId" 
                      element={<ProtectedRoute><BookingPage /></ProtectedRoute>} 
                    />
                    <Route 
                      path="/payment" 
                      element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} 
                    />
                     <Route 
                      path="/booking-confirmed" 
                      element={<ProtectedRoute><PaymentSuccessPage /></ProtectedRoute>} 
                    />
                     <Route 
                      path="/payment-failed" 
                      element={<ProtectedRoute><PaymentFailedPage /></ProtectedRoute>} 
                    />
                    <Route 
                      path="/profile" 
                      element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} 
                    />
                </Route>

                {/* Admin Routes with their own full-screen layout */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="income" element={<AdminIncomePage />} />
                  <Route path="transactions" element={<AdminTransactionsPage />} />
                  <Route path="services" element={<AdminServicesPage />} />
                  <Route path="promo-banner" element={<AdminPromoBannerPage />} />
                  <Route path="bookings" element={<AdminBookingsPage />} />
                  <Route path="messages" element={<AdminMessagesPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="reviews" element={<AdminReviewsPage />} />
                  <Route path="coupons" element={<AdminCouponsPage />} />
                  <Route path="posts" element={<AdminPostsPage />} />
                  <Route path="posts/new" element={<AdminPostFormPage />} />
                  <Route path="posts/edit/:postId" element={<AdminPostFormPage />} />
                  <Route path="notifications" element={<AdminNotificationsPage />} />
                  <Route path="payment-gateways" element={<AdminPaymentGatewaysPage />} />
                  <Route path="audio-settings" element={<AdminAudioSettingsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
              </Routes>
            </Suspense>
          </HashRouter>
        </ServiceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
