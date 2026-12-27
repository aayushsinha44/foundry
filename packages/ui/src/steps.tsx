/** How an app works, in three steps, on its landing page. */
export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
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
