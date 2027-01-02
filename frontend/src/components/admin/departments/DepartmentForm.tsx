import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import FilterDropdown from "../../shared/FilterDropdown";
import MemberPicker, { InitialPasswordField } from "../shared/MemberPicker";
import Modal from "../shared/Modal";
import SearchInput from "../shared/SearchInput";
import {
  buttonPrimary,
  buttonSecondary,
  fieldLabel,
  formError,
  input,
} from "../shared/styles";

import type { Department, Member } from "../../../types/api";
import { errorMessage } from "../../../api/client";

type Props = {
  department: Department | null;
  departments: Department[];
  members: Member[];
  onSave: (
    name: string,
    description: string,
    managerMemberId: number | null,
    password: string,
  ) => Promise<void>;
  onClose: () => void;
};

export default function DepartmentForm({
  department,
  departments,
  members,
  onSave,
  onClose,
}: Props) {
  const [name, setName] = useState(department?.name ?? "");
  const [description, setDescription] = useState(department?.description ?? "");
  const [managerId, setManagerId] = useState("");
  const [step, setStep] = useState<"details" | "manager">("details");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const eligibleManagers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return members.filter((member) => {
      const departmentName =
        departments.find((item) => item.id === member.department_id)?.name ??
        "";
      const matchesSearch =
        `${member.full_name} ${member.email} ${departmentName}`
          .toLowerCase()
          .includes(term);
      const matchesDepartment =
        departmentFilter === "all" ||
        String(member.department_id) === departmentFilter;
      return matchesSearch && matchesDepartment;
    });
  }, [members, departments, search, departmentFilter]);

  function handleDetailsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Department name is required.");
      return;
    }

    const duplicate = departments.some(
      (item) =>
        item.name.toLowerCase() === cleanName.toLowerCase() &&
        item.id !== department?.id,
    );
    if (duplicate) {
      setError("A department with this name already exists.");
      return;
    }

    setError("");
    setStep("manager");
  }

  const selectedMember = members.find(
    (member) => String(member.id) === managerId,
  );
  const needsPassword = selectedMember?.has_account === 0;

  async function handleSave() {
    if (!managerId && !department) {
      setError("Select one active member to manage this department.");
      return;
    }

    if (needsPassword && password.length < 8) {
      setError("Enter an initial password of at least 8 characters.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave(
        name.trim(),
        description.trim(),
        managerId ? Number(managerId) : null,
        needsPassword ? password : "",
      );
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  if (step === "details") {
    return (
      <Modal
        title={department ? "Edit department" : "Create a department"}
        intro="Step 1 of 2: name and description."
        onClose={onClose}
      >
        <form onSubmit={handleDetailsSubmit} className="space-y-5">
          <label className={fieldLabel}>
            Department name *
            <input
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              placeholder="e.g. Development"
              className={input}
              required
            />
          </label>

          <label className={fieldLabel}>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What do its members learn and build?"
              rows={4}
              className={input}
            />
          </label>

          {error && (
            <p role="alert" className={formError}>
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
            <button type="button" onClick={onClose} className={buttonSecondary}>
              Cancel
            </button>
            <button type="submit" className={buttonPrimary}>
              Next
            </button>
          </div>
        </form>
      </Modal>
    );
  }

  return (
    <Modal
      title={department ? "Change the manager" : "Choose a manager"}
      intro={`Step 2 of 2: an active member from another department${department ? ", or nobody to keep the current one" : ""}.`}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={() => {
              setStep("details");
              setError("");
            }}
            className={`${buttonSecondary} mr-auto`}
          >
            <ArrowLeft size={16} />
            Back
          </button>
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || (!managerId && !department)}
            className={buttonPrimary}
          >
            {department ? "Save changes" : "Create department"}
          </button>
        </>
      }
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by name or department"
          label="Search members by name or department"
        />
        <FilterDropdown
          value={departmentFilter}
          onChange={setDepartmentFilter}
          label="Department"
          className="sm:w-56"
          options={[
            { label: "All departments", value: "all" },
            ...departments.map((item) => ({
              label: item.name,
              value: String(item.id),
            })),
          ]}
        />
      </div>

      {/* A new search or filter starts again from the first page. */}
      <MemberPicker
        key={`${departmentFilter} ${search}`}
        members={eligibleManagers}
        value={managerId}
        onChange={(id) => {
          setManagerId(id);
          setError("");
        }}
        emptyText="No active members found for this search and department."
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
