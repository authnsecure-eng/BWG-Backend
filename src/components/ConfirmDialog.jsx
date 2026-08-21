import Modal from './Modal';
import Button from './Button';
import { WarningIcon } from './Icons';

function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  isLoading = false,
  error,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      dismissible={!isLoading}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="button"
            variant={danger ? 'danger' : 'primary'}
            isLoading={isLoading}
            loadingText="Please wait…"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="confirm-dialog__body">
        {danger && (
          <span className="confirm-dialog__icon" aria-hidden="true">
            <WarningIcon />
          </span>
        )}
        <p style={{ margin: 0, color: 'var(--color-text-body)', fontSize: '0.92rem', lineHeight: 1.5 }}>
          {message}
        </p>
      </div>
      {error && (
        <p className="login-card__form-error" role="alert" style={{ marginTop: '0.9rem' }}>
          {error}
        </p>
      )}
    </Modal>
  );
}

export default ConfirmDialog;
