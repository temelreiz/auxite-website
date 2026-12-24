import { redirect } from 'next/navigation';

// The old team page listed placeholder people. The issuer page says who runs Auxite.
export default async function TeamPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale}/trust-center/legal`);
}
