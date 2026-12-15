import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import {
  IconWhatsApp, IconSearch, IconCopy, IconChevronDown, IconChevronLeft,
  IconChevronRight, IconViewGrid, IconViewTable, IconMoreVertical, IconClose,
} from "../components/icons";
import { getLinks, shortUrlFor } from "../services/links";
import { useAuthStore } from "../store/authStore";
import { useToast } from "../components/toast/ToastProvider";
import Banner from "../components/Banner";
import "../components/shared.css";
import "./Links.css";

const PAGE_SIZE = 12;

const Links = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();
  const isSuperAdmin = useAuthStore((s) => s.account?.role === "SUPERADMIN");
  const [links, setLinks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const debounceRef = useRef(null);

  const fetchLinks = async (overrides = {}) => {
    setLoading(true);
    setError("");
    try {
      const res = await getLinks({
        search: overrides.search ?? search,
        status: overrides.status ?? statusFilter,
        page: overrides.page ?? page,
        limit: PAGE_SIZE,
      });
      setLinks(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load links.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterClick = (status) => {
    setStatusFilter(status);
    setPage(1);
    fetchLinks({ status, page: 1 });
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    fetchLinks({ page: nextPage });
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchLinks({ search: value, page: 1 });
    }, 350);
  };

  const handleClearSearch = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSearch("");
    setPage(1);
    setSearchParams((prev) => { prev.delete("q"); return prev; }, { replace: true });
    fetchLinks({ search: "", page: 1 });
  };

  useEffect(() => {
    fetchLinks({ search: searchParams.get("q") || "" });
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = (slug, e) => {
    e.stopPropagation();
    const url = shortUrlFor(slug);
    navigator.clipboard.writeText(url).then(
      () => toast.success("Link copied to clipboard."),
      () => toast.error("Couldn't copy the link — copy it manually.")
    );
  };

  const notReady = () => toast.info("This isn't available yet — coming soon.");

  const totalAll = statusFilter === "" ? pagination.total : links.length;
  const rangeStart = links.length ? (pagination.page - 1) * PAGE_SIZE + 1 : 0;
  const rangeEnd = links.length ? rangeStart + links.length - 1 : 0;

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <h1 className="page-title">Links</h1>
          <p className="page-sub">Your branded WhatsApp links. Each one opens a chat with you.</p>
        </div>
        <button className="btn-new-link" onClick={() => navigate("/links/new")}>
          <IconWhatsApp size={15} /> New link <IconChevronDown size={14} />
        </button>
      </div>

      <div className="panel links-panel">
        <div className="links-toolbar">
          <div className="links-search-box">
            <IconSearch size={16} />
            <input
              placeholder="Search links, numbers, or URLs…"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (debounceRef.current) clearTimeout(debounceRef.current);
                  setPage(1);
                  fetchLinks({ page: 1 });
                }
              }}
            />
            {search && (
              <button type="button" className="links-search-clear" onClick={handleClearSearch} title="Clear search">
                <IconClose size={13} />
              </button>
            )}
          </div>

          <div className="links-toolbar-right">
            <div className="filter-pills">
              <button className={`filter-pill ${statusFilter === "" ? "active" : ""}`} onClick={() => handleFilterClick("")}>
                All <span className="pill-count">{totalAll}</span>
              </button>
              <button className={`filter-pill ${statusFilter === "ACTIVE" ? "active" : ""}`} onClick={() => handleFilterClick("ACTIVE")}>
                Published
              </button>
              <button className={`filter-pill ${statusFilter === "ARCHIVED" ? "active" : ""}`} onClick={() => handleFilterClick("ARCHIVED")}>
                Archived
              </button>
            </div>

            <span className="toolbar-divider"></span>

            <div className="view-toggle">
              <button type="button" title="Grid view" onClick={notReady}><IconViewGrid size={15} /></button>
              <button type="button" title="Table view" className="active"><IconViewTable size={15} /></button>
            </div>
            <button type="button" className="more-actions-btn" title="More actions" onClick={notReady}>
              <IconMoreVertical size={17} />
            </button>
          </div>
        </div>

        {error && <Banner type="error" className="banner-inset" onDismiss={() => setError("")}>{error}</Banner>}

        {loading ? (
          <div className="spinner-wrap">Loading links...</div>
        ) : links.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><IconWhatsApp size={22} /></div>
            <div className="empty-title">No links yet</div>
            <div className="empty-body">Create your first branded WhatsApp link to start tracking clicks.</div>
          </div>
        ) : (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Link</th>
                    {isSuperAdmin && <th>Owner</th>}
                    <th>WhatsApp</th>
                    <th>Type</th>
                    <th>Clicks</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="col-chevron"></th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((link) => (
                    <tr key={link.id} className="clickable" onClick={() => navigate(`/links/${link.id}`)}>
                      <td className="link-cell">
                        <div className="link-cell-inner">
                          <span className="link-avatar"><IconWhatsApp size={16} /></span>
                          <div className="link-cell-text">
                            <div className="link-name" title={link.name || link.slug}>{link.name || link.slug}</div>
                            <button className="copy-url-btn" onClick={(e) => handleCopy(link.slug, e)} title="Copy link">
                              <span className="copy-url-text">{shortUrlFor(link.slug).replace(/^https?:\/\//, "")}</span>
                              <IconCopy size={13} />
                            </button>
                          </div>
                        </div>
                      </td>
                      {isSuperAdmin && (
                        <td>
                          <div className="link-name">{link.owner?.name || "—"}</div>
                          <div className="owner-email">{link.owner?.email}</div>
                        </td>
                      )}
                      <td className="num">{link.destinationNumber}</td>
                      <td>
                        <span className="type-pill" style={{ background: "rgb(232,245,242)", color: "rgb(7,94,84)" }}>
                          <IconWhatsApp size={12} /> Chat
                        </span>
                      </td>
                      <td className="num">
                        <span className="clicks-badge">{link.totalClicks?.toLocaleString() ?? 0}</span>
                      </td>
                      <td>
                        {link.status === "ACTIVE" ? (
                          <span className="status-pill published"><span className="status-dot"></span>Published</span>
                        ) : (
                          <span className="status-pill archived">Archived</span>
                        )}
                      </td>
                      <td className="num">{new Date(link.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</td>
                      <td>
                        <button
                          type="button"
                          className="row-chevron-btn"
                          title="View analytics"
                          onClick={(e) => { e.stopPropagation(); navigate(`/links/analytics/${link.id}`); }}
                        >
                          <IconChevronRight size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="links-pagination">
              <span className="pagination-range">
                Showing {rangeStart}&ndash;{rangeEnd} of {pagination.total}
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="pagination-arrow"
                  disabled={pagination.page <= 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  <IconChevronLeft size={14} />
                </button>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`pagination-page ${p === pagination.page ? "active" : ""}`}
                    onClick={() => handlePageChange(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  className="pagination-arrow"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  <IconChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

    </AppShell>
  );
};

export default Links;
