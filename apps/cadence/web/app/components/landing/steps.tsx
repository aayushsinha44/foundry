const steps = [
  { title: "Link your channels", text: "Sign in to YouTube and Instagram once. Cadence keeps the access, encrypted." },
  { title: "Make a post", text: "Start with a title and notes. Add the video and what goes with it, and choose the channels." },
  { title: "Pick when", text: "Now, or a time. Cadence posts it, and shows you the live link." },
];

/** How it works, in three steps. */
export function Steps() {
  return (
    <section className="space-y-6">
      <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">How it works</h2>
      <ol className="grid gap-6 sm:grid-cols-3">
        {steps.map(({ title, text }, index) => (
          <li key={title} className="space-y-2 text-center">
            <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-brand text-lg font-semibold text-white">
              {index + 1}
            </span>
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-pretty text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
