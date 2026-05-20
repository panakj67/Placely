import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { adminGetAIStats } from "@/server/admin.functions";
import { ArrowLeft, Loader2, RefreshCcw, TrendingUp, DollarSign, Activity } from "lucide-react";

export const Route = createFileRoute("/admin/ai")({ component: AdminAIPage });

type RangeKey = "24h" | "7d" | "all";

type HistoryEvent = {
  timestamp: string;
  keyIndex: number;
  type: "success" | "error";
  latency?: number;
  tokens?: number;
  errorStatus?: number | null;
  message?: string;
};

const RANGE_OPTIONS: { value: RangeKey; label: string; description: string }[] = [
  { value: "24h", label: "24h", description: "Last 24 hours" },
  { value: "7d", label: "7d", description: "Last 7 days" },
  { value: "all", label: "All", description: "All recorded data" },
];

function AdminAIPage() {
  const fetchAI = useServerFn(adminGetAIStats);
  const [aiStats, setAiStats] = useState<any | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [range, setRange] = useState<RangeKey>("24h");

  const loadStats = async () => {
    setRefreshing(true);
    try {
      const data = await fetchAI();
      setAiStats(data);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStats().catch(() => {});
  }, [fetchAI]);

  const rows = aiStats?.stats || [];

  const filteredRows = useMemo(() => {
    const now = Date.now();
    const cutoff = range === "24h" ? now - 24 * 60 * 60 * 1000 : range === "7d" ? now - 7 * 24 * 60 * 60 * 1000 : 0;

    return rows.map((row: any) => {
      const history: HistoryEvent[] = Array.isArray(row.history) ? row.history : [];
      const filteredHistory = history.filter((event) => {
        try {
          const time = new Date(event.timestamp).getTime();
          return range === "all" ? true : time >= cutoff;
        } catch {
          // If timestamp parsing fails, exclude the event
          return false;
        }
      });

      const successEvents = filteredHistory.filter((event) => event.type === "success");
      const errorEvents = filteredHistory.filter((event) => event.type === "error");
      const requests = successEvents.length;
      const errors = errorEvents.length;
      const tokens = successEvents.reduce((sum, event) => sum + Number(event.tokens ?? 0), 0);

      return {
        ...row,
        filteredHistory,
        rangeRequests: requests,
        rangeErrors: errors,
        rangeTokens: tokens,
        rangeAvgLatency: requests > 0 ? Math.round(successEvents.reduce((sum, event) => sum + Number(event.latency ?? 0), 0) / requests) : 0,
        rangeErrorRate: requests + errors > 0 ? Math.round((errors / (requests + errors)) * 100) : 0,
        rangeTokensPerRequest: requests > 0 ? Math.round(tokens / requests) : 0,
      };
    });
  }, [rows, range]);

  const totalRequests = filteredRows.reduce((sum: number, row: any) => sum + Number(row.rangeRequests ?? 0), 0);
  const totalErrors = filteredRows.reduce((sum: number, row: any) => sum + Number(row.rangeErrors ?? 0), 0);
  const totalTokens = filteredRows.reduce((sum: number, row: any) => sum + Number(row.rangeTokens ?? 0), 0);
  const maxRequests = Math.max(...filteredRows.map((row: any) => Number(row.rangeRequests ?? 0)), 1);
  const maxTokens = Math.max(...filteredRows.map((row: any) => Number(row.rangeTokens ?? 0)), 1);

  if (!aiStats) {
    return (
      <div className="flex justify-center p-12 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">AI Provider Stats</h1>
          <p className="text-sm text-muted-foreground">
            Provider: <strong>{aiStats.provider}</strong> · History range: <strong>{RANGE_OPTIONS.find((item) => item.value === range)?.label}</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setRange(option.value)}
              className={`rounded-full border px-3 py-2 text-sm transition-colors ${
                range === option.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:bg-surface"
              }`}
            >
              {option.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => loadStats().catch(() => {})}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors hover:bg-surface"
          >
            <RefreshCcw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh
          </button>
          <Link to="/admin" className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard icon={Activity} label="Requests" value={totalRequests} helper="Across all configured keys" />
        <SummaryCard icon={DollarSign} label="Tokens" value={totalTokens} helper="Total tokens used by AI calls" />
        <SummaryCard icon={TrendingUp} label="Errors" value={totalErrors} helper="Failures across all keys" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {filteredRows.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground shadow-card xl:col-span-2">
            No AI key activity yet.
          </div>
        ) : (
          filteredRows.map((row: any) => (
            <KeyChartCard
              key={row.keyIndex}
              row={row}
              maxRequests={maxRequests}
              maxTokens={maxTokens}
            />
          ))
        )}
      </div>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, helper }: { icon: any; label: string; value: number; helper: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4 text-primary" />
        <span className="text-xs uppercase tracking-[0.18em]">{label}</span>
      </div>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{helper}</p>
    </div>
  );
}

