// Server-only helpers for DSA: OnlineCompiler.io integration (sync endpoint).
// Maps our internal language names to OnlineCompiler.io compiler IDs.
export const ONLINECOMPILER_LANGUAGES: Record<string, string> = {
  "C++": "g++-15",
  Python: "python-3.14",
  Java: "openjdk-25",
  JavaScript: "typescript-deno", // Deno runs JS too
};

// Backwards-compat alias so existing imports don't break.
export const JUDGE0_LANGUAGES = ONLINECOMPILER_LANGUAGES;

const API_BASE = "https://api.onlinecompiler.io";

type RunPayload = {
  language_id: string | number; // accept legacy numeric ids; we coerce to string
  source_code: string;
  stdin?: string;
  expected_output?: string;
};

type OnlineCompilerResponse = {
  output: string;
  error: string;
  status: "success" | "error" | string;
  exit_code: number;
  signal: number | null;
  time: string;
  total: string;
  memory: string;
};

// Normalized result shape used by dsa.functions.ts (mirrors prior Judge0Result).
export type Judge0Result = {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  status: { id: number; description: string };
  time: string | null;
  memory: number | null;
};

const STATUS_ACCEPTED = 3;
const STATUS_WRONG_ANSWER = 4;
const STATUS_TLE = 5;
const STATUS_COMPILE_ERROR = 6;
const STATUS_RUNTIME_ERROR = 7;

export async function judge0Submit(
  payload: RunPayload,
): Promise<Judge0Result> {
  const serverEnv =
    typeof process !== "undefined" && process?.env
      ? process.env
      : undefined;
  const key =
    serverEnv?.ONLINECOMPILER_API_KEY ||
    import.meta.env.VITE_ONLINECOMPILER_API_KEY;
  if (!key) throw new Error("ONLINECOMPILER_API_KEY not configured");

  const compiler = String(payload.language_id);

  const res = await fetch(`${API_BASE}/api/run-code-sync/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: key,
    },
    body: JSON.stringify({
      compiler,
      code: payload.source_code,
      input: payload.stdin ?? "",
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OnlineCompiler error ${res.status}: ${text}`);
  }

  const data = (await res.json()) as OnlineCompilerResponse;

  // Map response → Judge0-style status so the rest of the code works unchanged.
  let statusId: number;
  let description: string;

  if (data.signal === 9 || (data.exit_code === 124)) {
    statusId = STATUS_TLE;
    description = "Time Limit Exceeded";
  } else if (data.status === "success" && data.exit_code === 0) {
    statusId = STATUS_ACCEPTED;
    description = "Accepted";
  } else if (data.error && /(syntax|compil|expected|error:)/i.test(data.error) && data.exit_code !== 0 && !data.output) {
    // Heuristic: treat pre-execution errors as compile errors
    statusId = STATUS_COMPILE_ERROR;
    description = "Compilation Error";
  } else if (data.exit_code !== 0) {
    statusId = STATUS_RUNTIME_ERROR;
    description = "Runtime Error";
  } else {
    statusId = STATUS_ACCEPTED;
    description = "Accepted";
  }

  const isCompileError = statusId === STATUS_COMPILE_ERROR;

  return {
    stdout: data.output || null,
    stderr: !isCompileError ? data.error || null : null,
    compile_output: isCompileError ? data.error || null : null,
    message: null,
    status: { id: statusId, description },
    time: data.time ?? null,
    memory: data.memory ? parseInt(data.memory, 10) : null,
  };
}

export function judgeStatusToSubmissionStatus(
  statusId: number,
):
  | "accepted"
  | "wrong_answer"
  | "time_limit_exceeded"
  | "runtime_error"
  | "compile_error" {
  if (statusId === STATUS_ACCEPTED) return "accepted";
  if (statusId === STATUS_WRONG_ANSWER) return "wrong_answer";
  if (statusId === STATUS_TLE) return "time_limit_exceeded";
  if (statusId === STATUS_COMPILE_ERROR) return "compile_error";
  return "runtime_error";
}

export function normalizeOutput(s: string | null | undefined): string {
  if (!s) return "";
  return s.replace(/\r\n/g, "\n").trimEnd();
}
