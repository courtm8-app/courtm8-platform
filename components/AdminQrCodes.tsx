"use client";

import { Button } from "@/components/ui/button";

type QrItem = {
  courtId: string;
  courtName: string;
  dataUrl: string;
  url: string;
};

export function AdminQrCodes({ items }: { items: QrItem[] }) {
  function download(dataUrl: string, name: string) {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${name.replace(/\s+/g, "-").toLowerCase()}-qr.png`;
    link.click();
  }

  return (
    <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.courtId}
          className="flex flex-col items-center rounded-xl border border-neutral-200 bg-white p-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.dataUrl}
            alt={`QR code for ${item.courtName}`}
            className="h-32 w-32"
          />
          <p className="mt-3 text-center text-sm font-medium text-neutral-900">
            {item.courtName}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            onClick={() => download(item.dataUrl, item.courtName)}
          >
            Download
          </Button>
        </div>
      ))}
    </div>
  );
}
