"use client";

import { useMemo, useState } from "react";
import type { NarrativeTree, NarrativeNode } from "@/lib/repo";

const COL_WIDTH = 220;
const ROW_HEIGHT = 100;
const BOX_W = 180;
const BOX_H = 72;
const PAD_X = 24;
const PAD_Y = 24;

type Positioned = NarrativeNode & { id: string; x: number; y: number };

type Link = {
  from: Positioned;
  to: Positioned;
  canonical: boolean;
};

function layout(tree: NarrativeTree): {
  nodes: Positioned[];
  links: Link[];
  width: number;
  height: number;
} {
  const byChapter = new Map<number, (NarrativeNode & { id: string })[]>();
  for (const [id, node] of Object.entries(tree.nodes)) {
    const arr = byChapter.get(node.chapter) ?? [];
    arr.push({ ...node, id });
    byChapter.set(node.chapter, arr);
  }

  const chapters = [...byChapter.keys()].sort((a, b) => a - b);
  const positioned = new Map<string, Positioned>();
  let maxLane = 0;

  for (let col = 0; col < chapters.length; col++) {
    const ch = chapters[col];
    const nodes = byChapter.get(ch)!;
    nodes.sort((a, b) => {
      if (a.canonical !== b.canonical) return a.canonical ? -1 : 1;
      return (a.branch_id ?? "").localeCompare(b.branch_id ?? "");
    });
    nodes.forEach((n, lane) => {
      positioned.set(n.id, {
        ...n,
        x: PAD_X + col * COL_WIDTH,
        y: PAD_Y + lane * ROW_HEIGHT,
      });
      if (lane > maxLane) maxLane = lane;
    });
  }

  const links: Link[] = [];
  for (const n of positioned.values()) {
    if (!n.parent) continue;
    const p = positioned.get(n.parent);
    if (!p) continue;
    links.push({
      from: p,
      to: n,
      canonical: p.canonical && n.canonical,
    });
  }

  const width = PAD_X * 2 + chapters.length * COL_WIDTH;
  const height = PAD_Y * 2 + (maxLane + 1) * ROW_HEIGHT;
  return { nodes: [...positioned.values()], links, width, height };
}

function curve(from: Positioned, to: Positioned): string {
  const x1 = from.x + BOX_W;
  const y1 = from.y + BOX_H / 2;
  const x2 = to.x;
  const y2 = to.y + BOX_H / 2;
  const mid = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
}

