import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useToast } from "./toast/ToastProvider";
import { logout as logoutRequest } from "../services/auth";
import GlobalSearch from "./GlobalSearch";
import ConfirmDialog from "./ConfirmDialog";
import ProductTour from "./ProductTour";
import {
  IconUser, IconChevronDown, IconSettings, IconCompass, IconLogout, IconPlus,
  IconGrid, IconChainLink, IconUsers, IconForm, IconShop,
  IconArchiveBox, IconCode, IconSmartLink, IconMultilink, IconBarChart, IconGlobe,
} from "./icons";
import "./AppShell.css";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", Icon: IconGrid, enabled: true },
  { to: "/links", label: "Links", Icon: IconChainLink, enabled: true },
  { to: "/smart-links", label: "Smart Links", Icon: IconSmartLink, enabled: false },
  { to: "/forms", label: "Forms", Icon: IconForm, enabled: false },
  { to: "/multilink", label: "Multilink", Icon: IconMultilink, enabled: false },
  { to: "/shops", label: "Shops", Icon: IconShop, enabled: false },
  { to: "/analytics", label: "Analytics", Icon: IconBarChart, enabled: true },
  { to: "/archive", label: "Archive", Icon: IconArchiveBox, enabled: true },
];

const AppShell = ({ children }) => {
  const navigate = useNavigate();
  const { account, refreshToken, logout } = useAuthStore();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleLogout = async () => {
    setShowLogoutConfirm(false);
    // Revoke the refresh token server-side so this session can't silently
    // renew itself after "signing out" — local state clears either way.
    try {
      await logoutRequest(refreshToken);
    } catch {
      // Best-effort: local logout still proceeds even if this fails.
    }
    logout();
    toast.info("Signed out.");
    navigate("/login");
  };

  const notReady = () => toast.info("This isn't available yet — coming soon.");

  const primaryNav = NAV_ITEMS.slice(0, 6);
  const insightsNav = NAV_ITEMS.slice(6);

  return (
    <div className="shell">
      <nav className="rail" aria-label="Primary">
        <a href="/dashboard" className="rail-brand" onClick={(e) => { e.preventDefault(); navigate("/dashboard"); }}>
          <span className="brand-badge">SL</span><span className="brand-name">SmartLink</span><span className="dim">| App</span>
        </a>

        {primaryNav.map(({ to, label, Icon, enabled }) =>
          enabled ? (
            <NavLink key={to} to={to} className={({ isActive }) => `rail-item ${isActive ? "active" : ""}`}>
              <Icon size={16} /> {label}
            </NavLink>
          ) : (
            <span key={to} className="rail-item disabled" title="Coming soon" onClick={notReady}>
              <Icon size={16} /> {label}
            </span>
          )
        )}

        <div className="rail-section-label">Insights</div>
        {insightsNav.map(({ to, label, Icon, enabled }) =>
          enabled ? (
            <NavLink key={to} to={to} className={({ isActive }) => `rail-item ${isActive ? "active" : ""}`}>
              <Icon size={16} /> {label}
            </NavLink>
          ) : (
            <span key={to} className="rail-item disabled" title="Coming soon" onClick={notReady}>
              <Icon size={16} /> {label}
            </span>
          )
        )}

        <div className="rail-divider"></div>
        <span className="rail-item disabled" title="Coming soon" onClick={notReady}>
          <IconCode size={16} /> AI and API
        </span>
        {account?.role === "SUPERADMIN" && (
          <>
            <NavLink to="/admin/users" className={({ isActive }) => `rail-item ${isActive ? "active" : ""}`}>
              <IconUsers size={16} /> Users
            </NavLink>
            <NavLink to="/admin/countries" className={({ isActive }) => `rail-item ${isActive ? "active" : ""}`}>
              <IconGlobe size={16} /> Countries
            </NavLink>
          </>
        )}

        <div className="rail-foot">
          <div className="rail-upsell">
            &copy; {new Date().getFullYear()} SmartLink, Inc.
          </div>
        </div>
      </nav>

      <div className="shell-main">
        <div className="shell-top">
          <div className="shell-row">
            <GlobalSearch />
            <div className="shell-actions">
              <button type="button" className="btn-create" onClick={() => navigate("/links/new")}>
                <IconPlus size={16} /> <span className="btn-create-label">Create</span>
              </button>
              <div className="acct-menu-anchor" ref={menuRef}>
                <button
                  type="button"
                  className="acct-trigger"
                  aria-expanded={menuOpen}
                  aria-haspopup="true"
                  aria-label="Account menu"
                  title="Account menu"
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <span className="acct-avatar"><IconUser size={16} /></span>
                  <span className={`acct-chevron ${menuOpen ? "open" : ""}`}><IconChevronDown /></span>
                </button>
                {menuOpen && (
                  <div className="acct-dd">
                    <div className="acct-dd-head">
                      <p className="acct-dd-email">{account?.email}</p>
                    </div>
                    <button type="button" className="acct-dd-item" onClick={() => { setMenuOpen(false); navigate("/settings"); }}>
                      <span className="acct-dd-icon"><IconSettings /></span> Settings
                    </button>
                    <button type="button" className="acct-dd-item" onClick={() => { setMenuOpen(false); setShowTour(true); }}>
                      <span className="acct-dd-icon"><IconCompass /></span> Product tour
                    </button>
                    <div className="acct-dd-divider"></div>
                    <button type="button" className="acct-dd-item danger" onClick={() => { setMenuOpen(false); setShowLogoutConfirm(true); }}>
                      <span className="acct-dd-icon"><IconLogout /></span> Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <main className="page">
          <div className="shell-row">{children}</div>
        </main>

        <footer className="shell-footer">
          <div className="shell-row shell-footer-row">
            <div className="shell-footer-copy">&copy; {new Date().getFullYear()} <strong>SmartLink, Inc. | App</strong>. Powering smarter conversions through WhatsApp.</div>
            <div className="shell-footer-links">
              <a href="/privacy" onClick={(e) => { e.preventDefault(); notReady(); }}>Privacy</a>
              <a href="/terms" onClick={(e) => { e.preventDefault(); notReady(); }}>Terms</a>
              <a href="/help" onClick={(e) => { e.preventDefault(); notReady(); }}>Help</a>
            </div>
          </div>
        </footer>
      </div>

      {showLogoutConfirm && (
        <ConfirmDialog
          title="Sign out?"
          body="You'll need to sign in again to access your links and settings."
          confirmLabel="Sign out"
          tone="danger"
          onClose={() => setShowLogoutConfirm(false)}
          onConfirm={handleLogout}
        />
      )}

      {showTour && <ProductTour onClose={() => setShowTour(false)} />}
    </div>
  );
};

export default AppShell;
