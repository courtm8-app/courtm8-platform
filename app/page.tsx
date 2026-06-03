import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-neutral-50 px-4">
      <h1 className="text-3xl font-bold text-neutral-900">Courtm8</h1>
      <p className="text-neutral-500">Live court availability for schools</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/demo-north-high"
          className="rounded-md bg-neutral-900 px-6 py-3 text-center text-sm font-medium text-white hover:bg-neutral-800"
        >
          Demo North High (4 courts)
        </Link>
        <Link
          href="/demo-south-high"
          className="rounded-md border border-neutral-200 bg-white px-6 py-3 text-center text-sm font-medium text-neutral-900 hover:bg-neutral-100"
        >
          Demo South High (8 courts)
        </Link>
      </div>
    </div>
  );
}
