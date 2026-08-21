import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons';
import './Modal.css';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/* When a Modal opens another Modal (e.g. a photo lightbox on top of a detail
   view), each instance used to register its own independent Escape
   listener, so one keypress closed every open modal at once instead of just
   the topmost. This stack lets Escape (and the focus trap) only act on
   whichever modal instance is currently on top. */
const openModals = [];

function Modal({ title, subtitle, onClose, children, footer, size = 'md', dismissible = true }) {
  const dialogRef = useRef(null);
  const tokenRef = useRef({});

  useEffect(() => {
    const token = tokenRef.current;
    openModals.push(token);
    return () => {
      const index = openModals.indexOf(token);
      if (index !== -1) openModals.splice(index, 1);
    };
  }, []);

  useEffect(() => {
    function handleKeydown(event) {
      if (openModals[openModals.length - 1] !== tokenRef.current) return;
      if (event.key === 'Escape') {
        if (dismissible) onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, [onClose, dismissible]);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    dialogRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  function handleOverlayMouseDown(event) {
    if (event.target === event.currentTarget && dismissible) {
      onClose();
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={handleOverlayMouseDown}>
      <div
        className={`modal modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="modal__header">
          <div>
            <h2 className="modal__title" id="modal-title">
              {title}
            </h2>
            {subtitle && <p className="modal__subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            disabled={!dismissible}
            aria-label="Close dialog"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="modal__body">{children}</div>

        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>
  );
}

export default Modal;
