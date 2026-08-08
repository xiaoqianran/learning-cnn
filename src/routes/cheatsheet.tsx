import { createFileRoute } from "@tanstack/react-router";
import { BookMarked } from "lucide-react";

export const Route = createFileRoute("/cheatsheet")({
  component: CheatsheetPage,
});

const SECTIONS: { title: string; items: { k: string; v: string }[] }[] = [
  {
    title: "尺寸与参数",
    items: [
      { k: "out 尺寸", v: "⌊(in + 2p − k) / s⌋ + 1" },
      { k: "same (k 奇数,s=1)", v: "p = (k−1)/2" },
      { k: "Conv 参数", v: "Cout × (Cin × k × k + 1)" },
      { k: "深度可分离", v: "Cin·k·k + Cin·Cout" },
    ],
  },
  {
    title: "层直觉",
    items: [
      { k: "Conv", v: "局部加权；权重共享" },
      { k: "Pool", v: "降采样；Max 保强响应" },
      { k: "1×1 Conv", v: "通道升降维 / 混通道" },
      { k: "GAP", v: "AdaptiveAvgPool → 向量" },
      { k: "BN", v: "稳分布；推理用 running 统计" },
      { k: "Dropout", v: "训练随机丢；推理缩放" },
    ],
  },
  {
    title: "激活",
    items: [
      { k: "ReLU", v: "max(0,x) 默认首选" },
      { k: "LeakyReLU", v: "负半轴小斜率" },
      { k: "GELU / SiLU", v: "现代架构常见" },
      { k: "Softmax", v: "分类 logits → 概率" },
    ],
  },
  {
    title: "PyTorch 速记",
    items: [
      { k: "布局", v: "NCHW" },
      { k: "nn.Conv2d", v: "in, out, k, stride, padding" },
      { k: "train/eval", v: "BN/Dropout 行为切换" },
      { k: "zero_grad", v: "step 前清空梯度" },
      { k: "state_dict", v: "保存/加载权重" },
      { k: "no_grad", v: "验证/推理关梯度" },
    ],
  },
  {
    title: "训练配方",
    items: [
      { k: "损失", v: "CE（多类）/ BCE（多标签）" },
      { k: "优化", v: "SGD+mom 或 AdamW" },
      { k: "LR", v: "第一超参；cosine/warmup" },
      { k: "增强", v: "Crop + Flip + ColorJitter" },
      { k: "迁移", v: "冻 backbone → 训头 → 微调" },
      { k: "早停", v: "看 val loss / F1" },
    ],
  },
  {
    title: "经典结构",
    items: [
      { k: "VGG", v: "堆 3×3；通道倍增" },
      { k: "ResNet", v: "y = F(x)+x" },
      { k: "Inception", v: "多尺度并行" },
      { k: "MobileNet", v: "depthwise separable" },
      { k: "EfficientNet", v: "复合缩放 d/w/r" },
    ],
  },
];

function CheatsheetPage() {
  return (
    <div className="mx-auto max-w-3xl pb-16">
      <header className="mb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-primary">
          <BookMarked className="h-3.5 w-3.5" />
          一页纸
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-fg">CNN 速查表</h1>
        <p className="mt-1 text-sm text-muted">写代码 / 面试前扫一眼</p>
      </header>
      <div className="space-y-6">
        {SECTIONS.map((sec) => (
          <section key={sec.title} className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            <h2 className="font-display text-base font-semibold text-fg">{sec.title}</h2>
            <dl className="mt-3 divide-y divide-border">
              {sec.items.map((it) => (
                <div key={it.k} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:gap-4">
                  <dt className="shrink-0 font-mono text-sm text-primary sm:w-40">{it.k}</dt>
                  <dd className="text-sm text-muted">{it.v}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
