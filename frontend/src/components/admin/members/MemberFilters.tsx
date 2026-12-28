
import { Search, Filter } from "lucide-react";
import type { Department } from "../../../data/departmentsData";

type MemberFiltersProps = {
    search: string;
    setSearch: (value: string) => void;
    departmentFilter: string;
    setDepartmentFilter: (value: string) => void;
    statusFilter: string;
    setStatusFilter: (value: string) => void;
    departments: Department[];
};

export default function MemberFilters({
                                          search,
                                          setSearch,
                                          departmentFilter,
                                          setDepartmentFilter,
                                          statusFilter,
                                          setStatusFilter,
                                          departments,
                                      }: MemberFiltersProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
                <Filter size={18} className="text-indigo-600" />
                <h3 className="font-semibold text-gray-800">Search & Filters</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                        type="text"
                        placeholder="Search members..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                    <option value="all">All Departments</option>
                    {departments.map((department) => (
                        <option key={department.id} value={department.id}>
                            {department.name}
                        </option>
                    ))}
                </select>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                    <option value="all">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
            </div>
        </div>
    );
}
