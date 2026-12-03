"use client";

import React from "react";
import { Check, Flame, Sparkles } from "lucide-react";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaBadge } from "@/components/ui/KoaBadge";
import { KoaButton } from "@/components/ui/KoaButton";
import type { StreakDay } from "@/lib/studyData";

function KoalaMoodSticker({
  mood,
  active,
}: {
  mood: StreakDay["mood"];
  active: boolean;
}) {
  const faceFill = active ? "#B7AFA8" : "#D9D6D2";
  const earInner = active ? "#F1D4C6" : "#EAE6E2";
  const noseFill = active ? "#4A3A32" : "#8F857F";

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="9" cy="18" r="7" fill={faceFill} />
      <circle cx="35" cy="18" r="7" fill={faceFill} />
      <circle cx="9" cy="18" r="3.8" fill={earInner} />
      <circle cx="35" cy="18" r="3.8" fill={earInner} />
      <ellipse cx="22" cy="24" rx="14" ry="12.5" fill={faceFill} />

      {!active || mood === "ngantuk" ? (
        <>
          <path
            d="M15 22H19"
            stroke="#5A4C45"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M25 22H29"
            stroke="#5A4C45"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      ) : mood === "semangat" ? (
        <>
          <path
            d="M14.5 22.5C15.5 20 18.5 20 19.5 22.5"
            stroke="#2C231D"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M24.5 22.5C25.5 20 28.5 20 29.5 22.5"
            stroke="#2C231D"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="13.5" cy="26" r="2.2" fill="#F4A89A" opacity="0.85" />
          <circle cx="30.5" cy="26" r="2.2" fill="#F4A89A" opacity="0.85" />
        </>
      ) : (
        <>
          <circle cx="17" cy="22" r="2" fill="#2C231D" />
          <circle cx="27" cy="22" r="2" fill="#2C231D" />
          <circle cx="17.6" cy="21.3" r="0.65" fill="#FFFFFF" />
          <circle cx="27.6" cy="21.3" r="0.65" fill="#FFFFFF" />
          {mood === "senang" && (
            <>
              <circle cx="13.5" cy="25.5" r="2" fill="#F4A89A" opacity="0.7" />
              <circle cx="30.5" cy="25.5" r="2" fill="#F4A89A" opacity="0.7" />
            </>
          )}
        </>
      )}

      <ellipse cx="22" cy="25.5" rx="3" ry="3.8" fill={noseFill} />
      {active && mood !== "ngantuk" && (
        <path
          d="M19.5 30.2C21 31.6 23 31.6 24.5 30.2"
          stroke="#4A3A32"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

interface WeeklyStreakCardProps {
  days: StreakDay[];
  onCheckInToday: () => void;
}

export function WeeklyStreakCard({
  days,
  onCheckInToday,
}: WeeklyStreakCardProps) {
  const activeCount = days.filter((d) => d.selesai).length;
  const totalMenit = days.reduce((acc, d) => acc + d.menit, 0);
  const todayItem = days.find((d) => d.isToday);
  const todayDone = Boolean(todayItem?.selesai);

  return (
    <KoaCard watermark>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-semibold text-koa-text">
              Streak Belajar Mingguan
            </h2>
            <KoaBadge variant="honey">
              <Flame size={13} />
              <span>{activeCount} Hari Aktif</span>
            </KoaBadge>
          </div>
          <p className="mt-1 text-sm text-koa-muted">
            Total minggu ini{" "}
            <span className="font-bold text-koa-text">{totalMenit} menit</span>{" "}
            — pertahankan konsistensi belajarmu bersama Koala!
          </p>
        </div>

        <KoaButton
          variant={todayDone ? "mint" : "primary"}
          onClick={onCheckInToday}
          className="h-10 shrink-0 px-4 text-xs sm:text-sm"
        >
          {todayDone ? <Check size={16} /> : <Sparkles size={16} />}
          <span>
            {todayDone ? "Target Hari Ini Tercatat" : "Catat Belajar Hari Ini"}
          </span>
        </KoaButton>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-2 sm:gap-3">
        {days.map((day) => (
          <div
            key={day.key}
            className={`relative flex flex-col items-center rounded-2xl border p-2.5 text-center transition-all sm:p-3 ${
              day.selesai
                ? "border-koa-green/25 bg-koa-chip/65"
                : day.isToday
                  ? "border-2 border-dashed border-koa-green bg-koa-panel"
                  : "border-koa-border bg-koa-canvas/70"
            }`}
          >
            {day.selesai && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-koa-green text-white">
                <Check size={10} strokeWidth={3} />
              </span>
            )}

            <KoalaMoodSticker mood={day.mood} active={day.selesai} />

            <span className="mt-1.5 text-xs font-extrabold text-koa-text">
              {day.hari}
            </span>
            <span className="text-[11px] font-semibold text-koa-muted">
              {day.selesai
                ? `${day.menit}m`
                : day.isToday
                  ? "Hari ini"
                  : "-"}
            </span>
          </div>
        ))}
      </div>
    </KoaCard>
  );
}
