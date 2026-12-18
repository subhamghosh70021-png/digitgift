import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';
import { Link, RouterProvider, useRouter } from './lib/router';
import { HomePage } from './pages/HomePage';
import { BirthdayPage } from './pages/BirthdayPage';
import { SharedGiftPage } from './pages/SharedGiftPage';
import { OccasionDemoPage } from './pages/OccasionDemoPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { MyGiftsPage } from './pages/MyGiftsPage';
import { StaticPage } from './pages/StaticPage';

function AppRoutes() {
  const { pathname } = useRouter();

  if (pathname === '/') return <HomePage />;
  if (pathname === '/birthday') return <BirthdayPage />;
  if (pathname.slice(0, 3).toLowerCase() === '/s/') {
    const giftId = pathname.slice(3).split('/')[0] || '';
    return <SharedGiftPage giftId={giftId} />;
  }
  if (pathname === '/girlfriend') return <OccasionDemoPage kind="girlfriend" />;
  if (pathname === '/friendship') return <OccasionDemoPage kind="friendship" />;
  if (pathname === '/anniversary') return <OccasionDemoPage kind="anniversary" />;
  if (pathname === '/surprise' || pathname === '/proposal') {
    return <OccasionDemoPage kind="proposal" />;
  }
  if (pathname === '/apology') return <OccasionDemoPage kind="apology" />;
  if (pathname === '/puzzle') return <OccasionDemoPage kind="puzzle" />;
  if (pathname === '/coming-soon') return <ComingSoonPage />;
  if (pathname === '/my-gifts') return <MyGiftsPage />;
  if (pathname === '/about-us') return <StaticPage page="about" />;
  if (pathname === '/contact') return <StaticPage page="contact" />;
  if (pathname === '/privacy-policy') return <StaticPage page="privacy" />;
  if (pathname === '/terms') return <StaticPage page="terms" />;
  if (pathname === '/refund-policy') return <StaticPage page="refunds" />;
  if (pathname === '/shipping-policy') return <StaticPage page="shipping" />;
  if (pathname === '/cookie-policy') return <StaticPage page="cookies" />;
  if (pathname === '/data-deletion') return <StaticPage page="data-deletion" />;

  return (
    <div className="om-dots flex min-h-screen items-center justify-center px-5 py-12">
      <div className="om-paper relative max-w-md rounded-2xl p-8 text-center">
        <span aria-hidden="true" className="om-tape -rotate-2" />
        <h1 className="font-display text-[30px] text-[#1A1A2E]">Page not found</h1>
        <p className="mt-2 text-[15px] text-[#4A4A6A]">
          That link doesn&apos;t match a page on OurMoments.
        </p>
        <Link to="/" className="om-btn mt-6">
          Back to home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </RouterProvider>
    </ErrorBoundary>
  );
}
