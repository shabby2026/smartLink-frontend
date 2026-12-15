import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconSearch, IconChainLink } from "./icons";
import { getLinks, shortUrlFor } from "../services/links";
import "./GlobalSearch.css";

// Bolds the portion of `text` that matches `query` (case-insensitive), like
// walink's own result highlighting (<span class="font-semibold text-brand">).
const Highlight = ({ text, query }) => {
  if (!query) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span className="gs-match">{text.slice(idx, idx + query.length)}</span>
      {text.slice(idx + query.length)}
    </>
  );
};

const GlobalSearch = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapRef = useRef(null);
  const debounceRef = useRef(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const term = query.trim();
    if (!term) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const requestId = ++requestIdRef.current;
      try {
        const res = await getLinks({ search: term, limit: 8 });
        if (requestId === requestIdRef.current) {
          setResults(res.data);
          setActiveIndex(0);
        }
      } catch {
        if (requestId === requestIdRef.current) setResults([]);
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    }, 250);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const goToResult = (link) => {
    setOpen(false);
    navigate(`/links/${link.id}?from=/`);
  };

  const handleKeyDown = (e) => {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      goToResult(results[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showDropdown = open && query.trim().length > 0;
  const baseLabel = shortUrlFor("").replace(/^https?:\/\//, "").replace(/\/$/, "") + "/";

  return (
    <div className="search-box gs-wrap" ref={wrapRef}>
      <IconSearch size={16} />
      <input
        placeholder="Search your links…"
        aria-label="Search your links"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
      />

      {showDropdown && (
        <div className="gs-dropdown">
          <div className="gs-list" role="listbox" aria-label="Search results">
            {loading ? (
              <div className="gs-status">Searching…</div>
            ) : results.length === 0 ? (
              <div className="gs-status">No links match "{query.trim()}"</div>
            ) : (
              <div role="group" aria-label="Links">
                <div className="gs-group-label"><span>Links</span></div>
                {results.map((link, i) => (
                  <a
                    key={link.id}
                    role="option"
                    aria-selected={i === activeIndex}
                    className={`gs-item ${i === activeIndex ? "active" : ""}`}
                    href={`/links/${link.id}?from=/`}
                    onMouseEnter={() => setActiveIndex(i)}
                    onClick={(e) => { e.preventDefault(); goToResult(link); }}
                  >
                    <span className="gs-item-icon" style={{ background: "rgb(232,245,242)", color: "rgb(7,94,84)" }}>
                      <IconChainLink size={15} />
                    </span>
                    <span className="gs-item-text">
                      <span className="gs-item-name"><Highlight text={link.name || link.slug} query={query.trim()} /></span>
                      <span className="gs-item-url">{baseLabel}<Highlight text={link.slug} query={query.trim()} /></span>
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {!loading && results.length > 0 && (
            <div className="gs-footer">
              <span className="gs-hints">
                <span className="gs-hint"><kbd>↑↓</kbd> navigate</span>
                <span className="gs-hint"><kbd>↵</kbd> open</span>
                <span className="gs-hint"><kbd>esc</kbd> dismiss</span>
              </span>
              <span>{results.length} result{results.length === 1 ? "" : "s"}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
