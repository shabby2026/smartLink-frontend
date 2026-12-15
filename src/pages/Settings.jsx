import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuthStore } from "../store/authStore";
import { useToast } from "../components/toast/ToastProvider";
import { updateMe, changePassword } from "../services/auth";
import { resetUserPassword } from "../services/admin";
import { IconEye, IconEyeOff, IconClock2, IconTrash, IconChevronLeft, IconKey, IconCopy } from "../components/icons";
import Banner from "../components/Banner";
import "../components/shared.css";
import "./Settings.css";

const LANGUAGES = [
  { value: "en", label: "English" },
];

// A curated set covering major regions/business hubs rather than the full
// ~400-zone IANA list — the account's current zone is always included even
// if it falls outside this set, so a saved value never silently disappears.
const COMMON_TIMEZONES = [
  "Asia/Calcutta", "Asia/Dubai", "Asia/Dhaka", "Asia/Karachi", "Asia/Kathmandu",
  "Asia/Singapore", "Asia/Hong_Kong", "Asia/Shanghai", "Asia/Tokyo", "Asia/Seoul",
  "Asia/Bangkok", "Asia/Jakarta",
  "Europe/London", "Europe/Paris", "Europe/Berlin", "Europe/Madrid", "Europe/Rome",
  "Europe/Moscow", "Europe/Istanbul",
  "Africa/Cairo", "Africa/Lagos", "Africa/Johannesburg",
  "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
  "America/Sao_Paulo", "America/Mexico_City", "America/Toronto",
  "Australia/Sydney", "Australia/Perth", "Pacific/Auckland",
  "UTC",
];

const timezoneLabel = (tz) => {
  const offset = (() => {
    try {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" }).formatToParts(new Date());
      return parts.find((p) => p.type === "timeZoneName")?.value || "";
    } catch {
      return "";
    }
  })();
  return `${tz.replace(/_/g, " ")}${offset ? ` (${offset})` : ""}`;
};

