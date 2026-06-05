import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  variant?: "lockup" | "icon";
  priority?: boolean;
  href?: string | null;
  className?: string;
};

export function BrandLogo({
  variant = "lockup",
  priority = false,
  href = "/",
  className,
}: BrandLogoProps) {
  const src = variant === "icon" ? "/logo-icon.svg" : "/logo-lockup.svg";
  const width = variant === "icon" ? 40 : 180;
  const height = variant === "icon" ? 40 : 48;

  const image = (
    <Image
      src={src}
      alt="Courtm8"
      width={width}
      height={height}
      priority={priority}
      className={cn(
        variant === "lockup" ? "h-8 w-auto sm:h-10" : "h-9 w-9",
        className
      )}
    />
  );

  if (!href) {
    return image;
  }

  return (
    <Link href={href} className="inline-flex shrink-0 items-center">
      {image}
    </Link>
  );
}
