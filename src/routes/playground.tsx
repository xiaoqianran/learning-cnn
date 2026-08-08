import { createFileRoute } from "@tanstack/react-router";
import { InteractiveDemo } from "@/components/demos/InteractiveDemos";
import { ScanEye } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { DemoKind } from "@/data/lessons";

export const Route = createFileRoute("/playground")({
  component: PlaygroundPage,
});

const TABS: { id: DemoKind; label: string }[] = [
  { id: "convolution", label: "卷积" },
  { id: "filters", label: "滤波器" },
  { id: "padding-stride", label: "Pad/Stride" },
  { id: "pooling", label: "池化" },
  { id: "activation", label: "激活" },
  { id: "multi-channel", label: "多通道" },
  { id: "architecture", label: "形状追踪" },
  { id: "challenge", label: "速算挑战" },
];

function PlaygroundPage() {
  const [active, setActive] = useState<DemoKind>("convolution");
  return (
    <div className="mx-auto max-w-4xl pb-16">
      <header className="mb-5">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-primary">
          <ScanEye className="h-3.5 w-3.5" />
          交互沙盒
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          卷积沙盒
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          在浏览器里直接调卷积核、padding、stride 与池化，建立空间直觉——比只看公式快。
        </p>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActive(t.id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              active === t.id
                ? "bg-primary text-primary-fg"
                : "bg-surface-3 text-muted hover:text-fg",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <InteractiveDemo kind={active} title={TABS.find((t) => t.id === active)?.label ?? active} />
    </div>
  );
}
