import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import ClicksChart from "../components/ClicksChart";
import { useToast } from "../components/toast/ToastProvider";
import { useAuthStore } from "../store/authStore";
import {
  IconRefresh, IconDownload, IconWhatsApp, IconSmartLink, IconForm, IconMultilink,
  IconShop, IconChevronRight, IconCopy, IconGlobe, IconFlag, IconMonitor,
  IconSmartphone, IconInstagram, IconFacebook, IconTwitter, IconLink, IconArchiveBox,
} from "../components/icons";
import { getAnalyticsOverview, shortUrlFor } from "../services/links";
import "../components/shared.css";
import "./Analytics.css";

const DEVICE_LABEL = { mobile: "Mobile", desktop: "Desktop", tablet: "Tablet" };

const SOURCE_STYLE = {
  instagram: { Icon: IconInstagram, bg: "rgb(253,235,243)", fg: "rgb(193,53,132)" },
  facebook: { Icon: IconFacebook, bg: "rgb(234,242,255)", fg: "rgb(24,119,242)" },
  twitter: { Icon: IconTwitter, bg: "rgb(224,242,254)", fg: "rgb(29,155,240)" },
  whatsapp: { Icon: IconWhatsApp, bg: "rgb(232,245,242)", fg: "rgb(7,94,84)" },
  Direct: { Icon: IconLink, bg: "rgb(240,238,234)", fg: "rgb(107,101,96)" },
};
const sourceStyle = (name) => SOURCE_STYLE[name?.toLowerCase?.()] || SOURCE_STYLE[name] || { Icon: IconGlobe, bg: "rgb(243,240,255)", fg: "rgb(124,58,237)" };

const PRODUCT_CARDS = [
  { key: "link", label: "Link Clicks", bg: "rgb(232,245,242)", fg: "rgb(7,94,84)", Icon: IconWhatsApp, href: "/links" },
  { key: "smart", label: "Smart Link Clicks", bg: "rgb(239,246,255)", fg: "rgb(37,99,235)", Icon: IconSmartLink, href: null },
  { key: "form", label: "Form Responses", bg: "rgb(243,240,255)", fg: "rgb(124,58,237)", Icon: IconForm, href: null },
  { key: "multilink", label: "Multilink Views", bg: "rgb(254,248,232)", fg: "rgb(154,99,18)", Icon: IconMultilink, href: null },
  { key: "shop", label: "Shop Views", bg: "rgb(237,252,242)", fg: "rgb(13,124,66)", Icon: IconShop, href: null },
];

const BreakdownList = ({ items, labelKey, Icon, color = "var(--color-brand)", emptyLabel = "data" }) => {
  const total = items.reduce((sum, i) => sum + i.totalClicks, 0) || 1;
  if (items.length === 0) {
    return <div className="an-empty"><Icon size={20} /><span>No {emptyLabel} yet for this period.</span></div>;
  }
  return (
    <div className="an-bars">
      {items.map((item) => {
        const pct = Math.round((item.totalClicks / total) * 100);
        return (
          <div className="an-bar-row" key={item[labelKey]}>
            <div className="an-bar-top">
              <span className="an-bar-label">{item[labelKey]}</span>
              <span className="an-bar-value">{item.totalClicks} <span className="an-bar-pct">{pct}%</span></span>
            </div>
            <div className="an-bar-track"><div className="an-bar-fill" style={{ width: `${pct}%`, background: color }}></div></div>
          </div>
        );
      })}
    </div>
  );
};

