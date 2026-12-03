"use client";

import React from "react";
import { KoaCard } from "@/components/ui/KoaCard";

export type KoalaExpression =
  | "calm"
  | "happy"
  | "wink"
  | "alert"
  | "star"
  | "cool"
  | "zzz";

export interface WeeklyDayItem {
  key: string;
  label: string;
  menit: number;
  selesai: boolean;
  isToday?: boolean;
  isRest?: boolean;
  expression: KoalaExpression;
}

export const FIGMA_WEEKLY_DAYS: WeeklyDayItem[] = [
  { key: "sen", label: "Sen", menit: 25, selesai: true, expression: "calm" },
  { key: "sel", label: "Sel", menit: 50, selesai: true, expression: "happy" },
  { key: "rab", label: "Rab", menit: 25, selesai: true, expression: "wink" },
  { key: "kam", label: "Kam", menit: 40, selesai: true, expression: "alert" },
  { key: "jum", label: "Jum", menit: 30, selesai: true, expression: "star" },
  {
    key: "sab",
    label: "Sab · Hari ini",
    menit: 45,
    selesai: true,
    isToday: true,
    expression: "cool",
  },
  {
    key: "min",
    label: "Min",
    menit: 0,
    selesai: false,
    isRest: true,
    expression: "zzz",
  },
];

