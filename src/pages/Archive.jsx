import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { IconArchiveBox, IconWhatsApp, IconCopy, IconChevronRight, IconChevronLeft } from "../components/icons";
import { getLinks, shortUrlFor } from "../services/links";
import { useToast } from "../components/toast/ToastProvider";
import Banner from "../components/Banner";
import "../components/shared.css";
import "./Archive.css";

const Archive = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getLinks({ status: "ARCHIVED", limit: 100 })
      .then((res) => setLinks(res.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load archive."))
      .finally(() => setLoading(false));
  }, []);

  const handleCopy = (slug, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(shortUrlFor(slug)).then(
      () => toast.success("Link copied to clipboard."),
      () => toast.error("Couldn't copy the link — copy it manually.")
    );
  };

  return (
    <AppShell>
      <div className="crumb" onClick={() => navigate("/analytics")}><IconChevronLeft size={14} /> Back to analytics</div>
      <div className="page-head ar-head">
        <div>
          <h1 className="page-title ar-title"><span className="ar-title-icon"><IconArchiveBox size={17} /></span> Archive</h1>
          <p className="page-sub">
            Links you've unpublished and archived live here, read-only — nothing on this page can be edited.
          </p>
        </div>
      </div>

      {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}

      <section className="ar-section">
        <h2 className="ar-section-title">Links</h2>
        <div className="panel ar-panel">
          {loading ? (
            <div className="spinner-wrap">Loading archive...</div>
          ) : links.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><IconArchiveBox size={22} /></div>
              <div className="empty-title">Nothing archived</div>
              <div className="empty-body">Links you archive from their detail page will show up here.</div>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Link</th>
                    <th>Type</th>
                    <th>Destination</th>
                    <th>Status</th>
                    <th>Archived</th>
                    <th className="col-chevron"></th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((link) => (
                    <tr key={link.id} className="clickable" onClick={() => navigate(`/links/${link.id}`)}>
                      <td className="link-cell">
                        <div className="link-name" title={link.name || link.slug}>{link.name || link.slug}</div>
                        <button className="copy-url-btn" onClick={(e) => handleCopy(link.slug, e)} title="Copy link">
                          <span className="copy-url-text">{shortUrlFor(link.slug).replace(/^https?:\/\//, "")}</span>
                          <IconCopy size={13} />
                        </button>
                      </td>
                      <td>
                        <span className="type-pill" style={{ background: "rgb(232,245,242)", color: "rgb(7,94,84)" }}>
                          <IconWhatsApp size={12} /> Chat
                        </span>
                      </td>
                      <td className="num">{link.destinationNumber}</td>
                      <td><span className="status-pill archived"><span className="status-dot"></span>Archived</span></td>
                      <td className="num">{new Date(link.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</td>
                      <td><span className="row-chevron"><IconChevronRight size={16} /></span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
};

export default Archive;
