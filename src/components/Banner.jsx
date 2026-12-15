import { IconCheckCircle, IconXCircle, IconAlertCircle, IconInfoCircle, IconClose } from "./icons";
import "./Banner.css";

const ICONS = {
  success: IconCheckCircle,
  error: IconXCircle,
  warning: IconAlertCircle,
  info: IconInfoCircle,
};

// The one inline-banner component for every success/error/warning/info
// message shown inline on a page (as opposed to a toast, which is for
// transient confirmations) — a circular status icon, the message, and an
// optional dismiss button, matching the real app's validation banner.
const Banner = ({ type = "error", children, onDismiss, className = "" }) => {
  const Icon = ICONS[type] || IconInfoCircle;
  return (
    <div className={`banner banner-${type} ${className}`} role={type === "error" ? "alert" : "status"}>
      <span className="banner-icon"><Icon size={16} /></span>
      <span className="banner-msg">{children}</span>
      {onDismiss && (
        <button type="button" className="banner-dismiss" aria-label="Dismiss" onClick={onDismiss}>
          <IconClose size={13} />
        </button>
      )}
    </div>
  );
};

export default Banner;
