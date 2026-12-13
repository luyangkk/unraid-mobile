import type { SystemSnapshot } from "../../lib/api";
import { formatReportedFrequency } from "../../lib/system";

export function CPUDetails({ snapshot, stale }: {
  snapshot: SystemSnapshot;
  stale: boolean;
}) {
  const muted = stale ? "text-stale-text-muted" : "text-text-muted";
  const info = snapshot.cpuInfo;
  const count = info?.logicalCPUCount;
  const processors = [...(snapshot.cpuLogicalProcessors ?? [])].sort((a, b) => a.id - b.id);
  const frequency = formatReportedFrequency(info?.reportedFrequencyHz);
  return (
    <div className="mt-4 min-w-0">
      <p className={`mb-3 text-xs ${muted}`}>Sampled <time className="tabular-nums" dateTime={snapshot.timestamp}>
        {snapshot.timestamp.replace("T", " ").replace(/(?:\.\d+)?Z$/, " UTC")}
      </time></p>
      <dl className="grid min-w-0 grid-cols-2 gap-3 text-sm">
        <div className="col-span-2 min-w-0">
          <dt className="sr-only">Processor</dt>
          <dd className="min-w-0 break-words font-medium">{info?.model ?? "—"}
            {info?.model == null ? <p className={`mt-1 text-xs ${muted}`}>
              {snapshot.diagnostics.cpuModel ?? "Processor information unavailable"}
            </p> : null}
          </dd>
        </div>
        <div>
          <dt className={`text-xs ${muted}`}>Reported frequency</dt>
          <dd className="mt-1 tabular-nums">
            {frequency === "—" ? "—" : <>{frequency.split(" ")[0]} <span className={`text-xs ${muted}`}>{frequency.split(" ")[1]}</span></>}
            {frequency === "—" ? <p className={`mt-1 text-xs ${muted}`}>
              {snapshot.diagnostics.cpuFrequency ?? "Reported frequency unavailable"}
            </p> : null}
          </dd>
        </div>
        <div>
          <dt className={`text-xs ${muted}`}>Logical CPUs</dt>
          <dd className="mt-1 tabular-nums">{count ?? "—"}
            {count == null ? <p className={`mt-1 text-xs ${muted}`}>
              {snapshot.diagnostics.cpuLogicalProcessors ?? "Logical CPU count unavailable"}
            </p> : null}
          </dd>
        </div>
      </dl>
      {processors.length ? (
        <ul aria-label="Logical CPU usage" className="mt-4 grid min-w-0 grid-cols-2 gap-x-5 gap-y-3">
          {processors.map((processor) => (
            <li key={processor.id} className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-1 gap-y-1 text-xs">
                <h4 className={muted}>CPU {processor.id}</h4>
                <span className="font-mono tabular-nums">
                  {processor.usage === null ? "—" : `${processor.usage.toFixed(1)}%`}
                </span>
              </div>
              {processor.usage === null ? (
                <p className={`mt-1 break-words text-xs ${muted}`}>{processor.reason ?? "CPU usage unavailable"}</p>
              ) : (
                <div role="meter" aria-label={`CPU ${processor.id} usage`} aria-valuemin={0} aria-valuemax={100}
                  aria-valuenow={processor.usage} aria-valuetext={`${processor.usage.toFixed(1)}%`}
                  className="mt-1 h-1.5 overflow-hidden rounded-full bg-progress-track">
                  <div className="h-full rounded-full bg-progress-fill" style={{ width: `${processor.usage}%` }} />
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : <p className={`mt-4 break-words text-xs ${muted}`}>
        {snapshot.diagnostics.cpuLogicalProcessors ?? "Logical CPU measurements unavailable"}
      </p>}
    </div>
  );
}
