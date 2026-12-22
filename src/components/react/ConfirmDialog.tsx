import * as React from 'react';
import { AriaDialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void;
}

interface ConfirmDialogProps extends ConfirmDialogState {
  onClose: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = false,
  onConfirm,
  onClose
}: ConfirmDialogProps) {
  return (
    <AriaDialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidthClass="max-w-[440px]"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={destructive ? 'destructive' : 'default'}
            onClick={() => {
              onConfirm?.();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-[var(--text-muted)] leading-relaxed">{description}</p>
    </AriaDialog>
  );
}
