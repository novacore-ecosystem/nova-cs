import type { ChatAttachment } from "@novacore-ecosystem/frontend-foundation/chat";

export interface MessageAttachmentsProps {
  attachments: ChatAttachment[];
}

function sizeLabel(bytes: number) {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;

  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function MessageAttachments({ attachments }: MessageAttachmentsProps) {
  if (attachments.length === 0) return null;

  return (
    <ul className="flex flex-col gap-1.5">
      {attachments.map(a =>
        a.type === "Image" ? (
          <li key={a.id}>
            <a href={a.url} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={a.url}
                alt={a.fileName}
                width={a.width ?? undefined}
                height={a.height ?? undefined}
                className="max-h-56 max-w-full rounded-lg border border-border object-cover"
              />
            </a>
          </li>
        ) : (
          <li key={a.id}>
            <a
              href={a.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground hover:bg-accent"
            >
              <span aria-hidden>📎</span>
              <span className="min-w-0 truncate font-medium">{a.fileName}</span>
              <span className="shrink-0 text-muted-foreground">
                {sizeLabel(a.size)}
              </span>
            </a>
          </li>
        ),
      )}
    </ul>
  );
}
