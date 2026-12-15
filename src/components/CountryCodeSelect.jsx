import { useEffect, useRef, useState } from "react";
import { IconChevronDown } from "./icons";
import "./CountryCodeSelect.css";

// A short, common list rather than the full ~240-country set — this is a
// phone-number prefix picker, not a full address form, so the countries most
// of this app's users actually send WhatsApp messages from/to cover it.
const COUNTRIES = [
  { code: "91", alpha: "IN", flag: "🇮🇳", name: "India" },
  { code: "1", alpha: "US", flag: "🇺🇸", name: "United States" },
  { code: "44", alpha: "GB", flag: "🇬🇧", name: "United Kingdom" },
  { code: "61", alpha: "AU", flag: "🇦🇺", name: "Australia" },
  { code: "971", alpha: "AE", flag: "🇦🇪", name: "United Arab Emirates" },
  { code: "65", alpha: "SG", flag: "🇸🇬", name: "Singapore" },
  { code: "92", alpha: "PK", flag: "🇵🇰", name: "Pakistan" },
  { code: "880", alpha: "BD", flag: "🇧🇩", name: "Bangladesh" },
  { code: "27", alpha: "ZA", flag: "🇿🇦", name: "South Africa" },
  { code: "234", alpha: "NG", flag: "🇳🇬", name: "Nigeria" },
  { code: "55", alpha: "BR", flag: "🇧🇷", name: "Brazil" },
  { code: "52", alpha: "MX", flag: "🇲🇽", name: "Mexico" },
];

const CountryCodeSelect = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = COUNTRIES.find((c) => c.alpha === value) || COUNTRIES[0];

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div className="ccs-wrap" ref={ref}>
      <button
        type="button"
        className="ccs-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="ccs-flag">{current.flag}</span>
        <span className="ccs-code">+{current.code}</span>
        <span className={`ccs-chevron ${open ? "open" : ""}`}><IconChevronDown size={14} /></span>
      </button>
      {open && (
        <ul className="ccs-list" role="listbox">
          {COUNTRIES.map((c) => (
            <li key={c.alpha}>
              <button
                type="button"
                className={`ccs-option ${c.alpha === current.alpha ? "active" : ""}`}
                role="option"
                aria-selected={c.alpha === current.alpha}
                onClick={() => { onChange(c.alpha); setOpen(false); }}
              >
                <span className="ccs-flag">{c.flag}</span>
                <span className="ccs-option-name">{c.name}</span>
                <span className="ccs-option-code">+{c.code}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CountryCodeSelect;
export { COUNTRIES };
