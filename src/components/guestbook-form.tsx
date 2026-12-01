"use client";

import { useState } from "react";

import { Field } from "@/components/field";
import { Sheet } from "@/components/sheet";
import { STICKERS } from "@/types/pane";

export function GuestbookForm({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: { sticker: string; note: string; from: string }) => void;
}) {
  const [sticker, setSticker] = useState<string>(STICKERS[0]);
  const [note, setNote] = useState("");
  const [from, setFrom] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit() {
    const n = note.trim();
    const f = from.trim();
    if (!f) {
      setError("Add a name so they know who stamped.");
      return;
    }
    if (n.length > 60) {
      setError("Keep the note to 60 characters.");
      return;
    }
    onSubmit({ sticker, note: n, from: f });
    setNote("");
    onClose();
  }

  return (
    <Sheet
      open={open}
      title="Leave a sticker"
      onClose={onClose}
      footer={
        <button type="button" className="btn-primary" onClick={submit}>
          Stamp
        </button>
      }
    >
      <fieldset className="sticker-set">
        <legend>Sticker</legend>
        <div className="sticker-row">
          {STICKERS.map((s) => (
            <button
              key={s}
              type="button"
              className={s === sticker ? "sticker is-selected" : "sticker"}
              aria-pressed={s === sticker}
              aria-label={`Sticker ${s}`}
              onClick={() => setSticker(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>
      <Field id="gfrom" label="Your name" error={error}>
        <input
          id="gfrom"
          name="nickname"
          autoComplete="nickname"
          maxLength={24}
          placeholder="kai…"
          value={from}
          onChange={(e) => {
            setFrom(e.target.value);
            setError(null);
          }}
        />
      </Field>
      <Field id="gnote" label="Note (optional)" hint="60 characters max.">
        <input
          id="gnote"
          name="note"
          maxLength={60}
          placeholder="See you ranked…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </Field>
    </Sheet>
  );
}
