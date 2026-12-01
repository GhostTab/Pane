import type { Metadata } from "next";
import { Suspense } from "react";

import { PublicPage } from "@/components/public-page";
import { SHOWCASE_PAGES } from "@/lib/showcase";
import { normalizeUsername } from "@/lib/username";

type Props = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const handle = normalizeUsername(username);
  const showcase = SHOWCASE_PAGES[handle];
  const name = showcase?.profile.displayName ?? handle;
  return {
    title: `@${handle}`,
    description: `${name}’s Pane — a personal page.`,
    openGraph: {
      title: `@${handle} · Pane`,
      description: `${name}’s personal Pane.`,
    },
  };
}

export default function PublicPanePage({ params }: Props) {
  return (
    <Suspense fallback={<PublicPaneFallback />}>
      <PublicPane params={params} />
    </Suspense>
  );
}

async function PublicPane({ params }: Props) {
  const { username } = await params;
  const handle = normalizeUsername(username);
  return <PublicPage username={handle} />;
}

function PublicPaneFallback() {
  return <p className="studio-loading">Loading page…</p>;
}
