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
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {subtitle && <div className="mt-0.5 text-gray-500">{subtitle}</div>}
      </div>
      {(actions || guide) && (
        <div className="flex shrink-0 items-center gap-2">
          {guide && guide.length > 0 && <PageGuide steps={guide} />}
          {actions}
        </div>
      )}
    </div>
  );
}
