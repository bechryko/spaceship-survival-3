import './Dialog.css';

import { useEffect, useId, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  closeLabel?: string;
  closeOnBackdropClick?: boolean;
  width?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  children,
  closeLabel = 'Got it',
  closeOnBackdropClick = true,
  width = 'min(34rem, calc(100vw - 2rem))'
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closedByProp = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      closedByProp.current = true;
      dialog.close();
    }
  }, [open]);

  function handleClose() {
    if (closedByProp.current) {
      closedByProp.current = false;
      return;
    }

    onClose();
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (closeOnBackdropClick && event.target === event.currentTarget) {
      dialogRef.current?.close();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    event.stopPropagation();
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      style={{ width: width }}
    >
      <div className="dialog-panel">
        <h2 id={titleId} className="dialog-title">
          {title}
        </h2>

        <div className="dialog-content glass-scrollbar">{children}</div>

        <div className="dialog-actions">
          <button type="button" className="dialog-button" onClick={() => dialogRef.current?.close()}>
            {closeLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
