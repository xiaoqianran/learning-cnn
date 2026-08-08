import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BrainCircuit, Check, Flag, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/studio")({
  component: StudioPage,
});

type Quest = {
  id: string;
  title: string;
  prompt: string;
  answer: number;
  hint: string;
};

const QUESTS: Quest[] = [
  {
    id: "q1",
    title: "Same 卷积",
    prompt: "in=224, k=3, p=1, s=1 → out?",
    answer: 224,
    hint: "same 保持空间尺寸",
  },
  {
    id: "q2",
    title: "Valid 卷积",
    prompt: "in=32, k=5, p=0, s=1 → out?",
    answer: 28,
    hint: "32-5+1=28",
  },
  {
    id: "q3",
    title: "Stride 下采样",
    prompt: "in=64, k=3, p=1, s=2 → out?",
    answer: 32,
    hint: "floor((64+2-3)/2)+1=32",
  },
  {
    id: "q4",
    title: "参数量",
    prompt: "Conv2d(3,64,3) 权重参数个数（不含 bias）?",
    answer: 1728,
    hint: "64*3*3*3=1728",
  },
  {
    id: "q5",
    title: "感受野",
    prompt: "两个 3×3 s=1 堆叠，感受野边长?",
    answer: 5,
    hint: "3+3-1=5",
  },
  {
    id: "q6",
    title: "池化后",
    prompt: "特征图 56×56 经 MaxPool2d(2) 后边长?",
    answer: 28,
    hint: "减半",
  },
];

const KEY = "cnn-learn-studio-quests";

function loadDone(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as string[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function StudioPage() {
  const [done, setDone] = useState<string[]>(() =>
    typeof window !== "undefined" ? loadDone() : [],
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  const progress = useMemo(
    () => Math.round((done.length / QUESTS.length) * 100),
    [done],
  );

  function mark(id: string) {
    setDone((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  function reset() {
    setDone([]);
    setAnswers({});
    setFeedback({});
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="mx-auto max-w-3xl pb-16">
      <header className="mb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-primary">
          <BrainCircuit className="h-3.5 w-3.5" />
          闯关工坊
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-fg sm:text-3xl">
          尺寸与参数工坊
        </h1>
        <p className="mt-2 text-sm text-muted">
          面试高频手算题。全部通过后去{" "}
          <Link to="/certificate" className="text-primary no-underline hover:underline">
            结业
          </Link>{" "}
          更有底气。
        </p>
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-4">
        <Flag className="h-4 w-4 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-fg">
            进度 {done.length}/{QUESTS.length}
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-3">
            <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <Button size="sm" variant="secondary" onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" />
          重置
        </Button>
      </div>

      <ul className="space-y-3">
        {QUESTS.map((q, i) => {
          const ok = done.includes(q.id);
          return (
            <li
              key={q.id}
              className={cn(
                "rounded-xl border p-4",
                ok ? "border-primary/30 bg-primary-soft/40" : "border-border bg-surface",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-subtle">关卡 {i + 1}</p>
                  <h2 className="font-display text-base font-semibold text-fg">{q.title}</h2>
                  <p className="mt-1 font-mono text-sm text-muted">{q.prompt}</p>
                </div>
                {ok ? (
                  <span className="inline-flex items-center gap-1 text-xs text-primary">
                    <Check className="h-3.5 w-3.5" />
                    通过
                  </span>
                ) : null}
              </div>
              {!ok ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <input
                    value={answers[q.id] ?? ""}
                    onChange={(e) =>
                      setAnswers((a) => ({ ...a, [q.id]: e.target.value }))
                    }
                    className="h-10 w-32 rounded-md border border-border bg-bg px-3 font-mono text-sm text-fg"
                    placeholder="答案"
                  />
                  <Button
                    onClick={() => {
                      const n = Number(answers[q.id]);
                      if (n === q.answer) {
                        mark(q.id);
                        setFeedback((f) => ({ ...f, [q.id]: "正确！" }));
                      } else {
                        setFeedback((f) => ({
                          ...f,
                          [q.id]: `不对。提示：${q.hint}`,
                        }));
                      }
                    }}
                  >
                    提交
                  </Button>
                </div>
              ) : null}
              {feedback[q.id] ? (
                <p className="mt-2 text-xs text-primary">{feedback[q.id]}</p>
              ) : null}
            </li>
          );
        })}
      </ul>

      {done.length === QUESTS.length ? (
        <div className="mt-6 rounded-xl border border-primary/30 bg-primary-soft p-4 text-center">
          <p className="font-display text-lg font-semibold text-fg">工坊全通关</p>
          <p className="mt-1 text-sm text-muted">尺寸手算已过关，继续刷课程测验冲击结业吧。</p>
          <Link to="/lab" className="mt-3 inline-block no-underline">
            <Button>去练习场</Button>
          </Link>
        </div>
      ) : null}
    </div>
  );
}
