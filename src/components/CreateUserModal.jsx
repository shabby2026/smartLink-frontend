import { useEffect, useState } from "react";
import { createUser, getPermissions } from "../services/admin";
import { useToast } from "./toast/ToastProvider";
import Banner from "./Banner";
import "./CreateLinkModal.css";

const ROLE_LABEL = { ADMIN: "Admin", MEMBER: "Member" };

const CreateUserModal = ({ onClose, onCreated }) => {
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [permissions, setPermissions] = useState([]);
  const [catalog, setCatalog] = useState({ permissions: [], defaults: {} });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPermissions().then((res) => {
      setCatalog(res.data);
      setPermissions(res.data.defaults.MEMBER || []);
    });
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
      const res = await createUser({ name, email, role, permissions });
      toast.success("User created.");
      onCreated(res.data);
    } catch (err) {
      const message = err.response?.data?.message || "Failed to create user.";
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
            <p className="modal-title">Create a user</p>
            <p className="modal-sub">Only a SuperAdmin can create logins. A temporary password is generated for you to share.</p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}

          <div className="field">
            <label>Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Lee" required autoFocus />
          </div>
          <div className="field">
            <label>Email address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jordan@company.com" required />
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
              {loading ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateUserModal;
