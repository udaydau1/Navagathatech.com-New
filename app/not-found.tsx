import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen grid place-items-center px-6 text-center">
      <div className="max-w-xl">
        <p className="text-secondary-ink font-bold uppercase tracking-widest mb-3">404</p>
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">Page not found</h1>
        <p className="text-foreground-muted mb-6">
          The page you requested does not exist or may have moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-5 py-3 font-bold text-primary"
        >
          Return to homepage
        </Link>
      </div>
    </main>
  );
}
