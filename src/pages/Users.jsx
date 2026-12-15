import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import CreateUserModal from "../components/CreateUserModal";
import EditUserModal from "../components/EditUserModal";
import ConfirmDialog from "../components/ConfirmDialog";
import { IconCopy, IconPencil, IconKey, IconPower, IconShield, IconUsers as IconUsersGroup, IconPlus } from "../components/icons";
import { useToast } from "../components/toast/ToastProvider";
import { getUsers, updateUser, resetUserPassword } from "../services/admin";
import Banner from "../components/Banner";
import "../components/shared.css";
import "./Users.css";

const ROLE_STYLE = {
  SUPERADMIN: { label: "SuperAdmin", bg: "rgb(232,245,242)", fg: "rgb(7,94,84)" },
  ADMIN: { label: "Admin", bg: "rgb(239,246,255)", fg: "rgb(37,99,235)" },
  MEMBER: { label: "Member", bg: "rgb(243,240,255)", fg: "rgb(124,58,237)" },
};

const AVATAR_COLORS = [
  { bg: "rgb(232,245,242)", fg: "rgb(7,94,84)" },
  { bg: "rgb(239,246,255)", fg: "rgb(37,99,235)" },
  { bg: "rgb(243,240,255)", fg: "rgb(124,58,237)" },
  { bg: "rgb(254,248,232)", fg: "rgb(154,99,18)" },
  { bg: "rgb(253,235,243)", fg: "rgb(193,53,132)" },
];
const avatarColor = (seed) => AVATAR_COLORS[seed % AVATAR_COLORS.length];
const initials = (name) => (name || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");

const Users = () => {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [tempPasswordNotice, setTempPasswordNotice] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getUsers();
      setUsers(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleStatus = async (user) => {
    try {
      const activating = user.status === "INACTIVE";
      await updateUser(user.id, { status: activating ? "ACTIVE" : "INACTIVE" });
      toast.success(activating ? "User activated." : "User deactivated.");
      await load();
    } catch (err) {
      const message = err.response?.data?.message || "Failed to update user.";
      setError(message);
      toast.error(message);
    } finally {
      setConfirmAction(null);
    }
  };

  const handleResetPassword = async (user) => {
    try {
      const res = await resetUserPassword(user.id);
      setTempPasswordNotice({ email: user.email, password: res.data.temporaryPassword });
      toast.success("Password reset.");
    } catch (err) {
      const message = err.response?.data?.message || "Failed to reset password.";
      setError(message);
      toast.error(message);
    } finally {
      setConfirmAction(null);
    }
  };

  const askResetPassword = (user) => setConfirmAction({
    type: "reset",
    title: "Reset this user's password?",
    body: `A new temporary password will be generated for ${user.name} (${user.email}). Their current password stops working immediately.`,
    confirmLabel: "Reset password",
    tone: "default",
    run: () => handleResetPassword(user),
  });

  const askToggleStatus = (user) => {
    const activating = user.status === "INACTIVE";
    setConfirmAction({
      type: "toggle",
      title: activating ? "Activate this user?" : "Deactivate this user?",
      body: activating
        ? `${user.name} (${user.email}) will be able to log in again.`
        : `${user.name} (${user.email}) will be signed out and won't be able to log in until reactivated.`,
      confirmLabel: activating ? "Activate" : "Deactivate",
      tone: activating ? "default" : "danger",
      run: () => handleToggleStatus(user),
    });
  };

  const handleCopyPassword = (password) => {
    navigator.clipboard.writeText(password).then(
      () => toast.success("Password copied to clipboard."),
      () => toast.error("Couldn't copy — copy it manually.")
    );
  };

  const activeCount = users.filter((u) => u.status === "ACTIVE" || !u.status).length;
  const adminCount = users.filter((u) => u.role === "ADMIN" || u.role === "SUPERADMIN").length;

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-sub">Create and manage logins. Only a SuperAdmin can add new users.</p>
        </div>
        <button className="btn-new-link" onClick={() => setShowCreate(true)}>
          <IconPlus size={15} /> New user
        </button>
      </div>

      {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}
      {tempPasswordNotice && (
        <Banner type="success" onDismiss={() => setTempPasswordNotice(null)}>
          Temporary password for <strong>{tempPasswordNotice.email}</strong>: <code>{tempPasswordNotice.password}</code>
          <button className="icon-copy-btn" onClick={() => handleCopyPassword(tempPasswordNotice.password)} title="Copy password">
            <IconCopy size={12} />
          </button>
          {" "}— share this with them directly; it won't be shown again.
        </Banner>
      )}

      <div className="stat-grid users-stat-grid">
        <div className="dash-stat-card">
          <div className="dash-stat-top"><div className="dash-stat-icon" style={{ background: "rgb(232,245,242)", color: "rgb(7,94,84)" }}><IconUsersGroup size={18} /></div></div>
          <div className="dash-stat-body">
            <div className="dash-stat-label">Total Users</div>
            <div className="dash-stat-value tabular">{users.length}</div>
          </div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-top"><div className="dash-stat-icon" style={{ background: "rgb(237,252,242)", color: "rgb(13,124,66)" }}><IconPower size={18} /></div></div>
          <div className="dash-stat-body">
            <div className="dash-stat-label">Active</div>
            <div className="dash-stat-value tabular">{activeCount}</div>
          </div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-top"><div className="dash-stat-icon" style={{ background: "rgb(239,246,255)", color: "rgb(37,99,235)" }}><IconShield size={18} /></div></div>
          <div className="dash-stat-body">
            <div className="dash-stat-label">Admins</div>
            <div className="dash-stat-value tabular">{adminCount}</div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-title">All Users</p>
            <p className="panel-sub">{users.length} user{users.length === 1 ? "" : "s"}</p>
          </div>
        </div>

        {loading ? (
          <div className="spinner-wrap">Loading users...</div>
        ) : (
          <div className="users-list">
            {users.map((u, i) => {
              const role = ROLE_STYLE[u.role] || { label: u.role, bg: "var(--color-hairline)", fg: "var(--color-muted)" };
              const avatar = avatarColor(i);
              return (
                <div className="user-row" key={u.id}>
                  <span className="user-avatar" style={{ background: avatar.bg, color: avatar.fg }}>{initials(u.name)}</span>
                  <div className="user-row-main">
                    <div className="user-row-top">
                      <span className="user-row-name">{u.name}</span>
                      <span className="user-role-pill" style={{ background: role.bg, color: role.fg }}>{u.role === "SUPERADMIN" && <IconShield size={11} />} {role.label}</span>
                      {u.status === "ACTIVE" || !u.status ? (
                        <span className="pill published"><span className="dot"></span>Active</span>
                      ) : (
                        <span className="pill archived">Inactive</span>
                      )}
                    </div>
                    <div className="user-row-meta">
                      <span>{u.email}</span>
                      <span>&middot; Joined {new Date(u.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</span>
                    </div>
                  </div>
                  {u.role !== "SUPERADMIN" && (
                    <div className="row-actions">
                      <button className="icon-action-btn" onClick={() => setEditingUser(u)} title="Edit user">
                        <IconPencil size={14} />
                      </button>
                      <button className="icon-action-btn" onClick={() => askResetPassword(u)} title="Reset password">
                        <IconKey size={14} />
                      </button>
                      <button
                        className={`icon-action-btn ${u.status === "INACTIVE" ? "" : "danger"}`}
                        onClick={() => askToggleStatus(u)}
                        title={u.status === "INACTIVE" ? "Activate user" : "Deactivate user"}
                      >
                        <IconPower size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showCreate && (
        <CreateUserModal
          onClose={() => setShowCreate(false)}
          onCreated={({ account, temporaryPassword }) => {
            setShowCreate(false);
            setTempPasswordNotice({ email: account.email, password: temporaryPassword });
            load();
          }}
        />
      )}

      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onUpdated={() => {
            setEditingUser(null);
            load();
          }}
        />
      )}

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

export default Users;
