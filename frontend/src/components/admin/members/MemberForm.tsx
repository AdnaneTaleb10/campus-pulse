import { useState } from "react";
import type { FormEvent } from "react";
import type { Department, Member, MemberInput } from "../../../types/api";

type MemberFormProps = {
  member: Member | null;
  departments: Department[];
  fixedDepartmentId: number | null;
  onSubmit: (data: MemberInput) => void;
  onCancel: () => void;
};

export default function MemberForm({
  member,
  departments,
  fixedDepartmentId,
  onSubmit,
  onCancel,
}: MemberFormProps) {
  const [full_name, setFullName] = useState(member?.full_name ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [phone, setPhone] = useState(member?.phone ?? "");
  const [departmentId, setDepartmentId] = useState(
    member?.department_id ?? fixedDepartmentId ?? departments[0]?.id ?? 0,
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!full_name.trim() || !email.trim() || !phone.trim() || !departmentId) {
      return;
    }

    onSubmit({
      full_name: full_name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      department_id: departmentId,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Full Name
        </label>
        <input
          required
          value={full_name}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Enter full name"
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email
        </label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter email address"
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Phone
        </label>
        <input
          required
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter phone number"
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Department
        </label>

        <select
          required
          value={departmentId}
          disabled={fixedDepartmentId !== null}
          onChange={(e) => setDepartmentId(Number(e.target.value))}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 bg-white disabled:bg-gray-100 disabled:text-gray-500"
        >
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </select>

        {fixedDepartmentId !== null && (
          <p className="text-xs text-gray-400 mt-1">
            You can only manage members of your department.
          </p>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
        >
          {member ? "Save Changes" : "Add Member"}
        </button>
      </div>
    </form>
  );
}
