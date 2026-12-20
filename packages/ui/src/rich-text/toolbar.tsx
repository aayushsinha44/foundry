import { type Editor, useEditorState } from "@tiptap/react";
import { Bold, Heading1, Heading2, Italic, List, ListChecks, ListOrdered, type LucideIcon, Redo2, Strikethrough, TextQuote, Undo2 } from "lucide-react";

type Tool = { label: string; icon: LucideIcon; run: (editor: Editor) => void; isOn?: (editor: Editor) => boolean; can?: (editor: Editor) => boolean };

const tools: Tool[] = [
  { label: "Large heading", icon: Heading1, run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(), isOn: (e) => e.isActive("heading", { level: 1 }) },
  { label: "Heading", icon: Heading2, run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(), isOn: (e) => e.isActive("heading", { level: 2 }) },
  { label: "Bold", icon: Bold, run: (e) => e.chain().focus().toggleBold().run(), isOn: (e) => e.isActive("bold") },
  { label: "Italic", icon: Italic, run: (e) => e.chain().focus().toggleItalic().run(), isOn: (e) => e.isActive("italic") },
  { label: "Strike through", icon: Strikethrough, run: (e) => e.chain().focus().toggleStrike().run(), isOn: (e) => e.isActive("strike") },
  { label: "List", icon: List, run: (e) => e.chain().focus().toggleBulletList().run(), isOn: (e) => e.isActive("bulletList") },
  { label: "Numbered list", icon: ListOrdered, run: (e) => e.chain().focus().toggleOrderedList().run(), isOn: (e) => e.isActive("orderedList") },
  { label: "Checklist", icon: ListChecks, run: (e) => e.chain().focus().toggleTaskList().run(), isOn: (e) => e.isActive("taskList") },
  { label: "Quote", icon: TextQuote, run: (e) => e.chain().focus().toggleBlockquote().run(), isOn: (e) => e.isActive("blockquote") },
  { label: "Undo", icon: Undo2, run: (e) => e.chain().focus().undo().run(), can: (e) => e.can().undo() },
  { label: "Redo", icon: Redo2, run: (e) => e.chain().focus().redo().run(), can: (e) => e.can().redo() },
];

/** What the text can be, with what it is at the cursor pressed in. */
export function Toolbar({ editor }: { editor: Editor }) {
  const states = useEditorState({
    editor,
    selector: ({ editor }) => tools.map(({ isOn, can }) => ({ on: isOn?.(editor), off: can ? !can(editor) : false })),
  });

  return (
    <div role="toolbar" aria-label="Text style" className="flex flex-wrap gap-0.5 border-b border-line p-1.5">
      {tools.map(({ label, icon: Icon, run }, i) => (
        <button
          key={label}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={states[i]?.on}
          disabled={states[i]?.off}
          // Keeps the selection in the text.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => run(editor)}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-default disabled:opacity-40 aria-pressed:bg-brand-soft aria-pressed:text-brand-ink"
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  );
}
