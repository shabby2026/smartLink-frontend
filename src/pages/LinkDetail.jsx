import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import { useAuthStore } from "../store/authStore";
import { useToast } from "../components/toast/ToastProvider";
import MessageVariableBar from "../components/MessageVariableBar";
import CountryCodeSelect from "../components/CountryCodeSelect";
import { useCountryStore } from "../store/countryStore";
import {
  IconChevronLeft, IconCopy, IconOpenNewTab, IconDuplicate, IconRefresh,
  IconPhone, IconCatalog, IconChannel, IconUsers, IconUsername, IconCrown,
  IconLock, IconChevronRight, IconPalette, IconDownload, IconTrash,
  IconInstagram, IconFacebook, IconTwitter, IconWhatsApp,
} from "../components/icons";
import {
  getLinkById,
  updateLink,
  archiveLink,
  getLinkAnalytics,
  getLinkQrCodeUrl,
  shortUrlFor,
} from "../services/links";
import Banner from "../components/Banner";
import "../components/shared.css";
import "./LinkDetail.css";

const LINK_TYPES = [
  { key: "chat", label: "Chat", Icon: IconPhone, enabled: true },
  { key: "catalog", label: "Catalog", Icon: IconCatalog, enabled: false },
  { key: "channel", label: "Channel", Icon: IconChannel, enabled: false },
  { key: "group", label: "Group", Icon: IconUsers, enabled: false },
];

// Each chip appends ?utm_source=...&utm_medium=... to the short link so
// clicks through it show up grouped under that platform on the Traffic
// Sources analytics panel instead of falling back to "Direct".
const SHARE_SOURCES = [
  { key: "instagram", label: "Instagram", medium: "bio", Icon: IconInstagram, bg: "rgb(253,235,243)", fg: "rgb(193,53,132)" },
  { key: "facebook", label: "Facebook", medium: "post", Icon: IconFacebook, bg: "rgb(234,242,255)", fg: "rgb(24,119,242)" },
  { key: "twitter", label: "X / Twitter", medium: "post", Icon: IconTwitter, bg: "rgb(224,242,254)", fg: "rgb(29,155,240)" },
  { key: "whatsapp", label: "WhatsApp Status", medium: "status", Icon: IconWhatsApp, bg: "rgb(232,245,242)", fg: "rgb(7,94,84)" },
];

// Stored destination numbers are "+<dialcode> <local number>" (see CreateLink's
// submit handler) — split that back into a country + the digits the phone-box
// input should show, falling back to India if the dial code isn't recognized.
const splitDestinationNumber = (full, countries) => {
  const match = /^\+(\d+)\s*(.*)$/.exec((full || "").trim());
  if (!match) return { alpha: "IN", local: full || "" };
  const country = countries.find((c) => c.dialCode === match[1]);
  return { alpha: country?.alpha || "IN", local: match[2] };
};

const LinkDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isSuperAdmin = useAuthStore((s) => s.account?.role === "SUPERADMIN");
  const countries = useCountryStore((s) => s.countries);

  const [link, setLink] = useState(null);
  const [name, setName] = useState("");
  const [countryAlpha, setCountryAlpha] = useState("IN");
  const [destinationNumber, setDestinationNumber] = useState("");
  const [destinationMessage, setDestinationMessage] = useState("");
  const messageRef = useRef(null);
  const [summary, setSummary] = useState(null);
  const [qrUrl, setQrUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshingStats, setRefreshingStats] = useState(false);
  const [statsUpdatedAt, setStatsUpdatedAt] = useState(new Date());
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [linkRes, analyticsRes] = await Promise.all([getLinkById(id), getLinkAnalytics(id)]);
      setLink(linkRes.data);
      setName(linkRes.data.name || "");
      const { alpha, local } = splitDestinationNumber(linkRes.data.destinationNumber, countries);
      setCountryAlpha(alpha);
      setDestinationNumber(local);
      setDestinationMessage(linkRes.data.destinationMessage || "");
      setSummary(analyticsRes.data);
      setStatsUpdatedAt(new Date());
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load link.");
    } finally {
      setLoading(false);
    }
  }, [id, countries]);

  const ensureCountriesLoaded = useCountryStore((s) => s.ensureLoaded);
  useEffect(() => {
    ensureCountriesLoaded();
  }, [ensureCountriesLoaded]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let revoke = null;
    getLinkQrCodeUrl(id).then((url) => {
      revoke = url;
      setQrUrl(url);
    }).catch(() => {});
    return () => {
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const dialCode = countries.find((c) => c.alpha === countryAlpha)?.dialCode || "";
      const fullNumber = `+${dialCode} ${destinationNumber.trim()}`;
      const res = await updateLink(id, { name, destinationNumber: fullNumber, destinationMessage });
      setLink(res.data);
      toast.success("Changes saved.");
    } catch (err) {
      const message = err.response?.data?.message || "Failed to save changes.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!link) return;
    setSaving(true);
    try {
      if (link.status === "ACTIVE") {
        await archiveLink(id);
        toast.success("Link unpublished.");
      } else {
        await updateLink(id, { status: "ACTIVE" });
        toast.success("Link published.");
      }
      await load();
    } catch (err) {
      const message = err.response?.data?.message || "Failed to update status.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleRefreshStats = async () => {
    setRefreshingStats(true);
    try {
      const res = await getLinkAnalytics(id);
      setSummary(res.data);
      setStatsUpdatedAt(new Date());
    } finally {
      setRefreshingStats(false);
    }
  };

  const [copiedSource, setCopiedSource] = useState(null);

  const handleCopy = () => {
    if (!link) return;
    navigator.clipboard.writeText(shortUrlFor(link.slug)).then(
      () => toast.success("Link copied to clipboard."),
      () => toast.error("Couldn't copy the link — copy it manually.")
    );
  };

  const buildTaggedUrl = (source, medium) => {
    const url = new URL(shortUrlFor(link.slug));
    url.searchParams.set("utm_source", source);
    if (medium) url.searchParams.set("utm_medium", medium);
    return url.toString();
  };

  const handleCopySource = (source) => {
    navigator.clipboard.writeText(buildTaggedUrl(source.key, source.medium)).then(
      () => {
        toast.success(`Link copied — tagged for ${source.label}.`);
        setCopiedSource(source.key);
        setTimeout(() => setCopiedSource((cur) => (cur === source.key ? null : cur)), 1800);
      },
      () => toast.error("Couldn't copy the link — copy it manually.")
    );
  };

  const notReadyGeneric = () => toast.info("This isn't available yet — coming soon.");

  const minutesAgo = Math.max(0, Math.round((Date.now() - statsUpdatedAt.getTime()) / 60000));
  const updatedLabel = minutesAgo === 0 ? "just now" : `${minutesAgo} minute${minutesAgo === 1 ? "" : "s"} ago`;

  if (loading) {
    return (
      <AppShell>
        <div className="spinner-wrap">Loading link...</div>
      </AppShell>
    );
  }

  if (!link) {
    return (
      <AppShell>
        <Banner type="error">{error || "Link not found."}</Banner>
      </AppShell>
    );
  }

  const shortUrl = shortUrlFor(link.slug);
  const baseUrlLabel = shortUrl.replace(/^https?:\/\//, "").replace(new RegExp(`/${link.slug}$`), "");

  return (
    <AppShell>
      <div className="crumb" onClick={() => navigate("/links")}><IconChevronLeft size={14} /> Back to links</div>
      <div className="page-head">
        <div>
          <h1 className="page-title ld-title">{link.name || link.slug}</h1>
          <p className="page-sub ld-sub">
            <button className="copy-url-btn" onClick={handleCopy} title="Copy link">
              <span className="copy-url-text">{shortUrl.replace(/^https?:\/\//, "")}</span>
              <IconCopy size={13} />
            </button>
            <a className="ld-open-new" href={shortUrl} target="_blank" rel="noopener noreferrer" title="Open link in a new tab">
              <IconOpenNewTab size={13} />
            </a>
            {isSuperAdmin && link.owner && <span>&middot; Owner: {link.owner.name} ({link.owner.email})</span>}
            <span>&middot; Created {new Date(link.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</span>
          </p>
        </div>
        <div className="page-head-right">
          {link.status === "ACTIVE" ? (
            <span className="pill published"><span className="dot"></span>Published</span>
          ) : (
            <span className="pill archived">Archived</span>
          )}
          <button className="btn-ghost" onClick={notReadyGeneric} title="Copies the saved version into a new draft.">
            <IconDuplicate size={15} /> Duplicate
          </button>
          <button className="btn-ghost" onClick={handleToggleStatus} disabled={saving}>
            {link.status === "ACTIVE" ? "Unpublish" : "Republish"}
          </button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>

      {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}

      <div className="ld-grid">
        <div className="ld-col">
          <div className="panel">
            <div className="panel-head"><p className="panel-title">Link Details</p></div>
            <div className="panel-body">
              <div className="field">
                <label>Link Name <span className="opt">Optional</span></label>
                <div className="hint cl-hint-top">Leave it blank and we'll use your custom link as the name.</div>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Summer Promo 2024" />
              </div>
              <div className="field">
                <label>Custom Link</label>
                <div className="cl-slug-box disabled">
                  <span className="cl-slug-prefix">{baseUrlLabel}/</span>
                  <input className="cl-slug-input cl-boxed-input" value={link.slug} disabled />
                  <button type="button" className="cl-slug-help" title="Why can't I change this link?" onClick={notReadyGeneric}>
                    <IconLock size={14} />
                  </button>
                </div>
                <div className="hint">Your custom link is permanent. It can't be changed after it's created.</div>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><p className="panel-title">Destination Settings</p></div>
            <div className="panel-body">
              <div className="field">
                <label>Link Type</label>
                <div className="cl-type-grid">
                  {LINK_TYPES.map((t) => (
                    <button
                      type="button"
                      key={t.key}
                      className={`cl-type-btn ${t.key === "chat" ? "active" : ""} ${t.enabled ? "" : "locked"}`}
                      disabled={!t.enabled}
                      title={t.enabled ? undefined : "Premium feature — coming soon"}
                      aria-pressed={t.key === "chat"}
                    >
                      {!t.enabled && <span className="cl-type-crown"><IconCrown size={13} /></span>}
                      <t.Icon size={22} />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>WhatsApp account</label>
                <div className="cl-radio-group" role="radiogroup" aria-label="WhatsApp account">
                  <button type="button" className="cl-radio active" aria-checked="true" role="radio">
                    <IconPhone size={13} /> Phone number
                  </button>
                  <button type="button" className="cl-radio" aria-checked="false" role="radio" disabled title="Premium feature — coming soon">
                    <IconUsername size={13} /> Username
                  </button>
                </div>
                <div className="cl-phone-box">
                  <CountryCodeSelect value={countryAlpha} onChange={setCountryAlpha} />
                  <input
                    className="cl-boxed-input"
                    type="tel"
                    value={destinationNumber}
                    onChange={(e) => setDestinationNumber(e.target.value)}
                    placeholder="300 123 4567"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label>Pre-filled Message <span className="opt">Optional</span></label>
                <textarea
                  ref={messageRef}
                  value={destinationMessage}
                  onChange={(e) => setDestinationMessage(e.target.value)}
                  placeholder="Hi! I'd love to hear more…"
                  maxLength={1000}
                  rows={3}
                />
                <MessageVariableBar textareaRef={messageRef} value={destinationMessage} onChange={setDestinationMessage} />
                <div className="cl-field-foot">
                  <span className="hint">This message appears in the visitor's text field when they open the chat. Add a variable to personalize it for each visitor.</span>
                  <span className="cl-counter">{destinationMessage.length}/1000</span>
                </div>
              </div>
            </div>
          </div>

          <div className="panel cl-locked-panel">
            <div className="toggle-row">
              <p className="toggle-title">Custom Landing Page</p>
              <label className="switch disabled" title="Premium feature">
                <input type="checkbox" disabled />
                <span className="switch-track"></span>
              </label>
            </div>
            <div className="cl-locked-body">
              <p className="cl-locked-sub">Show a landing page before redirecting to WhatsApp.</p>
            </div>
          </div>

          <div className="panel cl-locked-panel">
            <div className="toggle-row">
              <p className="toggle-title">Open in External Browser</p>
              <label className="switch disabled" title="Premium feature">
                <input type="checkbox" disabled />
                <span className="switch-track"></span>
              </label>
            </div>
            <div className="cl-locked-body">
              <p className="cl-locked-sub">For visitors coming from apps like TikTok, Snapchat, Facebook or Instagram: we try to open your link in their external browser.</p>
            </div>
          </div>
        </div>

        <div className="ld-col ld-col-side">
          <div className="panel">
            <div className="panel-head ld-stats-head">
              <p className="panel-title">Quick Stats</p>
              <div className="ld-stats-updated">
                <span title={statsUpdatedAt.toLocaleString()}>Updated {updatedLabel}</span>
                <button type="button" title="Refresh stats" aria-label="Refresh stats" className="dash-refresh-btn" onClick={handleRefreshStats} disabled={refreshingStats}>
                  <span className={refreshingStats ? "spin" : ""}><IconRefresh size={14} /></span>
                </button>
              </div>
            </div>
            <div className="panel-body">
              <div className="ld-quickstats-grid">
                <div className="ld-quickstat-tile">
                  <div className="ld-quickstat-label">Clicks</div>
                  <div className="ld-quickstat-value">{summary?.totalClicks ?? 0}</div>
                  <div className="ld-quickstat-sub">Last 30 days</div>
                </div>
                <div className="ld-quickstat-tile">
                  <div className="ld-quickstat-label">Top Source</div>
                  <div className="ld-quickstat-value sm">{summary?.bySource?.[0]?.source || "—"}</div>
                </div>
              </div>
              <div className="ld-quickstats-foot">
                <a className="dash-view-details" href={`/links/analytics/${id}`} onClick={(e) => { e.preventDefault(); navigate(`/links/analytics/${id}`); }}>
                  View Full Analytics <IconChevronRight size={14} />
                </a>
              </div>
            </div>
          </div>

          <div className="panel ld-share-panel">
            <div className="panel-head"><p className="panel-title">Share Your Link</p></div>
            <div className="ld-share-body">
              <p className="ld-share-copy">Get more chats by sharing your WhatsApp link on Instagram, Facebook, or your website.</p>
              <div className="ld-share-box">
                <span className="ld-share-url">{shortUrl.replace(/^https?:\/\//, "")}</span>
                <button type="button" className="ld-share-copy-btn" onClick={handleCopy}>Copy</button>
              </div>

              <div className="ld-share-sources">
                <p className="ld-share-sources-label">Copy a tagged link for a platform, so its clicks show up under that source in analytics</p>
                <div className="ld-source-chips">
                  {SHARE_SOURCES.map((s) => (
                    <button
                      type="button"
                      key={s.key}
                      className="ld-source-chip"
                      style={{ "--chip-bg": s.bg, "--chip-fg": s.fg }}
                      onClick={() => handleCopySource(s)}
                      title={buildTaggedUrl(s.key, s.medium)}
                    >
                      <span className="ld-source-chip-icon"><s.Icon size={14} /></span>
                      {s.label}
                      <span className="ld-source-chip-copy">{copiedSource === s.key ? "Copied!" : <IconCopy size={12} />}</span>
                    </button>
                  ))}
                </div>
              </div>

              {qrUrl && (
                <div className="ld-qr-wrap">
                  <img src={qrUrl} alt="QR code for this link" width="160" height="160" />
                  <p className="qr-hint">Scan to start a chat directly.</p>
                  <div className="ld-qr-actions">
                    <button type="button" className="btn-ghost sm" onClick={notReadyGeneric}><IconPalette size={15} /> Style</button>
                    <a className="btn-primary sm" href={qrUrl} download={`${link.slug}-qr.png`} onClick={() => toast.success("QR code downloading...")}>
                      <IconDownload size={15} /> PNG
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
          <button type="button" className="delete-link" onClick={notReadyGeneric}>
            <IconTrash size={15} /> Delete link
          </button>
        </div>
      </div>
    </AppShell>
  );
};

export default LinkDetail;
