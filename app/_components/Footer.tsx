export function Footer() {
  return (
    <footer className="mt-auto border-t border-border/80 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-3 text-xs text-muted-foreground sm:px-5">
        <p>
          Built by{" "}
          <a
            href="https://kennethbulaga.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Kenneth Bulaga
          </a>
        </p>
        <a
          href="https://github.com/kennethbulaga/batchframe"
          target="_blank"
          rel="noopener noreferrer"
          className="touch-target font-medium text-foreground underline-offset-4 hover:underline"
        >
          GitHub
        </a>
      </div>
    </footer>
  );
}
