import { Flame } from "lucide-react";
import { Modal } from "./Modal";

type Props = { title: string; message: string; confirmText: string; onCancel: () => void; onConfirm: () => void };

export function ConfirmDialog({ title, message, confirmText, onCancel, onConfirm }: Props) {
  return (
    <Modal onClose={onCancel} labelledBy="confirm-title" role="alertdialog" className="modal-confirm">
      <div className="confirm-mark">
        <Flame size={18} />
      </div>
      <h2 id="confirm-title">{title}</h2>
      <p>{message}</p>
      <div className="modal-actions">
        <button type="button" className="btn-quiet" data-autofocus onClick={onCancel}>
          Conservar
        </button>
        <button type="button" className="btn-danger" onClick={onConfirm}>
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