const Analytics = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const timezone = useAuthStore((s) => s.account?.timezone) || "UTC";
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(new Date());
  const [geoDimension, setGeoDimension] = useState("country");

  const load = () => getAnalyticsOverview({ days: 30 }).then((res) => {
    setData(res.data);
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
    navigator.clipboard.writeText(shortUrlFor(slug)).then(
      () => toast.success("Link copied to clipboard."),
      () => toast.error("Couldn't copy the link — copy it manually.")
    );
  };

  const handleExport = () => toast.info("CSV export isn't available yet — coming soon.");
  const notReady = () => toast.info("This product isn't available yet — coming soon.");

  const minutesAgo = Math.max(0, Math.round((Date.now() - updatedAt.getTime()) / 60000));
  const updatedLabel = minutesAgo === 0 ? "just now" : `${minutesAgo} minute${minutesAgo === 1 ? "" : "s"} ago`;

  const buildSeries = (series, daysAgoOffset) => {
    const byDate = new Map((series || []).map((d) => [d.date, d.clicks]));
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i - daysAgoOffset);
      const key = d.toISOString().slice(0, 10);
      days.push({ date: key, clicks: byDate.get(key) || 0 });
    }
    return days;
  };
  const chartSeries = data ? buildSeries(data.dailySeries, 0) : [];
  const previousChartSeries = data ? buildSeries(data.previousDailySeries, 30) : [];

  const productCounts = { link: data?.totalClicks ?? 0, smart: 0, form: 0, multilink: 0, shop: 0 };

  const clicksChange = data && data.previousTotalClicks > 0
    ? Math.round(((data.totalClicks - data.previousTotalClicks) / data.previousTotalClicks) * 1000) / 10
    : null;

  if (loading) {
    return (
      <AppShell>
        <div className="spinner-wrap">Loading analytics...</div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="page-head an-head">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-sub">Every click across your WhatsApp links</p>
        </div>
        <div className="an-head-actions">
          <span className="an-updated">Updated {updatedLabel}</span>
          <span className="an-tz" title="Dates and daily totals are calculated in this time zone">Times in {timezone}</span>
          <button className="btn-ghost" onClick={handleRefresh} disabled={refreshing}>
            <span className={refreshing ? "spin" : ""}><IconRefresh size={15} /></span> Refresh
          </button>
          <button className="btn-ghost" onClick={handleExport}><IconDownload size={15} /> Export CSV</button>
        </div>
      </div>

      <div className="an-archive-banner">
        <span className="an-archive-icon"><IconArchiveBox size={15} /></span>
        <p>
          <strong>Looking for archived links?</strong> Links you've unpublished and archived are kept in the Archive.
        </p>
        <a href="/archive" onClick={(e) => { e.preventDefault(); navigate("/archive"); }}>Open Archive &rarr;</a>
      </div>

      <div className="stat-grid an-stat-grid">
        {PRODUCT_CARDS.map((card) => (
          <div className={`dash-stat-card ${card.href ? "clickable" : ""}`} key={card.key} onClick={card.href ? () => navigate(card.href) : undefined}>
            <div className="dash-stat-top">
              <div className="dash-stat-icon" style={{ background: card.bg, color: card.fg }}><card.Icon size={20} /></div>
              {card.key === "link" && clicksChange !== null && (
                <span className={`an-change-pill ${clicksChange < 0 ? "down" : "up"}`} title="vs previous 30 days">
                  {clicksChange > 0 ? "+" : ""}{clicksChange}%
                </span>
              )}
            </div>
            <div className="dash-stat-body">
              <div className="dash-stat-label">{card.label}</div>
              <div className="dash-stat-value tabular">{productCounts[card.key]}</div>
            </div>
            <div className="dash-stat-foot">
              <a
                className="dash-view-details"
                href={card.href || "#"}
                onClick={(e) => { e.preventDefault(); card.href ? navigate(card.href) : notReady(); }}
              >
                {card.label.replace(/ (Clicks|Responses|Views)$/, "")} analytics <IconChevronRight size={14} />
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="panel an-chart-panel">
        <div className="panel-head">
          <div>
            <p className="panel-title">Clicks Over Time</p>
            <p className="panel-sub">Across all your links &middot; Last 30 days</p>
          </div>
        </div>
        <div className="panel-body dash-chart-body">
          <ClicksChart series={chartSeries} previousSeries={previousChartSeries} />
        </div>
      </div>

      <div className="panel an-table-panel">
        <div className="panel-head">
          <div>
            <p className="panel-title">Top 5 Performing Links</p>
            <p className="panel-sub">All links by clicks &middot; Last 30 days</p>
          </div>
        </div>
        {data.topLinks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><IconWhatsApp size={22} /></div>
            <div className="empty-title">No clicks yet</div>
            <div className="empty-body">Once your links start getting clicks, the top performers show up here.</div>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead><tr><th className="col-rank">#</th><th>Link</th><th>Product</th><th>Clicks</th><th className="col-chevron"></th></tr></thead>
              <tbody>
                {data.topLinks.map((l, i) => (
                  <tr key={l.id} className="clickable" onClick={() => navigate(`/links/${l.id}`)}>
                    <td><span className={`rank-num ${i === 0 ? "lead" : ""}`}>{String(i + 1).padStart(2, "0")}</span></td>
                    <td className="link-cell">
                      <div className="link-name">{l.name || l.slug}</div>
                      <button className="copy-url-btn" onClick={(e) => handleCopy(l.slug, e)} title="Copy link">
                        <span className="copy-url-text">{shortUrlFor(l.slug).replace(/^https?:\/\//, "")}</span>
                        <IconCopy size={13} />
                      </button>
                    </td>
                    <td><span className="product-label">Chat link</span></td>
                    <td className="num">{l.totalClicks.toLocaleString()}</td>
                    <td>
                      <button
                        type="button"
                        className="row-chevron-btn"
                        title="View analytics"
                        onClick={(e) => { e.stopPropagation(); navigate(`/links/analytics/${l.id}`); }}
                      >
                        <IconChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="an-breakdown-grid">
        <div className="panel">
          <div className="panel-head"><div><p className="panel-title">By Product</p><p className="panel-sub">Activity across products &middot; Last 30 days</p></div></div>
          <div className="panel-body an-product-list">
            {[
              { label: "Links", suffix: "clicks", value: data.totalClicks, href: "/links" },
              { label: "Smart Links", suffix: "clicks", value: 0, href: null },
              { label: "Forms", suffix: "responses", value: 0, href: null },
              { label: "Multilink", suffix: "views", value: 0, href: null },
              { label: "Shops", suffix: "views", value: 0, href: null },
            ].map((row) => (
              <div className="an-product-row" key={row.label}>
                <span>
                  {row.href ? (
                    <a href={row.href} onClick={(e) => { e.preventDefault(); navigate(row.href); }}>{row.label}</a>
                  ) : (
                    <span className="an-product-disabled">{row.label}</span>
                  )}
                  <span className="an-product-suffix"> &middot; {row.suffix}</span>
                </span>
                <strong className="tabular">{row.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head an-geo-head">
            <div>
              <p className="panel-title">{geoDimension === "country" ? "Top Countries" : "Top Cities"}</p>
              <p className="panel-sub">Where clicks come from .</p>
              <p className="panel-sub">Last 30 days</p>
            </div>
            <div className="an-geo-toggle" role="group" aria-label="Geography dimension">
              <button type="button" aria-pressed={geoDimension === "country"} className={geoDimension === "country" ? "active" : ""} onClick={() => setGeoDimension("country")}>Countries</button>
              <button type="button" aria-pressed={geoDimension === "city"} className={geoDimension === "city" ? "active" : ""} onClick={() => setGeoDimension("city")}>Cities</button>
            </div>
          </div>
          <div className="panel-body">
            {geoDimension === "country" ? (
              <BreakdownList items={data.byCountry} labelKey="country" Icon={IconFlag} color="rgb(14,116,144)" emptyLabel="country" />
            ) : (
              <BreakdownList items={data.byCity} labelKey="city" Icon={IconFlag} color="rgb(14,116,144)" emptyLabel="city" />
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><div><p className="panel-title">Traffic Sources</p><p className="panel-sub">Platforms sending clicks &middot; Last 30 days</p></div></div>
          <div className="panel-body">
            {data.bySource.length === 0 ? (
              <div className="an-empty"><IconGlobe size={20} /><span>No traffic data yet.</span></div>
            ) : (
              <div className="an-bars">
                {data.bySource.map((s) => {
                  const total = data.bySource.reduce((sum, i) => sum + i.totalClicks, 0) || 1;
                  const pct = Math.round((s.totalClicks / total) * 100);
                  const { Icon, fg } = sourceStyle(s.source);
                  return (
                    <div className="an-bar-row" key={`${s.source}:${s.medium || ""}`}>
                      <div className="an-bar-top">
                        <span className="an-bar-label"><Icon size={12} /> {s.source}{s.medium ? ` · ${s.medium}` : ""}</span>
                        <span className="an-bar-value">{s.totalClicks} <span className="an-bar-pct">{pct}%</span></span>
                      </div>
                      <div className="an-bar-track"><div className="an-bar-fill" style={{ width: `${pct}%`, background: fg }}></div></div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><div><p className="panel-title">Top Operating Systems</p><p className="panel-sub">What your audience browses with &middot; Last 30 days</p></div></div>
          <div className="panel-body"><BreakdownList items={data.byOs} labelKey="os" Icon={IconMonitor} color="rgb(154,99,18)" /></div>
        </div>

        <div className="panel">
          <div className="panel-head"><div><p className="panel-title">Top Devices</p><p className="panel-sub">What your audience browses with &middot; Last 30 days</p></div></div>
          <div className="panel-body">
            <BreakdownList
              items={data.byDevice.map((d) => ({ ...d, device: DEVICE_LABEL[d.device] || d.device }))}
              labelKey="device"
              Icon={IconSmartphone}
              color="rgb(13,124,66)"
            />
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><div><p className="panel-title">Top Browsers</p><p className="panel-sub">What your audience browses with &middot; Last 30 days</p></div></div>
          <div className="panel-body"><BreakdownList items={data.byBrowser} labelKey="browser" Icon={IconGlobe} color="rgb(124,58,237)" /></div>
        </div>
      </div>
    </AppShell>
  );
};

export default Analytics;
