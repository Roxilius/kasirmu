import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <h2 className="text-2xl font-semibold">404 — Not Found</h2>
      <p className="text-sm text-zinc-500">The page you are looking for does not exist.</p>
      <Link
        href="/"
        className="rounded-md border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-100"
      >
        Back to home
      </Link>
    </div>
  );
}
