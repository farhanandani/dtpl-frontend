import type { ReactNode } from "react";
import { PageGuide, type GuideStep } from "./PageGuide";

interface PageHeaderProps {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  // Langkah tur untuk tombol "Panduan"; tombol tidak tampil kalau kosong.
  guide?: GuideStep[];
}

export function PageHeader({ title, subtitle, actions, guide }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="font-display text-[22px] leading-tight font-extrabold tracking-tight text-tinta md:text-[28px]">{title}</h1>
        {subtitle && <div className="mt-1 max-w-[70ch] text-[15px] leading-relaxed text-tanah">{subtitle}</div>}
      </div>
      {(actions || guide) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {guide && guide.length > 0 && <PageGuide steps={guide} />}
          {actions}
        </div>
      )}
    </div>
  );
}
