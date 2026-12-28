import { type BoardDetails, boardStates, siteNames } from "@scout/shared";
import { Card, Chip, SubmitButton } from "@foundry/ui";
import { RefreshCw } from "lucide-react";
import { Form } from "react-router";
import { fromNow } from "../../lib/time";

const tones = { new: "neutral", live: "brand", missing: "neutral", failing: "danger" } as const;

export function BoardTable({ boards }: { boards: BoardDetails[] }) {
  return (
    <Card flush>
      <ul className="divide-y divide-line">
        {boards.map((board) => (
          <li key={board.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <div className="min-w-0 space-y-1">
              <p className="flex flex-wrap items-center gap-2">
                <span className="truncate font-medium">{board.slug}</span>
                <span className="text-muted">{siteNames[board.site]}</span>
                <Chip tone={tones[board.state]}>{boardStates[board.state]}</Chip>
              </p>
              <p className="text-xs text-pretty text-muted">
                {board.remoteJobs} remote software of {board.jobs} jobs. {board.checkedAt ? `Read ${fromNow(board.checkedAt)}, next ${fromNow(board.nextCheckAt)}.` : "Waiting for its first read."}
              </p>
              {board.lastError && <p className="text-xs text-danger-ink">{board.lastError}</p>}
            </div>
            <Form method="post">
              <input type="hidden" name="id" value={board.id} />
              <input type="hidden" name="slug" value={board.slug} />
              <SubmitButton variant="secondary" size="small" icon={<RefreshCw className="size-4" />}>
                Read now
              </SubmitButton>
            </Form>
          </li>
        ))}
      </ul>
    </Card>
  );
}
