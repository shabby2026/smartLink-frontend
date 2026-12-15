import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconChainLink, IconWhatsApp, IconClose, IconQr, IconBarChart } from "./icons";
import { shortUrlFor } from "../services/links";
import "./shared.css";
import "./CreateLinkModal.css";
import "./ProductTour.css";

const STEP_COUNT = 3;

// Step 1 mirrors walink's own onboarding tour: a live WhatsApp-chat preview
// that updates as the visitor types a business name, making the "branded
// short link" idea concrete before any real link exists yet.
const PreviewStage = ({ businessName }) => {
  const name = businessName.trim() || "your-brand";
  const initials = businessName.trim()
    ? businessName.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("")
    : "YB";
  const label = businessName.trim() || "Your business";

  return (
    <div className="tour-stage">
      <div className="tour-preview">
        <span className="tour-url-pill">
          <span className="tour-url-icon"><IconChainLink size={15} /></span>
          <span className="tour-url-text">{shortUrlFor(name.toLowerCase().replace(/\s+/g, "-")).replace(/^https?:\/\//, "")}</span>
        </span>
        <span className="tour-connector"></span>
        <div className="tour-chat-card">
          <div className="tour-chat-head">
            <span className="tour-chat-avatar">{initials}</span>
            <span className="tour-chat-name">{label}</span>
            <span className="tour-chat-wa"><IconWhatsApp size={15} /></span>
          </div>
          <div className="tour-chat-body">
            <span className="tour-chat-bubble">Hi! I'd like more info.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const STEPS = [
  {
    eyebrow: "Welcome to SmartLink",
    title: "Turn clicks into WhatsApp chats",
  },
  {
    eyebrow: "Branded short links",
    title: "One link, tracked everywhere you share it",
    Icon: IconQr,
    body: "Create a short branded URL for your WhatsApp number, with an optional pre-filled message. Share it on Instagram, a business card, or a QR code — every tap opens a chat, ready to go.",
  },
  {
    eyebrow: "Know what's working",
    title: "See every click, in real time",
    Icon: IconBarChart,
    body: "Each link tracks clicks, unique visitors, devices, countries, and traffic sources automatically — so you always know where your conversations are coming from.",
  },
];

const ProductTour = ({ onClose }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [businessName, setBusinessName] = useState("");

  const isLast = step === STEP_COUNT - 1;
  const current = STEPS[step];

  const handleNext = () => {
    if (isLast) {
      onClose();
      navigate("/links/new");
      return;
    }
    setStep((s) => Math.min(s + 1, STEP_COUNT - 1));
  };

  const handleBack = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="tour-panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="tour-close" aria-label="Close tour" onClick={onClose}>
          <IconClose size={18} />
        </button>

        {step === 0 ? (
          <PreviewStage businessName={businessName} />
        ) : (
          <div className="tour-stage tour-stage-icon">
            <span className="tour-stage-icon-badge"><current.Icon size={28} /></span>
          </div>
        )}

        <div className="tour-body">
          <span className="tour-eyebrow">{current.eyebrow}</span>
          <h2 className="tour-title">{current.title}</h2>

          {step === 0 ? (
            <>
              <label htmlFor="tour-name" className="tour-label">Try it with your business name</label>
              <input
                id="tour-name"
                type="text"
                maxLength={40}
                placeholder="Joe's Pizza"
                autoComplete="off"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="tour-input"
              />
            </>
          ) : (
            <p className="tour-copy">{current.body}</p>
          )}
        </div>

        <div className="tour-footer">
          <div className="tour-footer-left">
            <button type="button" className="tour-skip" onClick={onClose}>Skip tour</button>
          </div>
          <div className="tour-dots" role="img" aria-label={`Step ${step + 1} of ${STEP_COUNT}`}>
            {Array.from({ length: STEP_COUNT }, (_, i) => (
              <span key={i} className={`tour-dot ${i === step ? "active" : ""}`}></span>
            ))}
          </div>
          <div className="tour-footer-right">
            {step > 0 && (
              <button type="button" className="btn-ghost" onClick={handleBack}>Back</button>
            )}
            <button type="button" className="btn-primary" onClick={handleNext}>
              {isLast ? "Get started" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductTour;
