import { LOTTIE_PACKAGE } from "../data/lottie";
import { adb } from "./adb";

/** What Android's frame counter (`dumpsys gfxinfo`) reports for Lottie since the last reset. */
export interface FrameStats {
  flow: string;
  totalFrames: number;
  jankyFrames: number;
  jankyPercent: number;
  p50Ms: number;
  p90Ms: number;
  p95Ms: number;
  p99Ms: number;
  slowUiThread: number;
  missedDeadline: number;
}

/** Starts counting frames from zero. */
export function resetFrames(): void {
  adb("shell", "dumpsys", "gfxinfo", LOTTIE_PACKAGE, "reset");
}

/** Reads the frames rendered since {@link resetFrames}. */
export function readFrames(flow: string): FrameStats {
  const report = adb("shell", "dumpsys", "gfxinfo", LOTTIE_PACKAGE);
  const number = (pattern: RegExp) => Number(report.match(pattern)?.[1] ?? Number.NaN);
  return {
    flow,
    totalFrames: number(/Total frames rendered: (\d+)/),
    jankyFrames: number(/Janky frames: (\d+)/),
    jankyPercent: number(/Janky frames: \d+ \(([\d.]+)%\)/),
    p50Ms: number(/50th percentile: (\d+)ms/),
    p90Ms: number(/90th percentile: (\d+)ms/),
    p95Ms: number(/95th percentile: (\d+)ms/),
    p99Ms: number(/99th percentile: (\d+)ms/),
    slowUiThread: number(/Number Slow UI thread: (\d+)/),
    missedDeadline: number(/Number Frame deadline missed: (\d+)/),
  };
}

/** Runs a flow between a reset and a read of the frame counter. */
export async function measureFrames(flow: string, run: () => Promise<void>): Promise<FrameStats> {
  resetFrames();
  await run();
  return readFrames(flow);
}
