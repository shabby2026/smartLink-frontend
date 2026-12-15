import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import ClicksChart from "../components/ClicksChart";
import { useToast } from "../components/toast/ToastProvider";
import {
  IconChevronLeft, IconChevronRight, IconCopy, IconRefresh, IconDownload, IconWhatsApp,
  IconQr, IconClock, IconGlobe, IconDevice, IconCalendar, IconInstagram, IconFacebook,
  IconTwitter, IconMonitor, IconSmartphone, IconTabletDevice, IconFlag, IconLink,
} from "../components/icons";
import { getLinkById, getLinkAnalytics, getRecentClicks, shortUrlFor } from "../services/links";
import Banner from "../components/Banner";
import "../components/shared.css";
import "./LinkAnalytics.css";

const DEVICE_LABEL = { mobile: "Mobile", desktop: "Desktop", tablet: "Tablet" };

const DEVICE_ICON = { mobile: IconSmartphone, desktop: IconMonitor, tablet: IconTabletDevice };

const SOURCE_STYLE = {
  instagram: { Icon: IconInstagram, bg: "rgb(253,235,243)", fg: "rgb(193,53,132)" },
  facebook: { Icon: IconFacebook, bg: "rgb(234,242,255)", fg: "rgb(24,119,242)" },
  twitter: { Icon: IconTwitter, bg: "rgb(224,242,254)", fg: "rgb(29,155,240)" },
  x: { Icon: IconTwitter, bg: "rgb(224,242,254)", fg: "rgb(29,155,240)" },
  whatsapp: { Icon: IconWhatsApp, bg: "rgb(232,245,242)", fg: "rgb(7,94,84)" },
  Direct: { Icon: IconLink, bg: "rgb(240,238,234)", fg: "rgb(107,101,96)" },
};
const sourceStyle = (name) => SOURCE_STYLE[name.toLowerCase?.()] || SOURCE_STYLE[name] || { Icon: IconGlobe, bg: "rgb(243,240,255)", fg: "rgb(124,58,237)" };

