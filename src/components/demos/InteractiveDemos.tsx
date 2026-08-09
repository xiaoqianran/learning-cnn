import { useMemo, useState } from "react";
import type { DemoKind } from "@/data/lessons";
import { DEMO_SOURCES } from "@/data/demo-sources";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function InteractiveDemo({
  kind,
  title,
  hint,
}: {
  kind: DemoKind;
  title: string;
  hint?: string;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-soft">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border px-4 py-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-primary">交互 Demo</p>
          <h3 className="font-display text-base font-semibold text-fg">{title}</h3>
          {hint ? <p className="mt-0.5 text-xs text-muted">{hint}</p> : null}
        </div>
        {DEMO_SOURCES[kind] ? (
          <code className="max-w-full truncate rounded-md bg-code-bg px-2 py-1 font-mono text-[10px] text-subtle">
            {DEMO_SOURCES[kind].code.split("\n")[0]}
          </code>
        ) : null}
      </div>
      <div className="p-4">
        <DemoBody kind={kind} />
      </div>
    </section>
  );
}

function DemoBody({ kind }: { kind: DemoKind }) {
  switch (kind) {
    case "convolution":
    case "filters":
      return <ConvolutionDemo showFilters={kind === "filters"} />;
    case "padding-stride":
      return <PaddingStrideDemo />;
    case "pooling":
      return <PoolingDemo />;
    case "activation":
      return <ActivationDemo />;
    case "multi-channel":
      return <MultiChannelDemo />;
    case "receptive":
      return <ReceptiveDemo />;
    case "architecture":
      return <ArchitectureDemo />;
    case "feature-map":
      return <FeatureMapDemo />;
    case "train-toy":
      return <TrainToyDemo />;
    case "transfer":
      return <TransferDemo />;
    case "metrics":
      return <MetricsDemo />;
    case "challenge":
      return <ChallengeDemo />;
    default:
      return <p className="text-sm text-muted">Demo 加载中…</p>;
  }
}

/* ---------- shared grid helpers ---------- */

function heatColor(v: number, min: number, max: number) {
  const t = max === min ? 0.5 : (v - min) / (max - min);
  // cool → warm using CSS color-mix friendly hex-ish via hsl
  const h = 220 - t * 200;
  const l = 18 + t * 42;
  return `hsl(${h} 70% ${l}%)`;
}

