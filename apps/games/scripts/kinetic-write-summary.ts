type Group = { failed: number; times: number[] };
const group = (): Group => ({ failed: 0, times: [] });

function statistics({ failed, times }: Group) {
  const sorted = times.toSorted((a, b) => a - b);
  const n = sorted.length;
  const middle = Math.floor(n / 2);
  const median = n % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  return {
    successful: n,
    failed,
    medianMs: n ? median : null,
    p95Ms: n ? sorted[Math.ceil(0.95 * n) - 1] : null,
  };
}

export class WriteSummary {
  private readonly groups = { checkpoint: group(), control: group(), room: group() };
  private dropped = 0;
  private invalid = 0;

  private readonly version: string;

  constructor(version: string) {
    this.version = version;
  }

  add(value: unknown) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      this.invalid++;
      return;
    }
    const row = value as Record<string, unknown>;
    if (row.tag !== 'KINETIC_EVENT' || row.event !== 'room_write' || row.version !== this.version) return;
    if (row.schemaVersion !== 1) {
      this.invalid++;
      return;
    }
    const { dropped, source, ok, writeMs } = row;
    if (dropped !== undefined) {
      if (typeof dropped === 'number' && Number.isSafeInteger(dropped) && dropped >= 0) this.dropped += dropped;
      else this.invalid++;
    }
    if (row.participants !== 12 || row.anonymous !== 0 || row.checkpoint !== true) return;
    if (
      (source !== 'checkpoint' && source !== 'control' && source !== 'room') ||
      typeof ok !== 'boolean' ||
      typeof writeMs !== 'number' ||
      !Number.isFinite(writeMs) ||
      writeMs < 0
    ) {
      this.invalid++;
      return;
    }
    if (ok) this.groups[source].times.push(writeMs);
    else this.groups[source].failed++;
  }

  report() {
    const { checkpoint, control, room } = this.groups;
    return {
      version: this.version,
      participants: 12,
      reportedDropsAcrossRooms: this.dropped,
      invalid: this.invalid,
      checkpoint: statistics(checkpoint),
      control: statistics(control),
      room: statistics(room),
    };
  }
}
