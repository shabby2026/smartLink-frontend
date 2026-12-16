import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import ConfirmDialog from "../components/ConfirmDialog";
import { IconGlobe, IconPower } from "../components/icons";
import { useToast } from "../components/toast/ToastProvider";
import { getAllCountries, updateCountryStatus } from "../services/countries";
import Banner from "../components/Banner";
import "../components/shared.css";
import "./Countries.css";

const Countries = () => {
  const toast = useToast();
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAllCountries();
      setCountries(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load countries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleStatus = async (country) => {
    try {
      const activating = country.status === "INACTIVE";
      await updateCountryStatus(country.id, activating ? "ACTIVE" : "INACTIVE");
      toast.success(activating ? "Country enabled." : "Country disabled.");
      await load();
    } catch (err) {
      const message = err.response?.data?.message || "Failed to update country.";
      setError(message);
      toast.error(message);
    } finally {
      setConfirmAction(null);
    }
  };

  const askToggleStatus = (country) => {
    const activating = country.status === "INACTIVE";
    setConfirmAction({
      title: activating ? "Enable this country?" : "Disable this country?",
      body: activating
        ? `${country.name} (+${country.dialCode}) will appear again in the country picker when creating or editing links.`
        : `${country.name} (+${country.dialCode}) will no longer appear in the country picker. Links already using it are not affected.`,
      confirmLabel: activating ? "Enable" : "Disable",
      tone: activating ? "default" : "danger",
      run: () => handleToggleStatus(country),
    });
  };

  const filtered = query.trim()
    ? countries.filter(
        (c) =>
          c.name.toLowerCase().includes(query.trim().toLowerCase()) ||
          c.dialCode.includes(query.trim()) ||
          c.alpha.toLowerCase().includes(query.trim().toLowerCase())
      )
    : countries;

  const activeCount = countries.filter((c) => c.status === "ACTIVE").length;

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <h1 className="page-title">Countries</h1>
          <p className="page-sub">Control which country codes show up in the link-creation picker.</p>
        </div>
      </div>

      {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}

      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-title">All Countries</p>
            <p className="panel-sub">{activeCount} active of {countries.length}</p>
          </div>
          <input
            type="text"
            className="countries-search"
            placeholder="Search country, code or ISO..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="spinner-wrap">Loading countries...</div>
        ) : (
          <div className="countries-list">
            {filtered.map((c) => (
              <div className="country-row" key={c.id}>
                <span className="country-flag">{c.flag}</span>
                <div className="country-row-main">
                  <div className="country-row-top">
                    <span className="country-row-name">{c.name}</span>
                    <span className="country-row-code">+{c.dialCode}</span>
                    {c.status === "ACTIVE" ? (
                      <span className="pill published"><span className="dot"></span>Active</span>
                    ) : (
                      <span className="pill archived">Inactive</span>
                    )}
                  </div>
                  <div className="country-row-meta">
                    <span>{c.alpha}</span>
                  </div>
                </div>
                <div className="row-actions">
                  <button
                    className={`icon-action-btn ${c.status === "INACTIVE" ? "" : "danger"}`}
                    onClick={() => askToggleStatus(c)}
                    title={c.status === "INACTIVE" ? "Enable country" : "Disable country"}
                  >
                    <IconPower size={14} />
                  </button>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="countries-empty">
                <IconGlobe size={20} /> No countries match "{query}".
              </div>
            )}
          </div>
        )}
      </div>

      {confirmAction && (
        <ConfirmDialog
          title={confirmAction.title}
          body={confirmAction.body}
          confirmLabel={confirmAction.confirmLabel}
          tone={confirmAction.tone}
          onClose={() => setConfirmAction(null)}
          onConfirm={confirmAction.run}
        />
      )}
    </AppShell>
  );
};

export default Countries;
