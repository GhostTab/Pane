"use client";

import { ALL_THEMES, type ThemeId } from "@/types/pane";

export function ThemePicker({
  value,
  isPro,
  onChange,
}: {
  value: ThemeId;
  isPro: boolean;
  onChange: (id: ThemeId) => void;
}) {
  return (
    <fieldset className="theme-picker">
      <legend className="sr-only">Theme</legend>
      <div className="theme-grid">
        {ALL_THEMES.map((theme) => {
          const locked = theme.tier === "pro" && !isPro;
          const selected = value === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              className={selected ? "theme-swatch is-selected" : "theme-swatch"}
              data-theme={theme.id}
              aria-pressed={selected}
              aria-label={`${theme.name}${locked ? ", Pro" : ""}`}
              onClick={() => onChange(theme.id)}
            >
              <span className="theme-preview" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="theme-name">
                {theme.name}
                {locked ? " · Pro" : ""}
              </span>
              <span className="theme-tag">{theme.tagline}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
