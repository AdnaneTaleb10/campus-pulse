import { useState, type FormEvent } from "react";
import { api, errorMessage } from "../../../api/client";
import { useToast } from "../../../context/toast";
import Modal from "./Modal";
import {
  buttonPrimary,
  buttonSecondary,
  fieldLabel,
  formError,
  input,
} from "./styles";

const FIELDS = [
  { name: "current", label: "Current password", auto: "current-password" },
  { name: "next", label: "New password", auto: "new-password" },
  { name: "confirm", label: "Confirm new password", auto: "new-password" },
] as const;

export default function ChangePasswordDialog({
  onClose,
}: {
  onClose: () => void;
}) {
  const showToast = useToast();
  const [values, setValues] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (values.next.length < 8) {
      setError("The new password must be at least 8 characters.");
      return;
    }

    if (values.next !== values.confirm) {
      setError("The new passwords do not match.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await api("/auth/password", {
        method: "POST",
        body: { current_password: values.current, new_password: values.next },
      });
      showToast("success", "Password changed. Other devices were signed out.");
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal title="Change password" size="sm" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className={formError}>
            {error}
          </p>
        )}

        {FIELDS.map((field) => (
          <label key={field.name} className={fieldLabel}>
            {field.label}
            <input
              type="password"
              name={field.name}
              autoComplete={field.auto}
              required
              value={values[field.name]}
              onChange={(event) =>
                setValues({ ...values, [field.name]: event.target.value })
              }
              className={input}
            />
          </label>
        ))}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={buttonPrimary}>
            {saving ? "Saving..." : "Change password"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
