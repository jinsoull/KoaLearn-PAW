"use client";

import React from "react";

export type OutfitId = "none" | "hoodie" | "kemeja" | "toga" | "topi";
export type BorderId =
  | "none"
  | "hijau"
  | "coklat"
  | "gradasi"
  | "cahaya"
  | "aurora";
export type AnimId = "diam" | "goyang" | "melayang" | "kilau";

export interface KoalaAvatarConfig {
  outfit: OutfitId;
  border: BorderId;
  anim: AnimId;
  displayName?: string;
}

export const DEFAULT_AVATAR_CONFIG: KoalaAvatarConfig = {
  outfit: "none",
  border: "none",
  anim: "diam",
  displayName: "",
};

const AVATAR_STORAGE_KEY = "koalearn_avatar_config_v1";
export const AVATAR_UPDATED_EVENT = "koalearn-avatar-updated";

export function loadAvatarConfig(): KoalaAvatarConfig {
  if (typeof window === "undefined") return DEFAULT_AVATAR_CONFIG;
  try {
    const raw = localStorage.getItem(AVATAR_STORAGE_KEY);
    if (!raw) return DEFAULT_AVATAR_CONFIG;
    return { ...DEFAULT_AVATAR_CONFIG, ...(JSON.parse(raw) as Partial<KoalaAvatarConfig>) };
  } catch {
    return DEFAULT_AVATAR_CONFIG;
  }
}

export function saveAvatarConfig(config: KoalaAvatarConfig): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(AVATAR_STORAGE_KEY, JSON.stringify(config));
  window.dispatchEvent(new Event(AVATAR_UPDATED_EVENT));
}

export function KoalaAvatar({
  outfit = "none",
  border = "none",
  anim = "diam",
  size = 112,
  bgClassName = "bg-[#E1F3E9]",
}: {
  outfit?: OutfitId;
  border?: BorderId;
  anim?: AnimId;
  size?: number;
  bgClassName?: string;
}) {
  const borderClass =
    border === "hijau"
      ? "ring-4 ring-koa-green"
      : border === "coklat"
        ? "ring-4 ring-koa-wood ring-offset-2 ring-offset-[#F4E6D8]"
        : border === "gradasi"
          ? "ring-4 ring-[#C78B3B]"
          : border === "cahaya"
            ? "ring-4 ring-koa-green shadow-[0_0_20px_rgba(46,133,85,0.45)]"
            : border === "aurora"
              ? "ring-4 ring-[#7D88D9]"
              : "";

  const animClass =
    anim === "goyang"
      ? "animate-pulse"
      : anim === "melayang"
        ? "-translate-y-1 transition-transform"
        : "";

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative mx-auto flex shrink-0 items-center justify-center rounded-full ${bgClassName} ${borderClass} ${animClass}`}
    >
      <svg
        width={Math.round(size * 0.82)}
        height={Math.round(size * 0.82)}
        viewBox="0 0 92 92"
        fill="none"
        aria-hidden="true"
      >
        {outfit === "toga" && (
          <g>
            <polygon points="46,6 72,17 46,26 20,17" fill="#2C231D" />
            <rect x="34" y="19" width="24" height="8" rx="3" fill="#2C231D" />
            <path d="M70 17V29" stroke="#FFE382" strokeWidth="2" />
          </g>
        )}
        {outfit === "topi" && (
          <path d="M26 24C30 12 62 12 66 24H26Z" fill="#E8B84B" />
        )}

        <circle cx="19" cy="37" r="14" fill="#B5B2AD" />
        <circle cx="73" cy="37" r="14" fill="#B5B2AD" />
        <circle cx="19" cy="37" r="8" fill="#E4DCD6" />
        <circle cx="73" cy="37" r="8" fill="#E4DCD6" />

        <ellipse cx="46" cy="46" rx="25" ry="22" fill="#C2BEB9" />

        <path
          d="M32 43C34.2 45.5 37.5 45.5 39.5 43"
          stroke="#2C231D"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M52.5 43C54.5 45.5 57.8 45.5 60 43"
          stroke="#2C231D"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        <ellipse cx="46" cy="51" rx="5.5" ry="7.5" fill="#3D312B" />

        {outfit === "hoodie" && (
          <path d="M25 84C27 70 65 70 67 84H25Z" fill="#6E4B38" />
        )}
        {outfit === "kemeja" && (
          <path d="M25 84C27 70 65 70 67 84H25Z" fill="#2E8555" />
        )}
        {outfit === "toga" && (
          <path d="M25 84C27 70 65 70 67 84H25Z" fill="#2C231D" />
        )}
        {(outfit === "none" || outfit === "topi") && (
          <path d="M28 84C30 72 62 72 64 84H28Z" fill="#B8B4AF" />
        )}

        {anim === "kilau" && (
          <>
            <path
              d="M16 14L18 19L23 21L18 23L16 28L14 23L9 21L14 19L16 14Z"
              fill="#F2C84B"
            />
            <path
              d="M78 16L79.5 20L83.5 21.5L79.5 23L78 27L76.5 23L72.5 21.5L76.5 20L78 16Z"
              fill="#F2C84B"
            />
          </>
        )}
      </svg>
    </div>
  );
}
