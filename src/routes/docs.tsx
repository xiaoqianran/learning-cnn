import { createFileRoute, Link } from "@tanstack/react-router";
import { DOC_SECTIONS, DOCS_MAP } from "@/data/docs-map";
import { getLesson } from "@/data/lessons";
import { BookOpen, ExternalLink, Library, Search } from "lucide-react";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/docs")({
  component: DocsMapPage,
});

function DocsMapPage() {
  const [q, setQ] = useState("");
  const linked = DOCS_MAP.filter((d) => d.lessonSlug).length;
  const percent = Math.round((linked / DOCS_MAP.length) * 100);

  const grouped = useMemo(() => {
    const query = q.trim().toLowerCase();
    return DOC_SECTIONS.map((section) => ({
      section,
      items: DOCS_MAP.filter((d) => {
        if (d.section !== section) return false;
        if (!query) return true;
        return (
          d.title.toLowerCase().includes(query) ||
          d.note?.toLowerCase().includes(query) ||
          d.lessonSlug?.toLowerCase().includes(query) ||
          section.toLowerCase().includes(query)
        );
      }),
    })).filter((g) => g.items.length > 0);
  }, [q]);

  return (
    <div className="mx-auto max-w-3xl pb-16">
      <header className="mb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-primary">
          <Library className="h-3.5 w-3.5" />
          对照权威资料
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-fg sm:text-3xl">文档地图</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          CS231n、PyTorch 官方、经典论文 ↔ 本站交互课。外部负责规范与深度，本站负责直觉与练习。
        </p>
      </header>

      <div className="mb-5 rounded-xl border border-border bg-surface p-4">
        <p className="text-xs font-medium text-muted">已挂接本站课</p>
        <p className="mt-0.5 font-display text-2xl font-semibold tabular-nums text-fg">{percent}%</p>
        <p className="text-xs text-subtle">
          {linked}/{DOCS_MAP.length} 条目
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-3">
          <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索文档或课程…"
          className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-fg"
        />
      </div>

      <div className="space-y-8">
        {grouped.map((g) => (
          <section key={g.section}>
            <h2 className="font-display text-base font-semibold text-fg">{g.section}</h2>
            <ul className="mt-3 space-y-2">
              {g.items.map((it) => {
                const lesson = it.lessonSlug ? getLesson(it.lessonSlug) : undefined;
                return (
                  <li
                    key={it.id}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-fg">{it.title}</p>
                      {it.note ? <p className="mt-0.5 text-xs text-muted">{it.note}</p> : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={it.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface-2 px-3 text-xs text-muted no-underline hover:text-fg"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        原文
                      </a>
                      {lesson ? (
                        <Link
                          to="/lesson/$slug"
                          params={{ slug: lesson.slug }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-fg no-underline"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          本站课
                        </Link>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