function Grid({
  data,
  cell = 22,
  highlight,
  label,
}: {
  data: number[][];
  cell?: number;
  highlight?: { r: number; c: number; h: number; w: number };
  label?: string;
}) {
  const flat = data.flat();
  const min = Math.min(...flat);
  const max = Math.max(...flat);
  return (
    <div>
      {label ? <p className="mb-1.5 text-[11px] font-medium text-muted">{label}</p> : null}
      <div
        className="inline-grid gap-px rounded-md border border-border bg-border p-px"
        style={{ gridTemplateColumns: `repeat(${data[0]?.length ?? 0}, ${cell}px)` }}
      >
        {data.map((row, r) =>
          row.map((v, c) => {
            const inH =
              highlight &&
              r >= highlight.r &&
              r < highlight.r + highlight.h &&
              c >= highlight.c &&
              c < highlight.c + highlight.w;
            return (
              <div
                key={`${r}-${c}`}
                className={cn(
                  "flex items-center justify-center font-mono text-[9px] tabular-nums",
                  inH ? "ring-2 ring-primary ring-inset" : "",
                )}
                style={{
                  width: cell,
                  height: cell,
                  background: heatColor(v, min, max),
                  color: "var(--color-fg)",
                }}
                title={`${v.toFixed(2)}`}
              >
                {Number.isInteger(v) ? v : v.toFixed(1)}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}

function conv2d(input: number[][], kernel: number[][], pad = 0, stride = 1) {
  const H = input.length;
  const W = input[0]!.length;
  const kH = kernel.length;
  const kW = kernel[0]!.length;
  const padded: number[][] = Array.from({ length: H + 2 * pad }, (_, i) =>
    Array.from({ length: W + 2 * pad }, (_, j) => {
      const ii = i - pad;
      const jj = j - pad;
      if (ii < 0 || jj < 0 || ii >= H || jj >= W) return 0;
      return input[ii]![jj]!;
    }),
  );
  const outH = Math.floor((H + 2 * pad - kH) / stride) + 1;
  const outW = Math.floor((W + 2 * pad - kW) / stride) + 1;
  const out: number[][] = [];
  for (let i = 0; i < outH; i++) {
    const row: number[] = [];
    for (let j = 0; j < outW; j++) {
      let s = 0;
      for (let u = 0; u < kH; u++) {
        for (let v = 0; v < kW; v++) {
          s += padded[i * stride + u]![j * stride + v]! * kernel[u]![v]!;
        }
      }
      row.push(s);
    }
    out.push(row);
  }
  return out;
}

const SAMPLE: number[][] = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 1, 1, 1, 0],
  [0, 1, 4, 4, 4, 1, 0],
  [0, 1, 4, 9, 4, 1, 0],
  [0, 1, 4, 4, 4, 1, 0],
  [0, 1, 1, 1, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0],
];

const KERNELS: Record<string, number[][]> = {
  identity: [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ],
  edge: [
    [-1, -1, -1],
    [-1, 8, -1],
    [-1, -1, -1],
  ],
  sobelX: [
    [-1, 0, 1],
    [-2, 0, 2],
    [-1, 0, 1],
  ],
  sobelY: [
    [-1, -2, -1],
    [0, 0, 0],
    [1, 2, 1],
  ],
  blur: [
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
  ],
};

function ConvolutionDemo({ showFilters }: { showFilters?: boolean }) {
  const [kernelName, setKernelName] = useState(showFilters ? "sobelX" : "edge");
  const [pos, setPos] = useState({ r: 1, c: 1 });
  const kernel = KERNELS[kernelName] ?? KERNELS.edge!;
  const out = useMemo(() => conv2d(SAMPLE, kernel, 0, 1), [kernel]);

  const { patchSum, products, terms } = useMemo(() => {
    let s = 0;
    const products: number[][] = [];
    const terms: string[] = [];
    for (let u = 0; u < 3; u++) {
      const row: number[] = [];
      for (let v = 0; v < 3; v++) {
        const a = SAMPLE[pos.r + u]![pos.c + v]!;
        const b = kernel[u]![v]!;
        const p = a * b;
        row.push(p);
        s += p;
        terms.push(`${a}×${Number.isInteger(b) ? b : b.toFixed(2)}`);
      }
      products.push(row);
    }
    return { patchSum: s, products, terms };
  }, [pos, kernel]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {Object.keys(KERNELS).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKernelName(k)}
            className={cn(
              "rounded-md border px-2.5 py-1.5 text-xs transition-colors",
              kernelName === k
                ? "border-primary bg-primary-soft text-primary"
                : "border-border bg-surface-2 text-muted hover:text-fg",
            )}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Grid data={SAMPLE} label="输入 7×7" highlight={{ r: pos.r, c: pos.c, h: 3, w: 3 }} />
        <Grid data={kernel} label="核 3×3" cell={28} />
        <Grid data={products} label="逐元素乘积 patch⊙K" cell={28} />
        <Grid data={out} label="完整输出" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted">窗口位置</span>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setPos((p) => ({ ...p, c: Math.max(0, p.c - 1) }))}
        >
          ←
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setPos((p) => ({ ...p, r: Math.max(0, p.r - 1) }))}
        >
          ↑
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setPos((p) => ({ ...p, r: Math.min(4, p.r + 1) }))}
        >
          ↓
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setPos((p) => ({ ...p, c: Math.min(4, p.c + 1) }))}
        >
          →
        </Button>
        <span className="font-mono text-xs text-fg">
          ({pos.r},{pos.c}) → 响应 {patchSum.toFixed(2)}
        </span>
      </div>
      <div className="rounded-lg border border-border bg-bg px-3 py-2.5 font-mono text-[11px] leading-relaxed text-muted sm:text-xs">
        <p className="text-[10px] font-medium uppercase tracking-wider text-primary">逐步计算</p>
        <p className="mt-1 text-fg">
          Σ = {terms.join(" + ")} ={" "}
          <span className="font-semibold text-primary">{patchSum.toFixed(2)}</span>
        </p>
        <p className="mt-1 text-subtle">
          输出 Y[{pos.r},{pos.c}] 等于高亮 3×3 patch 与核的点积。拖动窗口对比边缘处与平坦处的响应差异。
        </p>
      </div>
    </div>
  );
}

function PaddingStrideDemo() {
  const [p, setP] = useState(1);
  const [s, setS] = useState(1);
  const [k, setK] = useState(3);
  const inn = 8;
  const out = Math.floor((inn + 2 * p - k) / s) + 1;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="padding" value={p} min={0} max={3} onChange={setP} />
        <Slider label="stride" value={s} min={1} max={3} onChange={setS} />
        <Slider label="kernel" value={k} min={1} max={5} onChange={setK} />
      </div>
      <div className="rounded-lg border border-border bg-bg px-4 py-3 font-mono text-sm text-fg">
        out = floor((in + 2p − k) / s) + 1 = floor(({inn} + 2×{p} − {k}) / {s}) + 1 ={" "}
        <span className="text-primary font-semibold">{out}</span>
      </div>
      <p className="text-xs text-muted">
        输入固定 {inn}×{inn}。same 卷积常见：k=3,p=1,s=1 → 尺寸不变。
      </p>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block rounded-lg border border-border bg-surface-2 px-3 py-2">
      <span className="flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span className="font-mono text-fg">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-[var(--color-primary)]"
      />
    </label>
  );
}

