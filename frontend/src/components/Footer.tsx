export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-10 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 md:flex-row">
        <p>© {new Date().getFullYear()} RoomAI. All rights reserved.</p>
        <p>
          Built with Next.js 14 · Deploy on{" "}
          <a
            className="underline underline-offset-2 hover:text-slate-700 dark:hover:text-slate-200"
            href="https://vercel.com"
            target="_blank"
            rel="noreferrer"
          >
            Vercel
          </a>
        </p>
      </div>
    </footer>
  );
}
