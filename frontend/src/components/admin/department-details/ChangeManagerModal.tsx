import { useMemo, useState } from "react";

import type { Department, Member } from "../../../types/api";
import { errorMessage } from "../../../api/client";
import MemberPicker, { InitialPasswordField } from "../shared/MemberPicker";
import Modal from "../shared/Modal";
import SearchInput from "../shared/SearchInput";
import { buttonPrimary, buttonSecondary, formError } from "../shared/styles";

type Props = {
  department: Department;
  allMembers: Member[];
  newManagerId: string;
  onManagerChange: (id: string) => void;
  onClose: () => void;
  onSave: (password: string) => Promise<void>;
};

export default function ChangeManagerModal({
  department,
  allMembers,
  newManagerId,
  onManagerChange,
  onClose,
  onSave,
}: Props) {
  const [search, setSearch] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const activeMembers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return allMembers.filter(
      (member) =>
        member.department_id === department.id &&
        member.status === "active" &&
        !member.is_manager &&
        member.account_role !== "HR" &&
        member.account_role !== "Club Leader" &&
        `${member.full_name} ${member.email}`.toLowerCase().includes(term),
    );
  }, [allMembers, department.id, search]);

  const selectedMember = activeMembers.find(
    (member) => String(member.id) === newManagerId,
  );
  const needsPassword = selectedMember?.has_account === 0;

  async function handleSave() {
    if (needsPassword && password.length < 8) {
      setError("Enter an initial password of at least 8 characters.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave(needsPassword ? password : "");
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Change department manager"
      intro={`Select an active member of ${department.name}.`}
      size="lg"
      closeOnBackdrop
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !selectedMember}
            className={buttonPrimary}
          >
            Save changes
          </button>
        </>
      }
    >
      <div className="mb-4 flex">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            onManagerChange("");
          }}
          placeholder="Search by name or email"
          label="Search active members"
        />
      </div>

      {/* A new search starts again from the first page. */}
      <MemberPicker
        key={search}
        members={activeMembers}
        value={newManagerId}
        onChange={onManagerChange}
        emptyText="No active members found in this department."
      />

      {needsPassword && (
        <InitialPasswordField value={password} onChange={setPassword} />
      )}

      {error && (
        <p role="alert" className={`mt-4 ${formError}`}>
          {error}
        </p>
      )}
    </Modal>
  );
}
