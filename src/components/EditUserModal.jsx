import { useEffect, useState } from "react";
import { updateUser, getPermissions } from "../services/admin";
import { useToast } from "./toast/ToastProvider";
import Banner from "./Banner";
import "./CreateLinkModal.css";

const ROLE_LABEL = { ADMIN: "Admin", MEMBER: "Member" };

const EditUserModal = ({ user, onClose, onUpdated }) => {
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [permissions, setPermissions] = useState(user.permissions || []);
  const [catalog, setCatalog] = useState({ permissions: [], defaults: {} });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPermissions().then((res) => setCatalog(res.data));
  }, []);

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setPermissions(catalog.defaults[nextRole] || []);
  };

  const togglePermission = (perm) => {
    setPermissions((prev) => (prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await updateUser(user.id, { name, role, permissions });
      toast.success("User updated.");
      onUpdated(res.data);
    } catch (err) {
      const message = err.response?.data?.message || "Failed to update user.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p className="modal-title">Edit user</p>
            <p className="modal-sub">Update {user.email}'s role and permissions.</p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}

          <div className="field">
            <label>Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
          </div>
          <div className="field">
            <label>Email address</label>
            <input value={user.email} disabled />
          </div>
          <div className="field">
            <label>Role</label>
            <div className="role-pick">
              {["ADMIN", "MEMBER"].map((r) => (
                <button
                  type="button"
                  key={r}
                  className={`role-pick-opt ${role === r ? "active" : ""}`}
                  onClick={() => handleRoleChange(r)}
                >
                  {ROLE_LABEL[r]}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>Permissions</label>
            <div className="perm-list">
              {catalog.permissions.map((perm) => (
                <label className="perm-row" key={perm}>
                  <input type="checkbox" checked={permissions.includes(perm)} onChange={() => togglePermission(perm)} />
                  <span>{perm}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;
