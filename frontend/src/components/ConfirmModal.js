import React from 'react';
import Modal from './Modal';

/**
 * Reusable confirmation modal component.
 * Used for delete confirmations and other destructive actions.
 */
function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar Exclusao',
  message = 'Tem certeza que deseja excluir este item?',
  warning = 'Esta acao nao pode ser desfeita.',
  confirmLabel = 'Excluir',
  cancelLabel = 'Cancelar',
  confirmVariant = 'danger',
  isLoading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="small">
      <div className="confirm-dialog">
        <p>{message}</p>
        {warning && <p>{warning}</p>}
        <div className="modal-footer">
          <button
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            {cancelLabel}
          </button>
          <button
            className={`btn btn-${confirmVariant}`}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Processando...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
