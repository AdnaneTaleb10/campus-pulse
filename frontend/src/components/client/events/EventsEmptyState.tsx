import { Frown } from "lucide-react";

function EventsEmptyState() {
  return (
    <div className="py-16 text-center">
      <Frown size={80} className="mx-auto mb-4 text-gray-300" />

      <h3 className="text-xl font-semibold text-gray-600">No events found</h3>

      <p className="text-gray-400">Try adjusting your search or filters.</p>
    </div>
  );
}

export default EventsEmptyState;
