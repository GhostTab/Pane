"use client";

import { cssUrl } from "@/lib/media";
import type { PageProfile } from "@/types/pane";

export function PageHero({
  profile,
  username,
  editable,
  selected,
  onSelect,
}: {
  profile: PageProfile;
  username: string;
  editable?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const initial = (profile.displayName.trim()[0] || username[0] || "?").toUpperCase();
  const socials = profile.socials.filter((s) => s.url && s.label);

  return (
    <header
      className={
        selected ? "page-hero is-selected" : "page-hero"
      }
    >
      {editable ? (
        <button type="button" className="tile-hit" onClick={onSelect}>
          <span className="sr-only">Edit identity</span>
        </button>
      ) : null}

      <div className="hero-ident">
        <div
          className="hero-avatar"
          style={
            profile.avatarUrl
              ? { backgroundImage: cssUrl(profile.avatarUrl) }
              : undefined
          }
          aria-hidden={Boolean(profile.avatarUrl)}
          role={profile.avatarUrl ? "img" : undefined}
        >
          {profile.avatarUrl ? null : initial}
        </div>
        <div className="hero-copy">
          {profile.status ? (
            <p className="hero-status">
              <span className="status-dot" aria-hidden="true" />
              {profile.status}
            </p>
          ) : null}
          <h1 className="hero-name">{profile.displayName}</h1>
          <p className="hero-handle" translate="no">
            @{username}
            {profile.location ? ` · ${profile.location}` : ""}
          </p>
        </div>
      </div>

      {profile.bio ? <p className="hero-bio">{profile.bio}</p> : null}

      {socials.length > 0 ? (
        <ul className="hero-socials">
          {socials.map((s) => (
            <li key={s.id}>
              {editable ? (
                <span>{s.label}</span>
              ) : (
                <a href={s.url} target="_blank" rel="noreferrer noopener">
                  {s.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {profile.ctaLabel && profile.ctaUrl && !editable ? (
        <a
          className="hero-cta"
          href={profile.ctaUrl}
          target={profile.ctaUrl.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer noopener"
        >
          {profile.ctaLabel}
        </a>
      ) : null}

      {profile.ctaLabel && editable ? (
        <span className="hero-cta is-static">{profile.ctaLabel}</span>
      ) : null}
    </header>
  );
}