function PoolingDemo() {
  const [mode, setMode] = useState<"max" | "avg">("max");
  const src = [
    [1, 3, 2, 4],
    [5, 6, 1, 2],
    [0, 2, 8, 3],
    [4, 1, 2, 7],
  ];
  const out: number[][] = [];
  for (let i = 0; i < 2; i++) {
    const row: number[] = [];
    for (let j = 0; j < 2; j++) {
      const vals = [src[i * 2]![j * 2]!, src[i * 2]![j * 2 + 1]!, src[i * 2 + 1]![j * 2]!, src[i * 2 + 1]![j * 2 + 1]!];
      row.push(mode === "max" ? Math.max(...vals) : vals.reduce((a, b) => a + b, 0) / 4);
    }
    out.push(row);
  }
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(["max", "avg"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-xs",
              mode === m
                ? "border-primary bg-primary-soft text-primary"
                : "border-border bg-surface-2 text-muted",
            )}
          >
            {m === "max" ? "MaxPool 2×2" : "AvgPool 2×2"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-6">
        <Grid data={src} label="输入 4×4" cell={32} />
        <Grid data={out} label={`输出 2×2 (${mode})`} cell={40} />
      </div>
    </div>
  );
}

function ActivationDemo() {
  const [fn, setFn] = useState<"relu" | "sigmoid" | "tanh" | "gelu">("relu");
  const act = (x: number) => {
    if (fn === "relu") return Math.max(0, x);
    if (fn === "sigmoid") return 1 / (1 + Math.exp(-x));
    if (fn === "tanh") return Math.tanh(x);
    // gelu approx
    return 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3)));
  };
  const xs = Array.from({ length: 41 }, (_, i) => -4 + i * 0.2);
  const ys = xs.map(act);
  const w = 280;
  const h = 140;
  const xTo = (x: number) => ((x + 4) / 8) * w;
  const yTo = (y: number) => {
    const min = Math.min(...ys, -1);
    const max = Math.max(...ys, 1);
    return h - ((y - min) / (max - min)) * (h - 16) - 8;
  };
  const d = ys.map((y, i) => `${i === 0 ? "M" : "L"}${xTo(xs[i]!)},${yTo(y)}`).join(" ");
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(["relu", "sigmoid", "tanh", "gelu"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFn(f)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-xs uppercase",
              fn === f
                ? "border-primary bg-primary-soft text-primary"
                : "border-border bg-surface-2 text-muted",
            )}
          >
            {f}
          </button>
        ))}
      </div>
      <svg width={w} height={h} className="rounded-lg border border-border bg-bg">
        <line x1={0} y1={yTo(0)} x2={w} y2={yTo(0)} stroke="var(--color-border-strong)" />
        <line x1={xTo(0)} y1={0} x2={xTo(0)} y2={h} stroke="var(--color-border-strong)" />
        <path d={d} fill="none" stroke="var(--color-primary)" strokeWidth={2} />
      </svg>
      <p className="text-xs text-muted">CNN 默认 ReLU；Transformer 时代常见 GELU / SiLU。</p>
    </div>
  );
}

