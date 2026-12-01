"use client";

import { Sheet } from "@/components/sheet";
import { usePaneStore } from "@/context/pane-store";

export function UpgradeSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { unlockPro } = usePaneStore();

  function buy(kind: "monthly" | "lifetime" | "early") {
    unlockPro(kind);
    onClose();
  }

  return (
    <Sheet open={open} title="Pane Pro" onClose={onClose}>
      <p className="lede">Unlocks Pro on this device. No charge yet.</p>
      <ul className="choice-list">
        <li>
          <button type="button" className="choice" onClick={() => buy("monthly")}>
            <span className="choice-label">₱69 / month</span>
            <span className="choice-hint">$2.99 · cancel anytime</span>
          </button>
        </li>
        <li>
          <button type="button" className="choice" onClick={() => buy("lifetime")}>
            <span className="choice-label">₱249 lifetime</span>
            <span className="choice-hint">$7.99 one-time pass</span>
          </button>
        </li>
        <li>
          <button type="button" className="choice" onClick={() => buy("early")}>
            <span className="choice-label">Early bird ₱129</span>
            <span className="choice-hint">Founder lifetime · 50% off</span>
          </button>
        </li>
      </ul>
    </Sheet>
  );
}
