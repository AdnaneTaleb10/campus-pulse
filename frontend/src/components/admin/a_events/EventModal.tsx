import EventForm from "./EventForm";
import Modal from "../shared/Modal";
import type { ClubEvent, Department, EventInput } from "../../../types/api";

type Props = {
  event: ClubEvent | null;
  departments: Department[];
  departmentId: number | null;
  canChooseDepartment: boolean;
  onClose: () => void;
  onSave: (data: EventInput) => Promise<void>;
};

export default function EventModal({
  event,
  departments,
  departmentId,
  canChooseDepartment,
  onClose,
  onSave,
}: Props) {
  return (
    <Modal
      title={event ? "Edit event" : "Create an event"}
      intro={event?.title}
      onClose={onClose}
    >
      <EventForm
        initialEvent={event}
        departments={departments}
        departmentId={departmentId}
        canChooseDepartment={canChooseDepartment}
        onSubmit={onSave}
        onCancel={onClose}
      />
    </Modal>
  );
}
