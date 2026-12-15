import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import ClicksChart from "../components/ClicksChart";
import {
  IconWhatsApp, IconForm, IconShop, IconGift,
  IconRefresh, IconChevronRight, IconCopy, IconSmartLink, IconMultilink,
} from "../components/icons";
import { getLinks, getAccountSummary, shortUrlFor } from "../services/links";
import { useAuthStore } from "../store/authStore";
import { useToast } from "../components/toast/ToastProvider";
import "../components/shared.css";
import "./Dashboard.css";

const last30Days = () => {
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
};

const STAT_CARDS = [
  { key: "link", label: "Link Clicks", bg: "rgb(232,245,242)", fg: "rgb(7,94,84)", Icon: IconWhatsApp, iconSize: 20, filled: true, enabled: true },
  { key: "smart", label: "Smart Link Clicks", bg: "rgb(239,246,255)", fg: "rgb(37,99,235)", Icon: IconSmartLink },
  { key: "form", label: "Form Clicks", bg: "rgb(243,240,255)", fg: "rgb(124,58,237)", Icon: IconForm },
  { key: "multilink", label: "Multilink Clicks", bg: "rgb(254,248,232)", fg: "rgb(154,99,18)", Icon: IconMultilink },
  { key: "shop", label: "Shops Orders", bg: "rgb(237,252,242)", fg: "rgb(13,124,66)", Icon: IconShop },
];