const Settings = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const account = useAuthStore((s) => s.account);
  const updateAccount = useAuthStore((s) => s.updateAccount);

  const [name, setName] = useState(account?.name || "");
  const [timezone, setTimezone] = useState(account?.timezone || "Asia/Calcutta");
  const [locale, setLocale] = useState(account?.locale || "en");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [showDirectReset, setShowDirectReset] = useState(false);
  const [tempPasswordNotice, setTempPasswordNotice] = useState(null);
  const [showSaveProfileConfirm, setShowSaveProfileConfirm] = useState(false);
  const [showChangePasswordConfirm, setShowChangePasswordConfirm] = useState(false);

  const timezoneOptions = COMMON_TIMEZONES.includes(timezone) ? COMMON_TIMEZONES : [timezone, ...COMMON_TIMEZONES];

  const handleSaveProfileSubmit = (e) => {
    e.preventDefault();
    setShowSaveProfileConfirm(true);
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const res = await updateMe({ name, timezone, locale });
      updateAccount(res.data);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
      setShowSaveProfileConfirm(false);
    }
  };

  const handleChangePasswordSubmit = (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords don't match.");
      return;
    }
    setShowChangePasswordConfirm(true);
  };

  const handleChangePassword = async () => {
    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      toast.success("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password.");
    } finally {
      setSavingPassword(false);
      setShowChangePasswordConfirm(false);
    }
  };

  const handleDirectReset = async () => {
    try {
      const res = await resetUserPassword(account.id);
      setTempPasswordNotice(res.data.temporaryPassword);
      toast.success("Password reset.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setShowDirectReset(false);
    }
  };

  const handleCopyTempPassword = () => {
    navigator.clipboard.writeText(tempPasswordNotice).then(
      () => toast.success("Password copied to clipboard."),
      () => toast.error("Couldn't copy — copy it manually.")
    );
  };

  const initials = (account?.name || "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const memberSince = account?.createdAt
    ? new Date(account.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
    : "—";

  return (
    <AppShell>
      <div className="crumb" onClick={() => navigate("/dashboard")}><IconChevronLeft size={14} /> Back to Dashboard</div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Your account information and preferences</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="settings-col">
          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-title">Profile</p>
                <p className="panel-sub">How you appear across the app</p>
              </div>
            </div>
            <form className="panel-body" onSubmit={handleSaveProfileSubmit}>
              <div className="field">
                <label>Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={100} />
              </div>
              <div className="field">
                <label htmlFor="settings-timezone">Reporting time zone</label>
                <div className="field-select-wrap">
                  <select id="settings-timezone" className="field-select with-icon" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                    {timezoneOptions.map((tz) => (
                      <option key={tz} value={tz}>{timezoneLabel(tz)}</option>
                    ))}
                  </select>
                  <span className="field-select-icon"><IconClock2 size={14} /></span>
                </div>
                <p className="hint">Analytics groups days and date ranges by this time zone.</p>
              </div>
              <div className="field">
                <label htmlFor="settings-locale">Language</label>
                <select id="settings-locale" className="field-select" value={locale} onChange={(e) => setLocale(e.target.value)}>
                  {LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
                <p className="hint">Saved to your account — the app's text stays in English for now until translations are added.</p>
              </div>
              <div className="field-actions-right">
                <button className="btn-primary" type="submit" disabled={savingProfile}>
                  {savingProfile ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-title">Email address</p>
                <p className="panel-sub">You sign in with this address</p>
              </div>
            </div>
            <div className="panel-body">
              <div className="email-tile">
                <div>
                  <p className="email-tile-label">Current email</p>
                  <p className="email-tile-value">{account?.email}</p>
                </div>
                <span className="pill published"><span className="dot"></span>Verified</span>
              </div>
              <p className="hint" style={{ marginTop: 12 }}>
                Changing your sign-in email isn't available yet — contact your SuperAdmin if this needs to change.
              </p>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-title">Reset Password</p>
                <p className="panel-sub">Change the password you sign in with</p>
              </div>
            </div>
            <form className="panel-body" onSubmit={handleChangePasswordSubmit}>
              <div className="field">
                <label>Current password</label>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="settings-new-password">New password</label>
                <div className="password-field">
                  <input
                    id="settings-new-password"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="password-field-eye"
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                    aria-pressed={showNewPassword}
                    onClick={() => setShowNewPassword((v) => !v)}
                  >
                    {showNewPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                  </button>
                </div>
                <p className="hint">At least 8 characters.</p>
              </div>
              <div className="field">
                <label htmlFor="settings-confirm-password">Confirm new password</label>
                <div className="password-field">
                  <input
                    id="settings-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-field-eye"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    aria-pressed={showConfirmPassword}
                    onClick={() => setShowConfirmPassword((v) => !v)}
                  >
                    {showConfirmPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                  </button>
                </div>
              </div>
              <div className="field-actions-right">
                <button className="btn-primary" type="submit" disabled={savingPassword}>
                  {savingPassword ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>
          </div>

          {account?.role === "SUPERADMIN" && (
            <div className="panel">
              <div className="panel-head">
                <div>
                  <p className="panel-title">Direct Password Reset</p>
                  <p className="panel-sub">Generate a new temporary password without entering your current one</p>
                </div>
              </div>
              <div className="panel-body">
                {tempPasswordNotice && (
                  <Banner type="success" onDismiss={() => setTempPasswordNotice(null)}>
                    New temporary password: <code>{tempPasswordNotice}</code>
                    <button className="icon-copy-btn" onClick={handleCopyTempPassword} title="Copy password">
                      <IconCopy size={12} />
                    </button>
                    {" "}— save this now; it won't be shown again.
                  </Banner>
                )}
                <p className="hint" style={{ marginBottom: 16 }}>
                  As SuperAdmin, you can reset your own password directly — a new random password replaces your current one immediately.
                </p>
                <button type="button" className="btn-ghost" onClick={() => setShowDirectReset(true)}>
                  <IconKey size={15} /> Reset my password
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="settings-col settings-col-side">
          <div className="panel">
            <div className="panel-head">
              <p className="panel-title">Account</p>
            </div>
            <div className="panel-body">
              <div className="acct-summary">
                <div className="acct-summary-avatar">{initials}</div>
                <div className="acct-summary-text">
                  <p className="acct-summary-name">{account?.name}</p>
                  <p className="acct-summary-email">{account?.email}</p>
                </div>
              </div>
              <dl className="acct-summary-dl">
                <div className="acct-summary-row">
                  <dt>Member since</dt>
                  <dd>{memberSince}</dd>
                </div>
                <div className="acct-summary-row">
                  <dt>Sign-in method</dt>
                  <dd>Password</dd>
                </div>
                <div className="acct-summary-row">
                  <dt>Role</dt>
                  <dd>{account?.role === "SUPERADMIN" ? "SuperAdmin" : account?.role === "ADMIN" ? "Admin" : "Member"}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="delete-account-wrap">
            <button type="button" className="delete-account-btn" title="Not available yet" disabled>
              <IconTrash size={15} /> Delete account
            </button>
          </div>
        </div>
      </div>

      {showSaveProfileConfirm && (
        <ConfirmDialog
          title="Save profile changes?"
          body="Your name, time zone, and language will be updated."
          confirmLabel="Save changes"
          tone="default"
          onClose={() => setShowSaveProfileConfirm(false)}
          onConfirm={handleSaveProfile}
        />
      )}

      {showChangePasswordConfirm && (
        <ConfirmDialog
          title="Update your password?"
          body="You'll sign in with the new password from now on."
          confirmLabel="Update password"
          tone="default"
          onClose={() => setShowChangePasswordConfirm(false)}
          onConfirm={handleChangePassword}
        />
      )}

      {showDirectReset && (
        <ConfirmDialog
          title="Reset your password?"
          body="A new temporary password will be generated and your current password stops working immediately. You'll need to sign in again with the new one."
          confirmLabel="Reset password"
          tone="danger"
          onClose={() => setShowDirectReset(false)}
          onConfirm={handleDirectReset}
        />
      )}
    </AppShell>
  );
};

export default Settings;