export default function TreeView({ tree }: { tree: NarrativeTree }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const { nodes, links, width, height } = useMemo(() => layout(tree), [tree]);
  const node = selected ? nodes.find((n) => n.id === selected) : null;

  const reachable = useMemo(() => {
    if (!hovered) return null;
    const set = new Set<string>([hovered]);
    let added = true;
    while (added) {
      added = false;
      for (const l of links) {
        if (set.has(l.from.id) && !set.has(l.to.id)) {
          set.add(l.to.id);
          added = true;
        }
      }
    }
    return set;
  }, [hovered, links]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-ink-600">
        <button
          onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
          className="border border-ink-200 px-2 py-1 hover:border-ink-400"
          aria-label="Dézoomer"
        >
          −
        </button>
        <span className="font-mono w-12 text-center">{Math.round(zoom * 100)}%</span>
        <button
          onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}
          className="border border-ink-200 px-2 py-1 hover:border-ink-400"
          aria-label="Zoomer"
        >
          +
        </button>
        <span className="ml-4">
          <span className="inline-block w-3 h-3 align-middle bg-ink-800 mr-1"></span>
          canonique
        </span>
        <span>
          <span className="inline-block w-3 h-3 align-middle border border-ink-400 mr-1"></span>
          sentier abandonné
        </span>
      </div>

      <div className="border border-ink-200 bg-white overflow-auto relative" style={{ maxHeight: 640 }}>
        <svg
          width={width * zoom}
          height={height * zoom}
          viewBox={`0 0 ${width} ${height}`}
          className="block"
        >
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#0e0e0c" />
            </marker>
            <marker
              id="arrow-dim"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#888880" />
            </marker>
          </defs>

          {/* Liens */}
          <g>
            {links.map((l, i) => {
              const dim = !l.canonical;
              const highlighted = reachable?.has(l.from.id) && reachable.has(l.to.id);
              return (
                <path
                  key={i}
                  d={curve(l.from, l.to)}
                  fill="none"
                  stroke={highlighted ? "#c25d3d" : dim ? "#888880" : "#0e0e0c"}
                  strokeWidth={highlighted ? 2 : 1}
                  strokeDasharray={dim && !highlighted ? "4 3" : undefined}
                  markerEnd={`url(#${dim && !highlighted ? "arrow-dim" : "arrow"})`}
                  opacity={highlighted ? 1 : dim ? 0.6 : 1}
                />
              );
            })}
          </g>

          {/* Nœuds */}
          <g>
            {nodes.map((n) => {
              const isSelected = selected === n.id;
              const isHovered = hovered === n.id;
              const inReach = reachable?.has(n.id);
              const fill = n.canonical ? "#0e0e0c" : "#f7f7f5";
              const textColor = n.canonical ? "#f7f7f5" : "#0e0e0c";
              const stroke =
                isSelected || isHovered
                  ? "#c25d3d"
                  : n.canonical
                    ? "#0e0e0c"
                    : "#888880";
              const strokeWidth = isSelected ? 3 : isHovered ? 2 : 1;
              const opacity = reachable && !inReach ? 0.3 : 1;

              return (
                <g
                  key={n.id}
                  transform={`translate(${n.x},${n.y})`}
                  onMouseEnter={() => setHovered(n.id)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => setSelected(n.id)}
                  style={{ cursor: "pointer", opacity }}
                >
                  <rect
                    width={BOX_W}
                    height={BOX_H}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                  />
                  <text
                    x={10}
                    y={16}
                    fontSize={9}
                    fontFamily="JetBrains Mono, ui-monospace, monospace"
                    fill={textColor}
                    opacity={0.6}
                  >
                    C{n.chapter.toString().padStart(2, "0")}
                    {n.branch_id ? ` · ${n.branch_id.toUpperCase()}` : ""}
                    {n.canonical ? "" : " · alt"}
                  </text>
                  <text
                    x={10}
                    y={36}
                    fontSize={12}
                    fontFamily="Inter, system-ui, sans-serif"
                    fontWeight={500}
                    fill={textColor}
                  >
                    {truncate(n.title || "—", 26)}
                  </text>
                  {n.register && (
                    <text
                      x={10}
                      y={52}
                      fontSize={9}
                      fontFamily="Inter, system-ui, sans-serif"
                      fontStyle="italic"
                      fill={textColor}
                      opacity={0.7}
                    >
                      {truncate(n.register, 32)}
                    </text>
                  )}
                  {n.tension > 0 && (
                    <g transform={`translate(${BOX_W - 10}, ${BOX_H - 10})`}>
                      <text
                        textAnchor="end"
                        fontSize={9}
                        fontFamily="JetBrains Mono, ui-monospace, monospace"
                        fill={textColor}
                        opacity={0.7}
                      >
                        {n.tension}
                      </text>
                    </g>
                  )}
                  {n.card_played && (
                    <g transform={`translate(${BOX_W - 14}, 14)`}>
                      <text fontSize={11} textAnchor="middle">🃏</text>
                    </g>
                  )}
                  {n.achievements?.length > 0 && (
                    <g transform={`translate(${BOX_W - 30}, 14)`}>
                      <text fontSize={11} textAnchor="middle">🏆</text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {node && <DetailPanel node={node} onClose={() => setSelected(null)} />}
    </div>
  );
}

function DetailPanel({ node, onClose }: { node: Positioned; onClose: () => void }) {
  return (
    <aside className="border border-ink-200 bg-white p-4 space-y-3">
      <header className="flex items-baseline justify-between border-b border-ink-200 pb-2">
        <div>
          <div className="text-xs uppercase tracking-wide text-ink-400 font-mono">
            Chapitre {node.chapter.toString().padStart(2, "0")}
            {node.branch_id ? ` · sentier ${node.branch_id.toUpperCase()}` : ""}
            {!node.canonical && " · abandonné"}
          </div>
          <h3 className="font-serif text-xl mt-1">{node.title || "—"}</h3>
        </div>
        <button
          onClick={onClose}
          className="text-sm text-ink-400 hover:text-ink-800"
          aria-label="Fermer"
        >
          ✕
        </button>
      </header>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {node.register && (
          <Row label="Registre" value={<span className="italic">{node.register}</span>} />
        )}
        {node.tension > 0 && <Row label="Tension" value={`${node.tension}/100`} />}
        {node.card_played && <Row label="Carte jouée" value={`🃏 ${node.card_played}`} />}
        {node.hooks_opened?.length > 0 && (
          <Row label="Promesses ouvertes" value={node.hooks_opened.join(", ")} />
        )}
        {node.hooks_closed?.length > 0 && (
          <Row label="Promesses fermées" value={node.hooks_closed.join(", ")} />
        )}
        {node.achievements?.length > 0 && (
          <Row label="Achievements" value={`🏆 ${node.achievements.join(", ")}`} />
        )}
        {node.file && (
          <Row
            label="Fichier"
            value={<code className="text-xs font-mono">{node.file}</code>}
          />
        )}
      </dl>

      {node.canonical && (
        <ChapterPreview slug={node.file?.split("/").pop() ?? ""} />
      )}
    </aside>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <>
      <dt className="text-xs uppercase tracking-wide text-ink-400">{label}</dt>
      <dd className="text-ink-800">{value}</dd>
    </>
  );
}

function ChapterPreview({ slug }: { slug: string }) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!slug) return null;

  return (
    <div className="border-t border-ink-200 pt-3">
      {!content && !loading && (
        <button
          className="text-sm underline hover:text-accent"
          onClick={async () => {
            setLoading(true);
            try {
              const res = await fetch(`/api/chapters?slug=${encodeURIComponent(slug)}`);
              if (res.ok) {
                const data = (await res.json()) as { content: string };
                setContent(data.content);
              }
            } finally {
              setLoading(false);
            }
          }}
        >
          → Charger le texte du chapitre
        </button>
      )}
      {loading && <p className="text-sm text-ink-400">Chargement…</p>}
      {content && (
        <pre className="font-serif text-sm whitespace-pre-wrap max-h-80 overflow-y-auto bg-ink-50 p-3">
          {content.slice(0, 2000)}
          {content.length > 2000 && "\n\n[…]"}
        </pre>
      )}
    </div>
  );
}

function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}