const CREATE_ACTIONS = [
  { key: "chat", Icon: IconWhatsApp, filled: true, bg: "rgb(232,245,242)", fg: "rgb(7,94,84)", title: "WhatsApp link", sub: "Branded short link with analytics & QR", enabled: true },
  { key: "smart", Icon: IconSmartLink, bg: "rgb(239,246,255)", fg: "rgb(37,99,235)", title: "Smart Link", sub: "Route clicks by hours, country & source", enabled: false },
  { key: "form", Icon: IconForm, bg: "rgb(243,240,255)", fg: "rgb(124,58,237)", title: "Form", sub: "Collect answers before the chat starts", enabled: false },
  { key: "multilink", Icon: IconMultilink, bg: "rgb(254,248,232)", fg: "rgb(154,99,18)", title: "Multilink page", sub: "All your links on one bio page", enabled: false },
  { key: "shop", Icon: IconShop, bg: "rgb(237,252,242)", fg: "rgb(13,124,66)", title: "Shop", sub: "Sell products, get orders on WhatsApp", enabled: false },
  { key: "free", Icon: IconGift, bg: "rgb(240,238,234)", fg: "rgb(107,101,96)", title: "Free Link", sub: "Random short link, no subscription", enabled: false },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const account = useAuthStore((s) => s.account);
  const [links, setLinks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(new Date());

  const load = () =>
    Promise.all([getLinks({ limit: 100 }), getAccountSummary()]).then(([linksRes, summaryRes]) => {
      setLinks(linksRes.data);
      setSummary(summaryRes.data);
      setUpdatedAt(new Date());
    });

  useEffect(() => {
    load().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const handleCopy = (slug, e) => {
    e.stopPropagation();
    e.preventDefault();
    navigator.clipboard.writeText(shortUrlFor(slug)).then(
      () => toast.success("Link copied to clipboard."),
      () => toast.error("Couldn't copy the link — copy it manually.")
    );
  };

  const totalClicks = summary?.totalClicks ?? links.reduce((sum, l) => sum + l.totalClicks, 0);
  const clicksChange = summary && summary.previousTotalClicks > 0
    ? Math.round(((summary.totalClicks - summary.previousTotalClicks) / summary.previousTotalClicks) * 1000) / 10
    : null;
  const topLinks = [...links].sort((a, b) => b.totalClicks - a.totalClicks).slice(0, 5);
  const clicksByDate = new Map((summary?.dailySeries || []).map((d) => [d.date, d.clicks]));
  const series = last30Days().map((date) => ({ date, clicks: clicksByDate.get(date) || 0 }));
  const statValues = { link: totalClicks, smart: 0, form: 0, multilink: 0, shop: 0 };

  const minutesAgo = Math.max(0, Math.round((Date.now() - updatedAt.getTime()) / 60000));
  const updatedLabel = minutesAgo === 0 ? "just now" : `${minutesAgo} minute${minutesAgo === 1 ? "" : "s"} ago`;

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <AppShell>
      <div className="dash-hero">
        <div className="dash-hero-glow" aria-hidden="true"></div>
        <div className="dash-hero-main">
          <p className="dash-hero-eyebrow">{greeting}</p>
          <h1 className="dash-hero-title">
            Welcome back, <em className="dash-name">{account?.name}</em> <span className="dash-wave">👋</span>
          </h1>
          <p className="dash-hero-sub">Here's how your WhatsApp links performed in the last 30 days</p>
        </div>
        <div className="dash-updated">
          <span title={updatedAt.toLocaleString()}>Updated {updatedLabel}</span>
          <button type="button" title="Refresh analytics" aria-label="Refresh analytics" className="dash-refresh-btn" onClick={handleRefresh} disabled={refreshing}>
            <span className={refreshing ? "spin" : ""}><IconRefresh size={14} /></span>
          </button>
        </div>
      </div>

      <div className="stat-grid dash-stat-grid">
        {STAT_CARDS.map((card) => {
          const handleOpen = () => (card.enabled ? navigate("/links") : toast.info("Full analytics isn't available yet — coming soon."));
          return (
            <div className={`dash-stat-card ${card.enabled ? "clickable" : ""}`} key={card.key} onClick={card.enabled ? handleOpen : undefined}>
              <div className="dash-stat-top">
                <div className="dash-stat-icon" style={{ background: card.bg, color: card.fg }}>
                  <card.Icon size={card.iconSize || 20} />
                </div>
                {card.key === "link" && clicksChange !== null && (
                  <span className={`an-change-pill ${clicksChange < 0 ? "down" : "up"}`} title="vs previous 30 days">
                    {clicksChange > 0 ? "+" : ""}{clicksChange}%
                  </span>
                )}
              </div>
              <div className="dash-stat-body">
                <div className="dash-stat-label">{card.label}</div>
                <div className="dash-stat-value tabular">{statValues[card.key]}</div>
              </div>
              <div className="dash-stat-foot">
                <a className="dash-view-details" href={card.enabled ? "/links" : `#${card.key}`} onClick={(e) => { e.preventDefault(); handleOpen(); }}>
                  View details <IconChevronRight size={14} />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dash-grid">
        <div className="panel dash-chart-panel">
          <div className="panel-head">
            <div>
              <p className="panel-title">Clicks Over Time</p>
              <p className="panel-sub">Across all published links &middot; Last 30 days</p>
            </div>
          </div>
          <div className="panel-body dash-chart-body">
            <ClicksChart series={series} />
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><p className="panel-title">Create</p></div>
          <div className="panel-body create-list">
            {CREATE_ACTIONS.map((a) => (
              <button
                key={a.key}
                type="button"
                className={`create-row ${a.enabled ? "" : "disabled"}`}
                onClick={() => (a.enabled ? navigate("/links/new") : toast.info(`${a.title} is coming soon.`))}
              >
                <span className="create-icon" style={{ background: a.bg, color: a.fg }}>
                  <a.Icon size={18} />
                </span>
                <span className="create-copy">
                  <span className="create-title">{a.title}</span>
                  <span className="create-sub">{a.sub}</span>
                </span>
                <span className="create-arrow">&rarr;</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="panel dash-table-panel">
        <div className="panel-head dash-table-head">
          <div>
            <p className="panel-title">Top Performing Links</p>
            <p className="panel-sub">All links by total clicks</p>
          </div>
        </div>
        {loading ? (
          <div className="spinner-wrap">Loading...</div>
        ) : topLinks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><IconWhatsApp size={22} /></div>
            <div className="empty-title">No links yet</div>
            <div className="empty-body">Create your first branded WhatsApp link.</div>
          </div>
        ) : (
          <div className="top-links-list">
            {topLinks.map((l, i) => {
              const maxClicks = topLinks[0]?.totalClicks || 1;
              const share = Math.max(4, Math.round((l.totalClicks / maxClicks) * 100));
              return (
                <div key={l.id} className="top-link-row" onClick={() => navigate(`/links/${l.id}`)}>
                  <span className={`top-link-rank rank-${i + 1}`}>{i + 1}</span>
                  <span className="top-link-icon"><IconWhatsApp size={17} /></span>
                  <div className="top-link-main">
                    <div className="top-link-name-row">
                      <span className="link-name">{l.name || l.slug}</span>
                      <span className="product-label">Chat link</span>
                    </div>
                    <button className="copy-url-btn" onClick={(e) => handleCopy(l.slug, e)} title="Copy link">
                      <span className="copy-url-text">{shortUrlFor(l.slug).replace(/^https?:\/\//, "")}</span>
                      <IconCopy size={13} />
                    </button>
                    <div className="top-link-bar"><span style={{ width: `${share}%` }}></span></div>
                  </div>
                  <div className="top-link-clicks">
                    <span className="num tabular">{l.totalClicks.toLocaleString()}</span>
                    <span className="top-link-clicks-label">clicks</span>
                  </div>
                  <button
                    type="button"
                    className="row-chevron-btn"
                    title="View analytics"
                    onClick={(e) => { e.stopPropagation(); navigate(`/links/analytics/${l.id}`); }}
                  >
                    <IconChevronRight size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </AppShell>
  );
};

export default Dashboard;
