import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { useToast } from "../components/toast/ToastProvider";
import Banner from "../components/Banner";
import MessageVariableBar from "../components/MessageVariableBar";
import CountryCodeSelect from "../components/CountryCodeSelect";
import { useCountryStore } from "../store/countryStore";
import {
  IconChevronLeft, IconPhone, IconCatalog, IconChannel, IconUsers,
  IconUsername, IconCrown, IconCheck, IconSmartLink,
  IconCheckCircle, IconXCircle, IconSpinner,
} from "../components/icons";
import { createLink, checkSlugAvailability, shortUrlFor } from "../services/links";
import "../components/shared.css";
import "./CreateLink.css";

// shortUrlFor("") still produces "<base>/", so stripping the trailing slash
// gives the bare host to show before the slug the visitor is about to type.
const BASE_URL_LABEL = shortUrlFor("").replace(/\/$/, "").replace(/^https?:\/\//, "");

const LINK_TYPES = [
  { key: "chat", label: "Chat", Icon: IconPhone, enabled: true },
  { key: "catalog", label: "Catalog", Icon: IconCatalog, enabled: false },
  { key: "channel", label: "Channel", Icon: IconChannel, enabled: false },
  { key: "group", label: "Group", Icon: IconUsers, enabled: false },
];

const MULTIPLE_TYPE = { key: "multiple", label: "Multiple", Icon: IconSmartLink };

const CHECKLIST = [
  { key: "customLink", label: "Choose a custom link", tag: "Required", tagType: "warn", done: false },
  { key: "name", label: "Name your link", tag: "Recommended", tagType: "muted", done: false },
  { key: "destination", label: "Set the destination", tag: "Required", tagType: "warn", done: false },
  { key: "message", label: "Add a pre-filled message", tag: "Recommended", tagType: "muted", done: false },
];

const CreateLink = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const countries = useCountryStore((s) => s.countries);

  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [countryAlpha, setCountryAlpha] = useState("IN");
  const [destinationNumber, setDestinationNumber] = useState("");
  const [destinationMessage, setDestinationMessage] = useState("");
  const [error, setError] = useState("");
  const messageRef = useRef(null);
  const [loading, setLoading] = useState(false);

  // null = haven't checked yet (or field is empty); otherwise one of
  // "checking" | "available" | "taken" | "invalid", tracked per the slug
  // value the result actually belongs to, so a slow response for an older
  // keystroke can never overwrite the status for what's in the box now.
  const [slugStatus, setSlugStatus] = useState(null);
  const slugCheckId = useRef(0);

  useEffect(() => {
    const trimmed = slug.trim();
    if (!trimmed) {
      setSlugStatus(null);
      return;
    }
    setSlugStatus("checking");
    const requestId = ++slugCheckId.current;
    const timer = setTimeout(async () => {
      try {
        const res = await checkSlugAvailability(trimmed);
        if (requestId !== slugCheckId.current) return;
        setSlugStatus(res.data.available ? "available" : res.data.reason === "invalid" ? "invalid" : "taken");
      } catch {
        if (requestId === slugCheckId.current) setSlugStatus(null);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [slug]);

  const checklist = useMemo(() => {
    return CHECKLIST.map((item) => {
      if (item.key === "customLink") return { ...item, done: slug.trim().length > 0 };
      if (item.key === "name") return { ...item, done: name.trim().length > 0 };
      if (item.key === "destination") return { ...item, done: destinationNumber.trim().length > 0 };
      if (item.key === "message") return { ...item, done: destinationMessage.trim().length > 0 };
      return item;
    });
  }, [slug, name, destinationNumber, destinationMessage]);
  const doneCount = checklist.filter((c) => c.done).length;

  const notReady = () => toast.info("This isn't available yet — Premium feature.");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!destinationNumber.trim()) {
      setError("Add a valid WhatsApp number before publishing this link.");
      return;
    }
    if (!slug.trim()) {
      setError("Choose a custom link before publishing.");
      return;
    }
    if (slugStatus === "taken" || slugStatus === "invalid") {
      setError("Choose a different custom link before continuing.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const dialCode = countries.find((c) => c.alpha === countryAlpha)?.dialCode || "";
      const fullNumber = `+${dialCode} ${destinationNumber.trim()}`;
      const res = await createLink({ slug, name, destinationNumber: fullNumber, destinationMessage });
      toast.success("Link created.");
      navigate(`/links/${res.data.id}`);
    } catch (err) {
      const message = err.response?.data?.message || "Failed to create link.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <form onSubmit={handleSubmit}>
        <div className="crumb" onClick={() => navigate("/links")}><IconChevronLeft size={14} /> Back to links</div>
        <div className="page-head">
          <div>
            <h1 className="page-title cl-title">New link</h1>
            <p className="page-sub">Your WhatsApp link will be <span className="mono">{BASE_URL_LABEL}/{slug || "…"}</span></p>
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create link"}
          </button>
        </div>

        {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}

        <div className="cl-grid">
          <div className="cl-col">
            <div className="panel">
              <div className="panel-head"><p className="panel-title">Link Details</p></div>
              <div className="panel-body">
                <div className="field">
                  <label>Link Name <span className="opt">Optional</span></label>
                  <div className="hint cl-hint-top">Only you see this. Pick something you'll recognize.</div>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Summer Promo 2024" />
                </div>
                <div className="field">
                  <label>Custom Link</label>
                  <div className={`cl-slug-box ${slugStatus === "taken" || slugStatus === "invalid" ? "error" : ""}`}>
                    <span className="cl-slug-prefix">{BASE_URL_LABEL}/</span>
                    <input
                      className="cl-slug-input cl-boxed-input"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                      placeholder="summer24"
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      required
                    />
                  </div>
                  {slugStatus === "checking" && (
                    <div className="cl-slug-feedback checking">
                      <IconSpinner size={13} /> Checking availability…
                    </div>
                  )}
                  {slugStatus === "available" && (
                    <div className="cl-slug-feedback success">
                      <IconCheckCircle size={13} /> {BASE_URL_LABEL}/{slug} is available
                    </div>
                  )}
                  {slugStatus === "taken" && (
                    <div className="cl-slug-feedback error">
                      <IconXCircle size={13} /> You already have a link or Smart Link at this address. Choose another one.
                    </div>
                  )}
                  {slugStatus === "invalid" && (
                    <div className="cl-slug-feedback error">
                      <IconXCircle size={13} /> Use lowercase letters, numbers, and hyphens only (3-64 characters)
                    </div>
                  )}
                  {slugStatus === null && (
                    <div className="hint">Your unique custom link. Use lowercase letters, numbers, and hyphens. This is what you'll share everywhere.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head"><p className="panel-title">Destination Settings</p></div>
              <div className="panel-body">
                <div className="field">
                  <label>Link Type</label>
                  <div className="cl-type-grid cl-type-grid-5">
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
                    <button
                      type="button"
                      className="cl-type-btn cl-type-btn-multi"
                      disabled
                      title="Smart Links — coming soon"
                      aria-label="Multiple destinations: set up a Smart Link"
                    >
                      <MULTIPLE_TYPE.Icon size={22} />
                      <span>{MULTIPLE_TYPE.label}</span>
                    </button>
                  </div>
                  <p className="hint">
                    Catalog, channel and group links come with <button type="button" className="link-inline" onClick={notReady}><IconCrown size={12} /> Premium</button>.
                  </p>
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
                  <div className={`cl-phone-box ${!destinationNumber.trim() && error ? "error" : ""}`}>
                    <CountryCodeSelect value={countryAlpha} onChange={setCountryAlpha} />
                    <input
                      className="cl-boxed-input"
                      type="tel"
                      value={destinationNumber}
                      onChange={(e) => { setDestinationNumber(e.target.value); if (error) setError(""); }}
                      placeholder="300 123 4567"
                      required
                    />
                  </div>
                  {!destinationNumber.trim() && error && (
                    <div className="field-inline-error">{error}</div>
                  )}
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
                    <span className="hint">People see this in their text field when the chat opens. Add a variable to personalize it for each visitor.</span>
                    <span className="cl-counter">{destinationMessage.length}/1000</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="cl-col cl-col-side">
            <div className="panel">
              <div className="panel-head cl-checklist-head">
                <p className="panel-title">Setup checklist</p>
                <span className="cl-checklist-count">{doneCount}/{checklist.length}</span>
              </div>
              <div className="panel-body">
                <ul className="cl-checklist">
                  {checklist.map((item) => (
                    <li key={item.key}>
                      <span className={`cl-checklist-dot ${item.done ? "done" : ""}`}>
                        {item.done && <IconCheck size={11} />}
                      </span>
                      <span className="cl-checklist-label">{item.label}</span>
                      <span className={`cl-checklist-tag ${item.tagType}`}>{item.tag}</span>
                    </li>
                  ))}
                </ul>

                <div className="cl-checklist-progress">
                  <div className="cl-checklist-progress-row">
                    <span>Setup progress</span>
                    <span className="cl-checklist-progress-count tabular">{doneCount} / {checklist.length}</span>
                  </div>
                  <div className="cl-checklist-progress-track">
                    <div
                      className="cl-checklist-progress-fill"
                      style={{ width: `${Math.round((doneCount / checklist.length) * 100)}%` }}
                    ></div>
                  </div>
                  <p className="cl-checklist-progress-caption">
                    {doneCount === checklist.length
                      ? "All set — ready to create your link."
                      : `${checklist.length - doneCount} step${checklist.length - doneCount === 1 ? "" : "s"} left to finish setup.`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </AppShell>
  );
};

export default CreateLink;
