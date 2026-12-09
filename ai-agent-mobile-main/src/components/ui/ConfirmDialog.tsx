import { Dialog } from './Dialog';
import { Button } from './Button';

/**
 * A dialog that asks before doing something.
 *
 * The web app used an alert dialog; on a phone the same pattern is a bottom
 * sheet, because that is what the thumb expects.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={() => (loading ? undefined : onOpenChange(false))}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button
            label={cancelLabel}
            variant="outline"
            fullWidth
            onPress={() => onOpenChange(false)}
            disabled={loading}
            style={{ flex: 1 }}
          />
          <Button
            label={confirmLabel}
            variant={destructive ? 'destructive' : 'primary'}
            fullWidth
            onPress={onConfirm}
            loading={loading}
            disabled={loading}
            style={{ flex: 1 }}
          />
        </>
      }
    />
  );
}
