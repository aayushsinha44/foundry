import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Toolbar } from "./toolbar";

/** How the text looks, as Tailwind starts every element without a style of its own. */
const look = [
  "min-h-80 space-y-3 px-4 py-4 leading-relaxed outline-none sm:px-6",
  "[&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:font-semibold",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-0 [&_li[data-checked]]:flex [&_li[data-checked]]:gap-2.5 [&_li[data-checked]>div]:min-w-0 [&_li[data-checked]>div]:flex-1",
  "[&_li[data-checked=true]>div]:text-muted [&_li[data-checked=true]>div]:line-through [&_input]:accent-brand",
  "[&_a]:text-brand-ink [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-line-strong [&_blockquote]:pl-4 [&_blockquote]:text-muted",
  "[&_code]:rounded [&_code]:bg-subtle [&_code]:px-1 [&_code]:text-sm [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-subtle [&_pre]:p-3 [&_hr]:border-line",
  "[&_p.is-editor-empty]:before:pointer-events-none [&_p.is-editor-empty]:before:float-left [&_p.is-editor-empty]:before:h-0 [&_p.is-editor-empty]:before:text-muted [&_p.is-editor-empty]:before:content-[attr(data-placeholder)]",
].join(" ");

type Props = { label: string; placeholder: string; defaultValue: string; onChange: (markdown: string) => void; readOnly?: boolean };

/** Text with headings, lists, checklists and links, read and given as Markdown. Markdown typed into it turns into what it means. */
export function RichTextField({ label, placeholder, defaultValue, onChange, readOnly = false }: Props) {
  const editor = useEditor({
    extensions: [
      // Markdown has no underline.
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, underline: false, link: { openOnClick: false } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder }),
      Markdown,
    ],
    content: defaultValue,
    contentType: "markdown",
    editable: !readOnly,
    editorProps: { attributes: { "aria-label": label, "aria-multiline": "true", role: "textbox", class: look } },
    onUpdate: ({ editor }) => onChange(editor.getMarkdown()),
  });

  return (
    <div className="rounded-xl border border-line bg-surface shadow-xs focus-within:border-line-strong">
      {editor && !readOnly && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}
