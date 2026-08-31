import { AnimatePresence, motion } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import SiteFooter from "./components/SiteFooter/SiteFooter";
import SiteHeader from "./components/SiteHeader/SiteHeader";
import AccountPage from "./pages/AccountPage/AccountPage";
import HomePage from "./pages/HomePage/HomePage";
import VehicleDetailPage from "./pages/VehicleDetailPage/VehicleDetailPage";
import VehicleListPage from "./pages/VehicleListPage/VehicleListPage";

/**
 * Layout shell: header and footer render on every route, only the
 * middle changes. New pages (services, parts, about) plug in as
 * additional <Route> entries without touching this wrapper.
 *
 * `Routes` is pinned to a captured `location` (rather than reading it
 * live) so that during the exit half of the page transition it keeps
 * rendering the outgoing page's content instead of switching to the
 * new one mid animation, the standard pairing for AnimatePresence with
 * react-router.
 */
export default function App() {
  const location = useLocation();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/vehicles" element={<VehicleListPage />} />
              <Route path="/vehicles/:id" element={<VehicleDetailPage />} />
              <Route path="/account" element={<AccountPage />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <SiteFooter />
    </>
  );
}
