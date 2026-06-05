import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ schoolSlug: string }>;
};

export default async function AdminLoginRedirectPage({ params }: PageProps) {
  const { schoolSlug } = await params;
  redirect(`/login?slug=${encodeURIComponent(schoolSlug)}`);
}