function MultiChannelDemo() {
  const [wR, setWR] = useState(0.5);
  const [wG, setWG] = useState(0.3);
  const [wB, setWB] = useState(0.2);
  const R = [
    [2, 1, 0],
    [3, 4, 1],
    [0, 2, 1],
  ];
  const G = [
    [1, 2, 1],
    [0, 3, 2],
    [1, 1, 0],
  ];
  const B = [
    [0, 1, 2],
    [1, 0, 1],
    [2, 1, 0],
  ];
  const out = R.map((row, i) =>
    row.map((v, j) => +(wR * v + wG * G[i]![j]! + wB * B[i]![j]!).toFixed(2)),
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">
        <Slider label="R 权重" value={Math.round(wR * 10)} min={0} max={10} onChange={(n) => setWR(n / 10)} />
        <Slider label="G 权重" value={Math.round(wG * 10)} min={0} max={10} onChange={(n) => setWG(n / 10)} />
        <Slider label="B 权重" value={Math.round(wB * 10)} min={0} max={10} onChange={(n) => setWB(n / 10)} />
      </div>
      <div className="flex flex-wrap gap-4">
        <Grid data={R} label="R 通道" cell={30} />
        <Grid data={G} label="G 通道" cell={30} />
        <Grid data={B} label="B 通道" cell={30} />
        <Grid data={out} label="加权合成" cell={30} />
      </div>
      <p className="text-xs text-muted">
        真实卷积对每个输入通道有独立核，再相加得到一个输出通道。
      </p>
    </div>
  );
}

function ReceptiveDemo() {
  const [layers, setLayers] = useState(2);
  // stack of 3x3 s=1: RF = 1 + 2*layers
  const rf = 1 + 2 * layers;
  return (
    <div className="space-y-4">
      <Slider label="堆叠 3×3 卷积层数 (s=1)" value={layers} min={1} max={6} onChange={setLayers} />
      <div className="rounded-lg border border-border bg-bg px-4 py-3">
        <p className="font-mono text-sm text-fg">
          感受野 ≈ <span className="text-primary text-lg font-semibold">{rf}</span> × {rf}
        </p>
        <p className="mt-1 text-xs text-muted">
          经验：{layers} 个 3×3 等价感受野 {rf}，参数比单层 {rf}×{rf} 更省，且非线性更多。
        </p>
      </div>
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: layers }, (_, i) => (
          <div
            key={i}
            className="rounded-md border border-primary/40 bg-primary-soft px-2 py-1 font-mono text-[10px] text-primary"
          >
            3×3
          </div>
        ))}
      </div>
    </div>
  );
}

