import { Download, X, ShieldCheck } from "lucide-react";

export function BackupReminderToast({
  onExport,
  onDismiss,
}: {
  onExport: () => Promise<void>;
  onDismiss: () => void;
}) {
  return (
    <aside
      className="toast backup-toast"
      role="status"
      aria-label="یادآوری پشتیبان"
    >
      <ShieldCheck className="toast-symbol" aria-hidden="true" />
      <div>
        <strong>وقت پشتیبان‌گیری است</strong>
        <p>نسخهٔ پشتیبان این ماه را دریافت کنید.</p>
      </div>
      <button className="toast-action" onClick={onExport}>
        <Download size={17} /> دریافت پشتیبان
      </button>
      <button
        className="backup-toast-close"
        onClick={onDismiss}
        aria-label="بستن یادآوری"
      >
        <X size={18} />
      </button>
    </aside>
  );
}
