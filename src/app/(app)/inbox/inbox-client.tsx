"use client";

import { usePaneStore } from "@/context/pane-store";

export function InboxClient() {
  const { page, setStampStatus, isPro } = usePaneStore();
  const pending = page.stamps.filter((s) => s.status === "pending");
  const taps = Object.values(page.taps).reduce((a, n) => a + n, 0);

  return (
    <>
      <h1 className="page-title">Inbox</h1>

      <section className="section section-flush">
        <h2>Activity</h2>
        <div className="stat-grid">
          <div className="stat">
            <span>{isPro ? "Views" : "Views (7-day)"}</span>
            <b>{isPro ? page.views : Math.min(page.views, 7)}</b>
          </div>
          <div className="stat">
            <span>Taps</span>
            <b>{taps}</b>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Stickers</h2>
        {page.stamps.length === 0 ? (
          <p>None yet. Share your page and ask a friend to stamp it.</p>
        ) : (
          <ul className="inbox-list">
            {page.stamps.map((stamp) => (
              <li key={stamp.id} className="inbox-item">
                <strong>
                  {stamp.sticker} {stamp.from}
                </strong>
                {stamp.note ? <span>{stamp.note}</span> : null}
                <span className="muted-line">
                  {stamp.status} ·{" "}
                  {new Date(stamp.createdAt).toLocaleDateString()}
                </span>
                <div className="row-actions">
                  {stamp.status !== "approved" ? (
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setStampStatus(stamp.id, "approved")}
                    >
                      Approve
                    </button>
                  ) : null}
                  {stamp.status !== "hidden" ? (
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setStampStatus(stamp.id, "hidden")}
                    >
                      Hide
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setStampStatus(stamp.id, "approved")}
                    >
                      Unhide
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {pending.length > 0 ? (
          <p className="muted-line">{pending.length} waiting for approval.</p>
        ) : null}
      </section>
    </>
  );
}
