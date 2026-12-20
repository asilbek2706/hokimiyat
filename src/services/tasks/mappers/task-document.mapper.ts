import type { ApiSchema } from "@/shared/api/types";
import type { TaskDocument } from "@/shared/types/domain";

export function mapTaskDocument(
  document: ApiSchema<"TaskDocument">,
): TaskDocument {
  return {
    id: document.id,
    name: document.name,
    mimeType: document.mime_type,
    size: document.size,
    version: document.version,
    uploadedBy: document.uploaded_by_name,
    uploadedAt: document.uploaded_at,
    channel: document.channel,
    checksum: document.checksum,
    scanStatus: document.scan_status,
    viewedBy: document.viewed_by,
    url: document.url ?? undefined,
    livePhoto: document.live_photo,
    capturedAt: document.captured_at ?? undefined,
    captureLocation: document.capture_location,
  };
}
