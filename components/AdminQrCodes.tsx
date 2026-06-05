"use client";

import { Button } from "@/components/ui/button";

type QrItem = {
  courtId: string;
  courtName: string;
  dataUrl: string;
  url: string;
};

function truncateUrl(url: string, max = 42) {
  if (url.length <= max) return url;
  return `${url.slice(0, max - 3)}…`;
}

export function AdminQrCodes({ items }: { items: QrItem[] }) {
  function download(dataUrl: string, name: string) {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${name.replace(/\s+/g, "-").toLowerCase()}-qr.png`;
    link.click();
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.courtId}
          className="flex flex-col items-center rounded-xl border border-neutral-200 bg-neutral-50 p-5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.dataUrl}
            alt={`QR code for ${item.courtName}`}
            className="h-40 w-40 rounded-md bg-white p-1"
          />
          <p className="mt-4 text-center text-sm font-semibold text-neutral-900">
            {item.courtName}
          </p>
          <p
            className="mt-1 max-w-full truncate text-center text-xs text-neutral-500"
            title={item.url}
          >
            {truncateUrl(item.url)}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 w-full"
            onClick={() => download(item.dataUrl, item.courtName)}
          >
            Download PNG
          </Button>
        </div>
      ))}
    </div>
  );
}
