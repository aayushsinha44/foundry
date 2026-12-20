import type { TargetStatus } from "@cadence/shared";
import { CircleAlert, CircleCheck, Clock, LoaderCircle, PencilLine } from "lucide-react";

/** A target's status as a word, for labels and for screen readers. */
export const statusLabels: Record<TargetStatus, string> = {
  draft: "Not scheduled",
  scheduled: "Scheduled",
  posting: "Posting",
  processing: "Processing",
  published: "Published",
  failed: "Failed",
};

/** A target's status as an icon, in the colour of good news, bad news, or waiting. */
export function StatusIcon({ status, className = "size-3.5" }: { status: TargetStatus; className?: string }) {
  if (status === "published") return <CircleCheck className={`text-brand-ink ${className}`} aria-hidden />;
  if (status === "failed") return <CircleAlert className={`text-danger-ink ${className}`} aria-hidden />;
  if (status === "scheduled") return <Clock className={`text-muted ${className}`} aria-hidden />;
  if (status === "draft") return <PencilLine className={`text-muted ${className}`} aria-hidden />;
  return <LoaderCircle className={`animate-spin text-muted ${className}`} aria-hidden />;
}
