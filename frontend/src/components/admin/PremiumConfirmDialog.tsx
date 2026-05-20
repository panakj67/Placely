import { AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type PremiumConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function PremiumConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  destructive = true,
  busy = false,
  onConfirm,
  onCancel,
}: PremiumConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onCancel(); }}>
      <DialogContent className="max-w-md overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/20 via-primary-glow/10 to-transparent p-0 shadow-elevated">
        <div className="border border-border bg-card">
          <DialogHeader className="px-6 py-5">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <DialogTitle className="text-lg">{title}</DialogTitle>
            <DialogDescription className="mt-2 text-sm text-muted-foreground">{description}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 border-t border-border px-6 py-4 sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="rounded-md border border-border bg-surface px-4 py-2 text-sm hover:bg-muted disabled:opacity-60"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className={`rounded-md px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60 ${destructive ? "bg-destructive hover:bg-destructive/90" : "bg-gradient-primary hover:opacity-95"}`}
            >
              {busy ? "Please wait..." : confirmLabel}
            </button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