function ArchitectureDemo() {
  const [c1, setC1] = useState(32);
  const [pool, setPool] = useState(true);
  let h = 32;
  let w = 32;
  let c = 3;
  const steps: string[] = [`输入 (N,${c},${h},${w})`];
  c = c1;
  steps.push(`Conv3×3 p=1 → (N,${c},${h},${w})`);
  if (pool) {
    h /= 2;
    w /= 2;
    steps.push(`MaxPool2 → (N,${c},${h},${w})`);
  }
  const c2 = c1 * 2;
  c = c2;
  steps.push(`Conv3×3 p=1 → (N,${c},${h},${w})`);
  if (pool) {
    h /= 2;
    w /= 2;
    steps.push(`MaxPool2 → (N,${c},${h},${w})`);
  }
  steps.push(`GAP + Linear → (N,10)`);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="第一层通道" value={c1} min={8} max={64} onChange={(n) => setC1(Math.round(n / 8) * 8 || 8)} />
        <label className="flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-fg">
          <input type="checkbox" checked={pool} onChange={(e) => setPool(e.target.checked)} />
          使用 MaxPool 下采样
        </label>
      </div>
      <ol className="space-y-1.5">
        {steps.map((s, i) => (
          <li
            key={i}
            className="rounded-md border border-border bg-bg px-3 py-2 font-mono text-xs text-fg"
          >
            <span className="mr-2 text-subtle">{i + 1}.</span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}

function FeatureMapDemo() {
  const maps = [
    [
      [0, 0.2, 0.8, 0.9],
      [0.1, 0.5, 1, 0.7],
      [0, 0.3, 0.6, 0.2],
      [0, 0.1, 0.2, 0],
    ],
    [
      [0.9, 0.8, 0.1, 0],
      [0.7, 0.5, 0.2, 0],
      [0.3, 0.2, 0.1, 0],
      [0.1, 0, 0, 0],
    ],
    [
      [0, 0.1, 0.1, 0],
      [0.2, 0.9, 0.8, 0.2],
      [0.1, 0.8, 0.9, 0.1],
      [0, 0.2, 0.2, 0],
    ],
  ];
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted">示意：不同滤波器激活不同区域（边缘 / 角点 / 中心）。</p>
      <div className="flex flex-wrap gap-4">
        {maps.map((m, i) => (
          <Grid key={i} data={m} label={`通道 ${i + 1}`} cell={28} />
        ))}
      </div>
    </div>
  );
}

function TrainToyDemo() {
  const [lr, setLr] = useState(3);
  const steps = 24;
  const losses: number[] = [];
  let L = 2.4;
  for (let i = 0; i < steps; i++) {
    losses.push(L);
    const rate = lr * 0.05;
    L = Math.max(0.05, L * (1 - rate) + (Math.sin(i) * 0.02) / (lr || 1));
  }
  const w = 300;
  const h = 120;
  const maxL = Math.max(...losses);
  const pts = losses
    .map((L, i) => {
      const x = (i / (steps - 1)) * (w - 16) + 8;
      const y = h - 12 - (L / maxL) * (h - 24);
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
  return (
    <div className="space-y-3">
      <Slider label="学习率档位" value={lr} min={1} max={8} onChange={setLr} />
      <svg width={w} height={h} className="rounded-lg border border-border bg-bg">
        <path d={pts} fill="none" stroke="var(--color-primary)" strokeWidth={2} />
      </svg>
      <p className="text-xs text-muted">
        过大：震荡；过小：下降慢。真实训练用 cosine / warmup 更稳。最终 loss ≈{" "}
        {losses[losses.length - 1]!.toFixed(3)}
      </p>
    </div>
  );
}

function TransferDemo() {
  const [freeze, setFreeze] = useState(true);
  const backbone = 11_000_000;
  const head = 5_120;
  const trainable = freeze ? head : backbone + head;
  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm text-fg">
        <input type="checkbox" checked={freeze} onChange={(e) => setFreeze(e.target.checked)} />
        冻结 ImageNet backbone，只训分类头
      </label>
      <div className="grid gap-2 sm:grid-cols-3">
        <Stat label="Backbone 参数" value={backbone.toLocaleString()} />
        <Stat label="新分类头" value={head.toLocaleString()} />
        <Stat label="可训练" value={trainable.toLocaleString()} accent />
      </div>
      <p className="text-xs text-muted">
        小数据集：先冻后融。数据够多再解冻，用更小 lr（如 1e-4）微调。
      </p>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-bg px-3 py-2">
      <p className="text-[10px] uppercase tracking-wider text-subtle">{label}</p>
      <p className={cn("mt-1 font-mono text-lg tabular-nums", accent ? "text-primary" : "text-fg")}>
        {value}
      </p>
    </div>
  );
}

function MetricsDemo() {
  // fixed confusion for demo
  const tp = 10;
  const fp = 40;
  const fn = 5;
  const tn = 945;
  const acc = ((tp + tn) / (tp + tn + fp + fn)) * 100;
  const prec = tp / (tp + fp);
  const rec = tp / (tp + fn);
  const f1 = (2 * prec * rec) / (prec + rec);
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted">
        假设 1000 样本，正类仅 15 个。模型爱预测「负类」。
      </p>
      <div className="grid grid-cols-2 gap-2 max-w-xs font-mono text-xs">
        <div className="rounded-md bg-primary-soft p-3 text-center text-primary">TP {tp}</div>
        <div className="rounded-md bg-danger/10 p-3 text-center text-danger">FP {fp}</div>
        <div className="rounded-md bg-warn/15 p-3 text-center text-warn">FN {fn}</div>
        <div className="rounded-md bg-surface-3 p-3 text-center text-muted">TN {tn}</div>
      </div>
      <div className="flex flex-wrap gap-3 font-mono text-sm">
        <span>Acc {acc.toFixed(1)}%</span>
        <span className="text-primary">F1 {(f1 * 100).toFixed(1)}%</span>
        <span>P {(prec * 100).toFixed(1)}%</span>
        <span>R {(rec * 100).toFixed(1)}%</span>
      </div>
      <p className="text-xs text-muted">准确率看起来很高，但 F1 暴露了少数类识别问题。</p>
    </div>
  );
}

function ChallengeDemo() {
  const problems = [
    { in: 32, k: 3, p: 1, s: 1, out: 32 },
    { in: 32, k: 3, p: 0, s: 1, out: 30 },
    { in: 28, k: 5, p: 0, s: 1, out: 24 },
    { in: 64, k: 3, p: 1, s: 2, out: 32 },
    { in: 224, k: 7, p: 3, s: 2, out: 112 },
    { in: 56, k: 3, p: 1, s: 2, out: 28 },
    { in: 8, k: 3, p: 1, s: 2, out: 4 },
    { in: 13, k: 3, p: 0, s: 2, out: 6 },
  ];
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState("");
  const [msg, setMsg] = useState("");
  const p = problems[idx]!;
  return (
    <div className="space-y-3">
      <p className="font-mono text-sm text-fg">
        in={p.in}, k={p.k}, p={p.p}, s={p.s} → out = ?
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          className="h-10 w-24 rounded-md border border-border bg-bg px-3 font-mono text-sm text-fg"
          placeholder="out"
        />
        <Button
          onClick={() => {
            const n = Number(guess);
            if (n === p.out) {
              setMsg("正确！");
              setIdx((i) => (i + 1) % problems.length);
              setGuess("");
            } else {
              setMsg(`再算算：floor((${p.in}+2*${p.p}-${p.k})/${p.s})+1 = ${p.out}`);
            }
          }}
        >
          提交
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setIdx((i) => (i + 1) % problems.length);
            setGuess("");
            setMsg("");
          }}
        >
          下一题
        </Button>
      </div>
      {msg ? <p className="text-sm text-primary">{msg}</p> : null}
    </div>
  );
}
