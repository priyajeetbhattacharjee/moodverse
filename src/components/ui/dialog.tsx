import * as React from 'react';
import {
  ModalOverlay,
  Modal,
  Dialog,
  Heading,
  type ModalOverlayProps
} from 'react-aria-components';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AriaDialogProps extends Omit<ModalOverlayProps, 'children'> {
  title: string;
  description?: string;
  maxWidthClass?: string;
  headerClassName?: string;
  closeLabel?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Accessible Dialog built directly on React Aria Components (ModalOverlay + Modal + Dialog)
 * and styled with shadcn/ui visual conventions. Single accessibility owner — no Radix duplication.
 */
export function AriaDialog({
  isOpen,
  onClose,
  title,
  description,
  maxWidthClass = 'max-w-[600px]',
  headerClassName,
  closeLabel = 'Close dialog',
  isDismissable = true,
  children,
  footer
}: AriaDialogProps) {
  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      isDismissable={isDismissable}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#121c2c]/50 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <Modal
        className={cn(
          'w-full max-h-[90vh] flex flex-col rounded-3xl border border-[var(--border-light)] bg-[var(--bg-surface)] text-[var(--text-main)] shadow-[var(--shadow-float)] overflow-hidden outline-none my-auto',
          maxWidthClass
        )}
      >
        <Dialog className="flex flex-col max-h-[90vh] outline-none">
          <div
            className={cn(
              'flex items-start justify-between gap-4 border-b border-[var(--border-light)] px-6 py-4 bg-[var(--bg-surface)] shrink-0',
              headerClassName
            )}
          >
            <div className="min-w-0">
              <Heading slot="title" className="text-lg font-bold text-[var(--text-main)] leading-snug">
                {title}
              </Heading>
              {description && (
                <p className="text-sm text-[var(--text-muted)] mt-0.5 leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface-low)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">{children}</div>

          {footer && (
            <div className="flex items-center justify-end gap-2.5 flex-wrap border-t border-[var(--border-light)] bg-[var(--bg-surface-low)] px-6 py-4 shrink-0">
              {footer}
            </div>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
