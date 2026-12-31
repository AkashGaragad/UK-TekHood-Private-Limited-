import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

/**
 * Accessible native <dialog> modal wrapper following Modern Web Guidance:
 * - Uses showModal() for top-layer inert backdrop and native Esc dismissal
 * - Smooth mobile bottom-sheet / desktop modal entry & exit via @starting-style + allow-discrete
 * - Applies closedby="any" progressive enhancement with pointerdown/up fallback
 * - Never duplicates role="dialog" or aria-modal="true"
 */
export function AdminModal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-2xl',
  allowLightDismiss = true,
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) {
      setMounted(true);
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let cancelled = false;

    if (open && mounted) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.showModal();
      }
      return undefined;
    }

    if (!open && mounted) {
      const finishClose = async () => {
        if (dialog.open) {
          dialog.setAttribute('data-closing', '');
          const animations = dialog.getAnimations({ subtree: true });
          if (animations.length > 0) {
            await Promise.race([
              Promise.allSettled(animations.map((a) => a.finished)),
              new Promise((r) => setTimeout(r, 280)),
            ]);
          }
          if (cancelled) return;
          dialog.removeAttribute('data-closing');
          if (dialog.open) dialog.close();
        } else {
          const animations = dialog.getAnimations({ subtree: true });
          if (animations.length > 0) {
            await Promise.race([
              Promise.allSettled(animations.map((a) => a.finished)),
              new Promise((r) => setTimeout(r, 280)),
            ]);
          }
        }
        if (!cancelled) {
          setMounted(false);
        }
      };

      finishClose();
    }

    return () => {
      cancelled = true;
    };
  }, [open, mounted]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      if (open) onClose?.();
    };

    const handleCancel = (e) => {
      if (!allowLightDismiss) {
        e.preventDefault();
        return;
      }
      if (e.cancelable) {
        e.preventDefault();
        onClose?.();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [open, onClose, allowLightDismiss]);

  // Fallback light-dismiss for browsers without `closedby="any"`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !allowLightDismiss || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        onClose?.();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [allowLightDismiss, onClose]);

  if (!mounted) {
    return <dialog ref={dialogRef} className="admin-dialog" hidden />;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...(allowLightDismiss ? { closedby: 'any' } : { closedby: 'closerequest' })}
      className={`admin-dialog w-full sm:w-[calc(100vw-2rem)] ${maxWidthClass}`}
    >
      <div className="flex flex-col max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)]">
        {/* Mobile sheet affordance bar */}
        <div aria-hidden="true" className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[#FAF8F4]">
          <span className="h-1 w-10 rounded-full bg-[#D4CEC3]" />
        </div>

        <div className="shrink-0 flex items-start justify-between gap-3 sm:gap-4 border-b border-[#E7DEC9] bg-[#FAF8F4] px-4 sm:px-6 py-3.5 sm:py-4">
          <div className="min-w-0">
            <h1 id={titleId} className="font-display text-base sm:text-lg font-bold text-[#0C131F]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-xs leading-relaxed text-[#4C5766] break-words">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="shrink-0 min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] bg-white text-[#4C5766] hover:text-[#0C131F] hover:border-[#0C131F]/40 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-y-contain px-4 sm:px-6 py-4 sm:py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </dialog>
  );
}

/**
 * Destructive action confirmation modal with safe Cancel button autofocused.
 */
export function ConfirmDeleteDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Deletion',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete Permanently',
}) {
  return (
    <AdminModal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-[#E61626]/25 bg-[#E61626]/5 p-4">
          <AlertTriangle className="h-5 w-5 text-[#E61626] shrink-0 mt-0.5" />
          <p className="text-sm text-[#0C131F] leading-relaxed">{message}</p>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="min-h-[44px] w-full sm:w-auto rounded-lg border border-[#D4CEC3] bg-white px-5 text-sm font-semibold text-[#0C131F] hover:bg-[#FAF8F4] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
            className="min-h-[44px] w-full sm:w-auto rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
