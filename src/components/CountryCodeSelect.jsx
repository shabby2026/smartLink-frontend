import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconChevronDown } from "./icons";
import { useCountryStore } from "../store/countryStore";
import "./CountryCodeSelect.css";

const CountryCodeSelect = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [rect, setRect] = useState(null);
  const wrapRef = useRef(null);
  const panelRef = useRef(null);
  const countries = useCountryStore((s) => s.countries);
  const ensureLoaded = useCountryStore((s) => s.ensureLoaded);
  const current = useMemo(
    () => countries.find((c) => c.alpha === value) || countries[0],
    [countries, value]
  );

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  const filtered = query.trim()
    ? countries.filter(
        (c) =>
          c.name.toLowerCase().includes(query.trim().toLowerCase()) ||
          c.dialCode.includes(query.trim())
      )
    : countries;

  // The trigger sits inside a box with overflow:hidden (the phone-number
  // field), so the dropdown is portaled to <body> and positioned manually
  // instead of relying on CSS position:absolute, which would get clipped.
  useLayoutEffect(() => {
    if (!open || !wrapRef.current) return;
    const update = () => setRect(wrapRef.current.getBoundingClientRect());
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (wrapRef.current?.contains(e.target)) return;
      if (panelRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  if (!current) return null;

  return (
    <div className="ccs-wrap" ref={wrapRef}>
      <button
        type="button"
        className="ccs-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="ccs-flag">{current.flag}</span>
        <span className="ccs-code">+{current.dialCode}</span>
        <span className={`ccs-chevron ${open ? "open" : ""}`}><IconChevronDown size={14} /></span>
      </button>
      {open && rect && createPortal(
        <div
          className="ccs-dropdown"
          ref={panelRef}
          style={{ position: "fixed", top: rect.bottom + 6, left: rect.left, width: Math.max(rect.width, 280) }}
        >
          <div className="ccs-search-wrap">
            <input
              type="text"
              className="ccs-search"
              placeholder="Search countries..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
          <ul className="ccs-list" role="listbox">
            {filtered.map((c) => (
              <li key={c.alpha}>
                <button
                  type="button"
                  className={`ccs-option ${c.alpha === current.alpha ? "active" : ""}`}
                  role="option"
                  aria-selected={c.alpha === current.alpha}
                  onClick={() => { onChange(c.alpha); setOpen(false); }}
                >
                  <span className="ccs-option-left">
                    <span className="ccs-flag">{c.flag}</span>
                    <span className="ccs-option-name">{c.name}</span>
                  </span>
                  <span className="ccs-option-code">+{c.dialCode}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="ccs-empty">No matches</li>
            )}
          </ul>
        </div>,
        document.body
      )}
    </div>
  );
};

export default CountryCodeSelect;
