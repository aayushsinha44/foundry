import { Button, Card } from "@foundry/ui";

/** What to know before a lesson. */
export function Notes({ notes, onStart }: { notes: string[]; onStart: () => void }) {
  return (
    <Card>
      <div className="space-y-4">
        <h2 className="font-semibold">Before you start</h2>
        {notes.map((note) => (
          <p key={note} className="text-pretty">
            {note}
          </p>
        ))}
        <Button onClick={onStart}>Start</Button>
      </div>
    </Card>
  );
}
