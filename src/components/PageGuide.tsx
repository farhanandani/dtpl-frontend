import { useState, type ReactNode } from "react";
import { Button, Tour } from "antd";
import type { TourProps } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";

export interface GuideStep {
  // Nilai atribut data-guide pada elemen yang disorot; kosong = kotak di tengah layar.
  target?: string;
  title: string;
  description: ReactNode;
}

// Tombol "Panduan" yang membuka tur langkah demi langkah untuk halaman ini.
export function PageGuide({ steps }: { steps: GuideStep[] }) {
  const [open, setOpen] = useState(false);

  const tourSteps: TourProps["steps"] = steps.map((step, index) => {
    const isLast = index === steps.length - 1;
    return {
      title: step.title,
      description: step.description,
      // Elemen yang tidak ada (mis. tabel masih kosong) membuat langkah tampil di tengah layar.
      target: step.target ? () => document.querySelector<HTMLElement>(`[data-guide="${step.target}"]`) as HTMLElement : null,
      nextButtonProps: { children: isLast ? "Selesai" : "Lanjut" },
      prevButtonProps: { children: "Kembali" },
    };
  });

  return (
    <>
      <Button icon={<QuestionCircleOutlined />} onClick={() => setOpen(true)}>
        Panduan
      </Button>
      <Tour
        open={open}
        onClose={() => setOpen(false)}
        steps={tourSteps}
        indicatorsRender={(current, total) => (
          <span className="text-sm text-gray-500">
            {current + 1} dari {total}
          </span>
        )}
      />
    </>
  );
}