function KeyChartCard({ row, maxRequests, maxTokens }: { row: any; maxRequests: number; maxTokens: number }) {
  const requestPath = buildSeriesPath(row.filteredHistory, "requests");
  const tokenPath = buildSeriesPath(row.filteredHistory, "tokens");
  const requestPoints = buildSeriesPoints(row.filteredHistory, "requests");
  const tokenPoints = buildSeriesPoints(row.filteredHistory, "tokens");
  const requestPct = Math.round((Number(row.rangeRequests ?? 0) / maxRequests) * 100);
  const tokenPct = Math.round((Number(row.rangeTokens ?? 0) / maxTokens) * 100);

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Key #{row.keyIndex}</p>
          <h2 className="mt-1 text-lg font-semibold">{row.keyPreview}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Status: {row.status} · Requests: {row.rangeRequests} · Errors: {row.rangeErrors} · Avg latency: {row.rangeAvgLatency}ms
          </p>
        </div>
        <div className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
          {row.rangeErrorRate}% error rate
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <MetricBar label="Requests" value={row.rangeRequests} max={maxRequests} tone="primary" />
        <MetricBar label="Tokens" value={row.rangeTokens ?? 0} max={maxTokens} tone="warm" />

        <div className="grid grid-cols-2 gap-3 text-sm">
          <SmallStat label="Requests" value={row.rangeRequests} />
          <SmallStat label="Tokens/Req" value={row.rangeTokensPerRequest ?? 0} />
          <SmallStat label="Errors" value={row.rangeErrors} />
          <SmallStat label="Last Used" value={row.lastUsed ? new Date(row.lastUsed).toLocaleString() : "Never"} isText />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ChartBlock
            title="Requests Over Time"
            total={row.rangeRequests}
            path={requestPath}
            points={requestPoints}
            stroke="stroke-primary"
            fill="rgba(99, 102, 241, 0.12)"
          />
          <ChartBlock
            title="Tokens Over Time"
            total={row.rangeTokens ?? 0}
            path={tokenPath}
            points={tokenPoints}
            stroke="stroke-fuchsia-500"
            fill="rgba(217, 70, 239, 0.12)"
          />
        </div>
      </div>
    </div>
  );
}

function MetricBar({ label, value, max, tone }: { label: string; value: number; max: number; tone: "primary" | "warm" }) {
  const width = Math.max(6, Math.round((Number(value ?? 0) / Math.max(max, 1)) * 100));
  const gradient = tone === "primary" ? "from-primary to-primary-glow" : "from-amber-400 to-fuchsia-500";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-3 rounded-full bg-muted/60">
        <div className={`h-3 rounded-full bg-linear-to-r ${gradient} transition-all`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function SmallStat({ label, value, isText = false }: { label: string; value: string | number; isText?: boolean }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-surface/60 p-3">
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p className={`mt-1 ${isText ? "text-sm" : "text-lg"} font-semibold`}>{value}</p>
    </div>
  );
}

function ChartBlock({
  title,
  total,
  path,
  points,
  stroke,
  fill,
}: {
  title: string;
  total: number;
  path: string;
  points: Array<{ x: number; y: number }>;
  stroke: string;
  fill: string;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-surface/50 p-3">
      <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>{title}</span>
        <span>{total}</span>
      </div>
      <svg viewBox="0 0 320 140" className="h-36 w-full overflow-visible" role="img" aria-label={title}>
        <defs>
          <linearGradient id={title.replace(/\s+/g, "-").toLowerCase()} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={fill.replace(/rgba\(([^,]+), ([^,]+), ([^,]+), ([^)]+)\)/, "rgb($1 $2 $3)")} stopOpacity="0.28" />
            <stop offset="100%" stopColor={fill.replace(/rgba\(([^,]+), ([^,]+), ([^,]+), ([^)]+)\)/, "rgb($1 $2 $3)")} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="320" height="140" rx="16" fill="transparent" />
        {renderGridLines()}
        {path ? (
          <>
            <path d={`${path} L 288 116 L 32 116 Z`} fill={`url(#${title.replace(/\s+/g, "-").toLowerCase()})`} opacity="0.6" />
            <path d={path} fill="none" strokeWidth="3" className={stroke} strokeLinecap="round" strokeLinejoin="round" />
            {points.slice(-5).map((point, index) => (
              <circle key={`${point.x}-${index}`} cx={point.x} cy={point.y} r="3.5" className={stroke} fill="white" strokeWidth="2" />
            ))}
          </>
        ) : (
          <text x="50%" y="50%" textAnchor="middle" className="fill-muted-foreground text-xs">
            No chart data yet
          </text>
        )}
      </svg>
    </div>
  );
}

function renderGridLines() {
  const lines = [];
  for (let i = 0; i < 4; i++) {
    const y = 20 + i * 28;
    lines.push(<line key={i} x1="24" y1={y} x2="296" y2={y} stroke="currentColor" opacity="0.08" strokeDasharray="4 4" />);
  }
  return lines;
}

function buildSeriesPoints(history: HistoryEvent[], metric: "requests" | "tokens") {
  const events = [...(history ?? [])]
    .filter((event) => event.type === "success")
    .sort((left, right) => new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime());

  if (events.length === 0) return [];

  let cumulative = 0;
  const rawPoints = events.map((event) => {
    cumulative += metric === "requests" ? 1 : Number(event.tokens ?? 0);
    return {
      x: new Date(event.timestamp).getTime(),
      y: cumulative,
    };
  });

  return normalizePoints(rawPoints);
}

function buildSeriesPath(history: HistoryEvent[], metric: "requests" | "tokens") {
  const points = buildSeriesPoints(history, metric);
  if (points.length === 0) return "";
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
}

function normalizePoints(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) return [];
  if (points.length === 1) {
    return [{ x: 32, y: 104 }];
  }

  const minX = points[0].x;
  const maxX = points[points.length - 1].x;
  const maxY = Math.max(...points.map((point) => point.y), 1);
  const width = 256;
  const height = 88;
  const left = 32;
  const top = 20;

  return points.map((point) => {
    const xRatio = maxX === minX ? 0 : (point.x - minX) / (maxX - minX);
    const yRatio = point.y / maxY;
    return {
      x: Math.round(left + xRatio * width),
      y: Math.round(top + height - yRatio * height),
    };
  });
}
