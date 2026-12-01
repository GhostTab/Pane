import Link from "next/link";
import { Suspense } from "react";

import { BrandMark } from "@/components/brand-mark";
import { ShowcasePreview } from "@/components/showcase-preview";
import { WaitlistForm } from "@/components/waitlist-form";

export default function Home() {
  return (
    <div className="marketing">
      <header className="site-header">
        <BrandMark />
        <nav className="header-links" aria-label="Primary">
          <a href="#pricing">Pricing</a>
          <Link href="/studio">Studio</Link>
        </nav>
      </header>

      <main id="content" className="page">
        <section className="hero">
          <h1>Your personal page. Built as a Bento grid.</h1>
          <p>
            A public site at your username — hero, links, photos, and one-tap
            copy handles. Edit it live. Publish when it feels right.
          </p>
          <div className="hero-actions">
            <Link className="btn-primary" href="/studio">
              Open studio
            </Link>
            <Link className="btn-ghost" href="/luna">
              See an example
            </Link>
          </div>
        </section>

        <section className="section">
          <h2>Examples</h2>
          <ShowcasePreview />
        </section>

        <section className="section" id="reserve">
          <h2>Reserve a handle</h2>
          <Suspense fallback={null}>
            <WaitlistForm />
          </Suspense>
        </section>

        <section className="section" id="pricing">
          <h2>Pricing</h2>
          <div className="pricing">
            <article className="price-card">
              <p className="kicker">Free</p>
              <strong>₱0</strong>
              <p>Custom URL, 8 blocks, 3 themes, guestbook, Story export.</p>
            </article>
            <article className="price-card">
              <p className="kicker">Pro</p>
              <strong>₱69/mo or ₱249 lifetime</strong>
              <p>
                Unlimited blocks, PS2 &amp; Receipt themes, all-time stats. Early
                bird ₱129.
              </p>
            </article>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span translate="no">Pane</span>
        <span>A personal page for everyone</span>
      </footer>
    </div>
  );
}
