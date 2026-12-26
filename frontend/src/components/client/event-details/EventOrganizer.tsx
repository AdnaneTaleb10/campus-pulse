type EventOrganizerProps = {
  departmentName: string | null;
};

function EventOrganizer({ departmentName }: EventOrganizerProps) {
  const name = departmentName || "CampusPulse";
  const initial = name.charAt(0).toUpperCase();

  return (
    <aside className="rounded-2xl bg-white p-6 shadow-lg">
      <h2 className="mb-4 text-lg font-semibold text-gray-800">Organized By</h2>

      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary text-xl font-bold text-white">
          {initial}
        </div>

        <div>
          <p className="font-semibold text-gray-800">{name}</p>
          <p className="text-sm text-gray-500">Organizing Department</p>
        </div>
      </div>
    </aside>
  );
}

export default EventOrganizer;