function KoalaExpressionFace({ expression }: { expression: KoalaExpression }) {
  return (
    <svg
      width="52"
      height="48"
      viewBox="0 0 52 48"
      fill="none"
      aria-hidden="true"
    >
      {/* Pillow for zzz */}
      {expression === "zzz" && (
        <ellipse cx="26" cy="39" rx="18" ry="6" fill="#C7DFEE" />
      )}

      {/* Ears */}
      <circle cx="11" cy="21" r="8.5" fill="#B5B2AD" stroke="#4D423C" strokeWidth="1.4" />
      <circle cx="41" cy="21" r="8.5" fill="#B5B2AD" stroke="#4D423C" strokeWidth="1.4" />
      <circle cx="11" cy="21" r="4.5" fill="#E9D6CE" />
      <circle cx="41" cy="21" r="4.5" fill="#E9D6CE" />

      {/* Head */}
      <ellipse
        cx="26"
        cy="26"
        rx="16"
        ry="13.5"
        fill="#BEB9B3"
        stroke="#4D423C"
        strokeWidth="1.4"
      />

      {/* Expressions */}
      {expression === "calm" && (
        <>
          <path d="M18 24.5C19.2 26 21 26 22 24.5" stroke="#2C231D" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M30 24.5C31.2 26 33 26 34 24.5" stroke="#2C231D" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}

      {expression === "happy" && (
        <>
          <path d="M17.5 24.5C18.8 22.5 21 22.5 22.2 24.5" stroke="#2C231D" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M29.8 24.5C31 22.5 33.2 22.5 34.5 24.5" stroke="#2C231D" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="16.5" cy="28" r="2.2" fill="#F2A49A" opacity="0.8" />
          <circle cx="35.5" cy="28" r="2.2" fill="#F2A49A" opacity="0.8" />
        </>
      )}

      {expression === "wink" && (
        <>
          <circle cx="20" cy="24.5" r="2.1" fill="#2C231D" />
          <path d="M30 23L33.5 25L30 27" stroke="#2C231D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16.5" cy="28.5" r="2" fill="#F2A49A" opacity="0.7" />
        </>
      )}

      {expression === "alert" && (
        <>
          <circle cx="20" cy="24.5" r="2.2" fill="#2C231D" />
          <circle cx="32" cy="24.5" r="2.2" fill="#2C231D" />
          <circle cx="20.7" cy="23.8" r="0.7" fill="#FFFFFF" />
          <circle cx="32.7" cy="23.8" r="0.7" fill="#FFFFFF" />
          <path d="M40 10L41.5 13.5L45 15L41.5 16.5L40 20L38.5 16.5L35 15L38.5 13.5L40 10Z" fill="#FFE382" />
        </>
      )}

      {expression === "star" && (
        <>
          <circle cx="20" cy="24.5" r="2.1" fill="#2C231D" />
          <circle cx="32" cy="24.5" r="2.1" fill="#2C231D" />
          <path d="M39 27L40.4 30.2L43.6 31.5L40.4 32.8L39 36L37.6 32.8L34.4 31.5L37.6 30.2L39 27Z" fill="#FFE382" />
          <circle cx="16.5" cy="28.5" r="2" fill="#F2A49A" opacity="0.75" />
        </>
      )}

      {expression === "cool" && (
        <>
          {/* Sunglasses */}
          <rect x="14.5" y="21" width="10" height="6.5" rx="3" fill="#2C231D" />
          <rect x="27.5" y="21" width="10" height="6.5" rx="3" fill="#2C231D" />
          <path d="M24.5 23.5H27.5" stroke="#2C231D" strokeWidth="1.8" />
          <path d="M16.5 23H19.5" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M29.5 23H32.5" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}

      {expression === "zzz" && (
        <>
          <path d="M18 25H22" stroke="#4D423C" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M30 25H34" stroke="#4D423C" strokeWidth="1.8" strokeLinecap="round" />
          <text
            x="38"
            y="16"
            fill="#6E8BA3"
            fontSize="9"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            z
          </text>
          <text
            x="43"
            y="11"
            fill="#8CA7BC"
            fontSize="7"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            z
          </text>
        </>
      )}

      {/* Nose */}
      <ellipse cx="26" cy="29.2" rx="3.4" ry="4.4" fill="#3F332C" />
    </svg>
  );
}

interface WeeklyStreakCardProps {
  days: WeeklyDayItem[];
  onToggleDay?: (key: string) => void;
}

export function WeeklyStreakCard({ days, onToggleDay }: WeeklyStreakCardProps) {
  const achievedCount = days.filter((d) => d.selesai).length;
  const todayItem = days.find((d) => d.isToday);
  const todayMinutes = todayItem?.menit ?? 45;

  return (
    <KoaCard className="p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-[18px] font-semibold text-koa-text">
          Jejak belajar minggu ini
        </h2>
        <p className="text-xs font-bold text-koa-green">
          {achievedCount} dari 7 hari tercapai · +{todayMinutes} menit hari ini
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {days.map((day) => {
          const cardStyle = day.isToday
            ? "border-[1.8px] border-[#B87B3B] bg-[#FFF8E1]"
            : day.selesai
              ? "border border-[#D5EBDD] bg-[#E8F6EE]"
              : "border border-koa-border bg-[#F4F6F4]";

          return (
            <button
              key={day.key}
              type="button"
              onClick={() => onToggleDay?.(day.key)}
              title="Klik untuk ubah status harian"
              className={`flex flex-col items-center justify-between rounded-2xl px-2 py-3 text-center transition-transform hover:-translate-y-0.5 cursor-pointer ${cardStyle}`}
            >
              <span
                className={`text-[11px] font-bold ${
                  day.isToday
                    ? "text-[#8A5A22]"
                    : day.selesai
                      ? "text-koa-green-dark"
                      : "text-koa-muted"
                }`}
              >
                {day.label}
              </span>

              <div className="my-1.5">
                <KoalaExpressionFace expression={day.expression} />
              </div>

              <span
                className={`text-xs font-bold ${
                  day.isToday
                    ? "text-[#8A5A22]"
                    : day.selesai
                      ? "text-koa-green-dark"
                      : "text-koa-muted"
                }`}
              >
                {day.isRest && !day.selesai
                  ? "Istirahat"
                  : day.selesai
                    ? `${day.menit}m`
                    : "Belum"}
              </span>
            </button>
          );
        })}
      </div>
    </KoaCard>
  );
}