const tally = (items, key) => {
  const counts = new Map();
  for (const item of items) {
    const value = item[key] || "Unknown";
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
};

const EmptyBlock = ({ Icon, title, body }) => (
  <div className="la-empty">
    <span className="la-empty-icon"><Icon size={22} /></span>
    <h3 className="la-empty-title">{title}</h3>
    <p className="la-empty-body">{body}</p>
  </div>
);

const LinkAnalytics = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [link, setLink] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [allClicks, setAllClicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(new Date());
  const [error, setError] = useState("");

  const CLICKS_PAGE_SIZE = 10;
  const [clickRows, setClickRows] = useState([]);
  const [clickPagination, setClickPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [clickRowsLoading, setClickRowsLoading] = useState(true);

  const loadClickRows = useCallback(async (page = 1) => {
    setClickRowsLoading(true);
    try {
      const res = await getRecentClicks(id, { page, limit: CLICKS_PAGE_SIZE });
      setClickRows(res.data);
      setClickPagination(res.pagination);
    } catch {
      // Breakdown panels above already surface a load error banner.
    } finally {
      setClickRowsLoading(false);
    }
  }, [id]);

  const load = useCallback(async () => {
    setError("");
    try {
      const [linkRes, analyticsRes, clicksRes] = await Promise.all([
        getLinkById(id),
        getLinkAnalytics(id),
        getRecentClicks(id, { limit: 200 }),
      ]);
      setLink(linkRes.data);
      setAnalytics(analyticsRes.data);
      setAllClicks(clicksRes.data);
      setUpdatedAt(new Date());
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load analytics.");
    }
  }, [id]);

  useEffect(() => {
    load().finally(() => setLoading(false));
    loadClickRows(1);
  }, [load, loadClickRows]);

  const handleClickRowsPage = (page) => loadClickRows(page);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([load(), loadClickRows(clickPagination.page)]);
    } finally {
      setRefreshing(false);
    }
  };

  const handleCopy = () => {
    if (!link) return;
    navigator.clipboard.writeText(shortUrlFor(link.slug)).then(
      () => toast.success("Link copied to clipboard."),
      () => toast.error("Couldn't copy the link — copy it manually.")
    );
  };

  const handleExport = () => toast.info("CSV export isn't available yet — coming soon.");

  if (loading) {
    return (
      <AppShell>
        <div className="spinner-wrap">Loading analytics...</div>
      </AppShell>
    );
  }

  if (!link || !analytics) {
    return (
      <AppShell>
        <Banner type="error">{error || "Link not found."}</Banner>
      </AppShell>
    );
  }

  const osBreakdown = tally(allClicks, "os");
  const deviceBreakdown = tally(allClicks, "deviceType").map(([k, v]) => [DEVICE_LABEL[k] || k, v]);
  const browserBreakdown = tally(allClicks, "browser");
  const qrCount = allClicks.filter((c) => c.isQrScan).length;
  const directCount = allClicks.length - qrCount;
  const totalForSplit = allClicks.length || 1;
  const avgClicksPerDay = Math.round((analytics.totalClicks / 30) * 10) / 10;

  const bestDay = analytics.dailySeries?.length
    ? [...analytics.dailySeries].sort((a, b) => b.clicks - a.clicks)[0]
    : null;
  const bestDayLabel = bestDay && bestDay.clicks > 0
    ? new Date(bestDay.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : "—";

  const chartSeries = (() => {
    const byDate = new Map((analytics.dailySeries || []).map((d) => [d.date, d.clicks]));
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ date: key, clicks: byDate.get(key) || 0 });
    }
    return days;
  })();

  const minutesAgo = Math.max(0, Math.round((Date.now() - updatedAt.getTime()) / 60000));
  const updatedLabel = minutesAgo === 0 ? "just now" : `${minutesAgo} minute${minutesAgo === 1 ? "" : "s"} ago`;
  const shortUrl = shortUrlFor(link.slug).replace(/^https?:\/\//, "");

  return (
    <AppShell>
      <div className="crumb" onClick={() => navigate(`/links/${id}`)}><IconChevronLeft size={14} /> Back to link</div>
      <div className="page-head la-head">
        <div>
          <h1 className="page-title ld-title">{link.name || link.slug}</h1>
          <p className="page-sub ld-sub">
            <button className="copy-url-btn" onClick={handleCopy} title="Copy link">
              <span className="copy-url-text">{shortUrl}</span>
              <IconCopy size={13} />
            </button>
            <span>&middot; Chat link</span>
          </p>
        </div>
        <div className="la-head-actions">
          <span className="la-updated" title={updatedAt.toLocaleString()}>Updated {updatedLabel}</span>
          <div className="la-range-pill"><IconCalendar size={15} /> Last 30 days</div>
          <button className="btn-ghost" onClick={handleRefresh} disabled={refreshing}>
            <span className={refreshing ? "spin" : ""}><IconRefresh size={15} /></span> Refresh
          </button>
          <button className="btn-ghost" onClick={handleExport}><IconDownload size={15} /> Export CSV</button>
        </div>
      </div>

      {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}

      <dl className="la-summary-bar">
        <div className="la-summary-item">
          <dt>Status</dt>
          <dd>
            {link.status === "ACTIVE" ? (
              <span className="pill published"><span className="dot"></span>Published</span>
            ) : (
              <span className="pill archived">Archived</span>
            )}
          </dd>
        </div>
        <div className="la-summary-item">
          <dt>Type</dt>
          <dd>Chat</dd>
        </div>
        <div className="la-summary-item">
          <dt>WhatsApp</dt>
          <dd>{link.destinationNumber}</dd>
        </div>
        <div className="la-summary-item">
          <dt>Created</dt>
          <dd>{new Date(link.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</dd>
        </div>
      </dl>

      <div className="stat-grid la-stat-grid">
        <div className="dash-stat-card">
          <div className="dash-stat-top"><div className="dash-stat-icon" style={{ background: "rgb(232,245,242)", color: "rgb(7,94,84)" }}><IconWhatsApp size={20} /></div></div>
          <div className="dash-stat-body">
            <div className="dash-stat-label">Total Clicks</div>
            <div className="dash-stat-value tabular">{analytics.totalClicks}</div>
          </div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-top"><div className="dash-stat-icon" style={{ background: "rgb(239,246,255)", color: "rgb(37,99,235)" }}><IconQr size={20} /></div></div>
          <div className="dash-stat-body">
            <div className="dash-stat-label">QR Code Scans</div>
            <div className="dash-stat-value tabular">{analytics.qrScans}</div>
          </div>
          <div className="dash-stat-foot">
            <span className="stat-foot-sm">{analytics.totalClicks ? Math.round((analytics.qrScans / analytics.totalClicks) * 100) : 0}% of all clicks</span>
          </div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-top"><div className="dash-stat-icon" style={{ background: "rgb(243,240,255)", color: "rgb(124,58,237)" }}><IconCalendar size={20} /></div></div>
          <div className="dash-stat-body">
            <div className="dash-stat-label">Avg. Clicks per Day</div>
            <div className="dash-stat-value tabular">{avgClicksPerDay}</div>
          </div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-top"><div className="dash-stat-icon" style={{ background: "rgb(254,248,232)", color: "rgb(154,99,18)" }}><IconClock size={20} /></div></div>
          <div className="dash-stat-body">
            <div className="dash-stat-label">Best Day</div>
            <div className="dash-stat-value tabular">{bestDayLabel}</div>
          </div>
        </div>
      </div>

      <div className="panel la-chart-panel">
        <div className="panel-head">
          <div>
            <p className="panel-title">Clicks Over Time</p>
            <p className="panel-sub">{shortUrl} &middot; Last 30 days</p>
          </div>
        </div>
        <div className="panel-body dash-chart-body">
          <ClicksChart series={chartSeries} />
        </div>
      </div>

      <div className="la-breakdown-grid">
        <div className="panel la-breakdown-panel">
          <div className="panel-head">
            <span className="la-panel-icon" style={{ background: "rgb(224,242,254)", color: "rgb(14,116,144)" }}><IconFlag size={15} /></span>
            <div>
              <p className="panel-title">Top Countries</p>
              <p className="panel-sub">Where clicks come from &middot; Last 30 days</p>
            </div>
          </div>
          <div className="panel-body">
            {analytics.byCountry?.length > 0 ? (
              analytics.byCountry.map((c) => (
                <div className="la-row" key={c.country}>
                  <span className="la-row-icon la-row-icon-flag">{c.country !== "Unknown" ? c.country : <IconGlobe size={14} />}</span>
                  <div className="la-row-main">
                    <div className="la-row-top"><span className="la-row-label">{c.country}</span><span className="la-row-value">{c.totalClicks} &middot; {Math.round((c.totalClicks / analytics.totalClicks) * 100)}%</span></div>
                    <span className="bt"><span style={{ width: `${Math.round((c.totalClicks / analytics.totalClicks) * 100)}%`, background: "rgb(14,116,144)" }}></span></span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyBlock Icon={IconGlobe} title="No location data yet" body="Locations appear here once there's activity in the selected period." />
            )}
          </div>
        </div>

        <div className="panel la-breakdown-panel">
          <div className="panel-head">
            <span className="la-panel-icon" style={{ background: "rgb(243,240,255)", color: "rgb(124,58,237)" }}><IconGlobe size={15} /></span>
            <div>
              <p className="panel-title">Traffic Sources</p>
              <p className="panel-sub">UTM source on the short link &middot; Last 30 days</p>
            </div>
          </div>
          <div className="panel-body">
            {analytics.bySource?.length > 0 ? (
              analytics.bySource.map((s) => {
                const { Icon, bg, fg } = sourceStyle(s.source);
                const pct = Math.round((s.totalClicks / analytics.totalClicks) * 100);
                return (
                  <div className="la-row" key={`${s.source}:${s.medium || ""}`}>
                    <span className="la-row-icon" style={{ background: bg, color: fg }}><Icon size={14} /></span>
                    <div className="la-row-main">
                      <div className="la-row-top">
                        <span className="la-row-label">{s.source}{s.medium ? <span className="la-row-medium"> &middot; {s.medium}</span> : null}</span>
                        <span className="la-row-value">{s.totalClicks} &middot; {pct}%</span>
                      </div>
                      <span className="bt"><span style={{ width: `${pct}%`, background: fg }}></span></span>
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyBlock Icon={IconGlobe} title="No traffic data yet" body="Add ?utm_source=instagram (or any source) to your short link to see where clicks come from." />
            )}
          </div>
        </div>

        <div className="panel la-breakdown-panel">
          <div className="panel-head">
            <span className="la-panel-icon" style={{ background: "rgb(239,246,255)", color: "rgb(37,99,235)" }}><IconQr size={15} /></span>
            <div>
              <p className="panel-title">Direct vs QR Scans</p>
              <p className="panel-sub">How visitors reach this link &middot; Last 30 days</p>
            </div>
          </div>
          <div className="panel-body">
            {allClicks.length > 0 ? (
              <>
                <div className="la-row">
                  <span className="la-row-icon" style={{ background: "rgb(232,245,242)", color: "rgb(7,94,84)" }}><IconLink size={14} /></span>
                  <div className="la-row-main">
                    <div className="la-row-top"><span className="la-row-label">Direct taps</span><span className="la-row-value">{directCount} &middot; {Math.round((directCount / totalForSplit) * 100)}%</span></div>
                    <span className="bt"><span style={{ width: `${Math.round((directCount / totalForSplit) * 100)}%` }}></span></span>
                  </div>
                </div>
                <div className="la-row">
                  <span className="la-row-icon" style={{ background: "rgb(239,246,255)", color: "rgb(37,99,235)" }}><IconQr size={14} /></span>
                  <div className="la-row-main">
                    <div className="la-row-top"><span className="la-row-label">QR scans</span><span className="la-row-value">{qrCount} &middot; {Math.round((qrCount / totalForSplit) * 100)}%</span></div>
                    <span className="bt"><span style={{ width: `${Math.round((qrCount / totalForSplit) * 100)}%`, background: "rgb(37,99,235)" }}></span></span>
                  </div>
                </div>
              </>
            ) : (
              <EmptyBlock Icon={IconQr} title="No scans yet" body="Direct vs QR split appears once there's activity in the selected period." />
            )}
          </div>
        </div>

        <div className="panel la-breakdown-panel">
          <div className="panel-head">
            <span className="la-panel-icon" style={{ background: "rgb(254,248,232)", color: "rgb(154,99,18)" }}><IconMonitor size={15} /></span>
            <div>
              <p className="panel-title">Top Operating Systems</p>
              <p className="panel-sub">What your audience browses with &middot; Last 30 days</p>
            </div>
          </div>
          <div className="panel-body">
            {osBreakdown.length > 0 ? (
              osBreakdown.map(([name, count]) => (
                <div className="la-row" key={name}>
                  <span className="la-row-icon" style={{ background: "rgb(254,248,232)", color: "rgb(154,99,18)" }}><IconMonitor size={14} /></span>
                  <div className="la-row-main">
                    <div className="la-row-top"><span className="la-row-label">{name}</span><span className="la-row-value">{count}</span></div>
                    <span className="bt"><span style={{ width: `${Math.round((count / allClicks.length) * 100)}%`, background: "rgb(154,99,18)" }}></span></span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyBlock Icon={IconDevice} title="No device data yet" body="Devices appear here once there's activity in the selected period." />
            )}
          </div>
        </div>

        <div className="panel la-breakdown-panel">
          <div className="panel-head">
            <span className="la-panel-icon" style={{ background: "rgb(237,252,242)", color: "rgb(13,124,66)" }}><IconSmartphone size={15} /></span>
            <div>
              <p className="panel-title">Top Devices</p>
              <p className="panel-sub">What your audience browses with &middot; Last 30 days</p>
            </div>
          </div>
          <div className="panel-body">
            {deviceBreakdown.length > 0 ? (
              deviceBreakdown.map(([name, count]) => {
                const DIcon = DEVICE_ICON[name.toLowerCase()] || IconDevice;
                return (
                  <div className="la-row" key={name}>
                    <span className="la-row-icon" style={{ background: "rgb(237,252,242)", color: "rgb(13,124,66)" }}><DIcon size={14} /></span>
                    <div className="la-row-main">
                      <div className="la-row-top"><span className="la-row-label">{name}</span><span className="la-row-value">{count}</span></div>
                      <span className="bt"><span style={{ width: `${Math.round((count / allClicks.length) * 100)}%`, background: "rgb(13,124,66)" }}></span></span>
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyBlock Icon={IconDevice} title="No device data yet" body="Devices appear here once there's activity in the selected period." />
            )}
          </div>
        </div>

        <div className="panel la-breakdown-panel">
          <div className="panel-head">
            <span className="la-panel-icon" style={{ background: "rgb(243,240,255)", color: "rgb(124,58,237)" }}><IconGlobe size={15} /></span>
            <div>
              <p className="panel-title">Top Browsers</p>
              <p className="panel-sub">What your audience browses with &middot; Last 30 days</p>
            </div>
          </div>
          <div className="panel-body">
            {browserBreakdown.length > 0 ? (
              browserBreakdown.map(([name, count]) => (
                <div className="la-row" key={name}>
                  <span className="la-row-icon" style={{ background: "rgb(243,240,255)", color: "rgb(124,58,237)" }}><IconGlobe size={14} /></span>
                  <div className="la-row-main">
                    <div className="la-row-top"><span className="la-row-label">{name}</span><span className="la-row-value">{count}</span></div>
                    <span className="bt"><span style={{ width: `${Math.round((count / allClicks.length) * 100)}%`, background: "rgb(124,58,237)" }}></span></span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyBlock Icon={IconGlobe} title="No device data yet" body="Devices appear here once there's activity in the selected period." />
            )}
          </div>
        </div>
      </div>

      <div className="panel la-clicks-panel">
        <div className="panel-head">
          <div>
            <p className="panel-title">Recent Clicks</p>
            <p className="panel-sub">Every tap on this link, with location and device details</p>
          </div>
          {allClicks.length > 0 && (
            <div className="la-clicks-summary">
              <span><strong className="tabular">{analytics.totalClicks}</strong> total</span>
              <span><strong className="tabular">{analytics.uniqueVisitors}</strong> unique visitors</span>
              <span><strong className="tabular">{directCount}</strong> direct</span>
              <span><strong className="tabular">{qrCount}</strong> QR scans</span>
            </div>
          )}
        </div>

        {clickRowsLoading ? (
          <div className="spinner-wrap">Loading clicks...</div>
        ) : clickRows.length === 0 ? (
          <div className="panel-body">
            <EmptyBlock Icon={IconClock} title="No clicks yet" body="Every tap on this link will show up here with its location and device." />
          </div>
        ) : (
          <>
            <div className="clicks-list">
              {clickRows.map((c) => {
                const location = [c.city, c.region, c.country].filter(Boolean).join(", ") || "Unknown location";
                const DIcon = DEVICE_ICON[c.deviceType] || IconDevice;
                const source = c.isQrScan ? "QR code" : c.utmSource ? c.utmSource : "Direct";
                const { Icon: SourceIcon, bg: sourceBg, fg: sourceFg } = c.isQrScan
                  ? { Icon: IconQr, bg: "rgb(239,246,255)", fg: "rgb(37,99,235)" }
                  : sourceStyle(source);
                return (
                  <div className={`click-row ${c.isUniqueClick ? "unique" : ""}`} key={c.id}>
                    <span className="click-row-avatar"><DIcon size={16} /></span>
                    <div className="click-row-main">
                      <div className="click-row-top">
                        <span className="click-row-time">{new Date(c.createdAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                        {c.isUniqueClick ? <span className="pill unique">New visitor</span> : <span className="pill repeat">Returning</span>}
                      </div>
                      <div className="click-row-meta">
                        <span className="click-row-meta-item"><IconGlobe size={12} /> {location}</span>
                        <span className="click-row-meta-item ip-mono">{c.ip || "—"}</span>
                        <span className="click-row-meta-item">{DEVICE_LABEL[c.deviceType] || c.deviceType || "Unknown"} &middot; {c.os || "Unknown"} &middot; {c.browser || "Unknown"}</span>
                      </div>
                    </div>
                    <span className="click-row-source" style={{ background: sourceBg, color: sourceFg }}>
                      <SourceIcon size={12} /> {source}{c.utmMedium ? ` · ${c.utmMedium}` : ""}
                    </span>
                  </div>
                );
              })}
            </div>

            {clickPagination.totalPages > 1 && (
              <div className="links-pagination">
                <span className="pagination-range">
                  Showing {(clickPagination.page - 1) * CLICKS_PAGE_SIZE + 1}
                  &ndash;{Math.min(clickPagination.page * CLICKS_PAGE_SIZE, clickPagination.total)} of {clickPagination.total}
                </span>
                <div className="pagination-controls">
                  <button
                    type="button"
                    className="pagination-arrow"
                    disabled={clickPagination.page <= 1}
                    onClick={() => handleClickRowsPage(clickPagination.page - 1)}
                  >
                    <IconChevronLeft size={14} />
                  </button>
                  {Array.from({ length: clickPagination.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`pagination-page ${p === clickPagination.page ? "active" : ""}`}
                      onClick={() => handleClickRowsPage(p)}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="pagination-arrow"
                    disabled={clickPagination.page >= clickPagination.totalPages}
                    onClick={() => handleClickRowsPage(clickPagination.page + 1)}
                  >
                    <IconChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
};

export default LinkAnalytics;
