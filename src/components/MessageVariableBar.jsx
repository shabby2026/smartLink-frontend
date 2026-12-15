import { useState } from "react";
import "./MessageVariableBar.css";

const PRESET_VARIABLES = ["name", "product", "code", "source"];

// Inserts {{variable}} at the textarea's current cursor position (replacing
// any current selection), matching how a real merge-field picker behaves —
// not just appended to the end, which would be wrong if the cursor is
// mid-message.
const insertAtCursor = (textarea, value, setValue, token) => {
  const start = textarea.selectionStart ?? value.length;
  const end = textarea.selectionEnd ?? value.length;
  const next = `${value.slice(0, start)}${token}${value.slice(end)}`;
  setValue(next);
  requestAnimationFrame(() => {
    textarea.focus();
    const caret = start + token.length;
    textarea.setSelectionRange(caret, caret);
  });
};

const MessageVariableBar = ({ textareaRef, value, onChange }) => {
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState("");

  const handleInsert = (name) => {
    if (!textareaRef.current) return;
    insertAtCursor(textareaRef.current, value, onChange, `{{${name}}}`);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const name = customName.trim().replace(/[^a-zA-Z0-9_]/g, "");
    if (name) handleInsert(name);
    setCustomName("");
    setCustomOpen(false);
  };

  return (
    <div className="mvb-row">
      <span className="mvb-label">Insert variable</span>
      {PRESET_VARIABLES.map((name) => (
        <button type="button" key={name} className="mvb-chip" onClick={() => handleInsert(name)}>
          <span className="mvb-plus">+</span><span className="mvb-name">{name}</span>
        </button>
      ))}
      {customOpen ? (
        <form className="mvb-custom-form" onSubmit={handleCustomSubmit}>
          <input
            autoFocus
            className="mvb-custom-input"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            onBlur={() => !customName && setCustomOpen(false)}
            placeholder="variable_name"
          />
        </form>
      ) : (
        <button type="button" className="mvb-chip" onClick={() => setCustomOpen(true)}>
          <span className="mvb-plus">+</span>Custom…
        </button>
      )}
    </div>
  );
};

export default MessageVariableBar;
