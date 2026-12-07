import type { RunSpeed } from '../src/shared/machine-run-control-command.ts';
import { migrateRoomRecord, type RoomRecord } from '../src/shared/machine-room-record.ts';
import { blueprintHash } from '../src/shared/machine-checkpoint.ts';
import {
  decodeRunControls,
  RUN_CONTROLS_KEY,
  RUN_RECEIPT_LIMIT,
  type RunControlRecord,
  type RunReceipt,
} from './machine-run-control-record.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export class RoomRunControls {
  available = true;
  private value: RunControlRecord = {
    schemaVersion: 1,
    designRev: 0,
    blueprintHash: '',
    controlRev: 0,
    speed: 1,
    receipts: [],
  };
  get revision() {
    return this.value.controlRev;
  }
  get speed() {
    return this.value.speed;
  }
  match(actor: string, id: string) {
    return this.value.receipts.find((r) => r.actorId === actor && r.commandId === id);
  }

  async load(storage: RoomStorage, record: RoomRecord) {
    const entries = await storage.get([RUN_CONTROLS_KEY, CHECKPOINT_KEY]);
    const raw = entries.get(RUN_CONTROLS_KEY);
    const saved = decodeRunControls(raw);
    const checkpoint = entries.get(CHECKPOINT_KEY) as { schemaVersion?: number } | undefined;
    const hash = await blueprintHash(record);
    if (saved && saved.designRev === record.rev && saved.blueprintHash === hash) {
      this.value = saved;
      this.available = checkpoint?.schemaVersion !== 1 || saved.controlRev === 0;
      return;
    }
    // Earlier fork creation kept the constructor's unused default controls.
    // Repair only that precise pristine case, never a saved or disputed run.
    if (
      saved &&
      record.rev === 0 &&
      !record.won &&
      saved.designRev === 0 &&
      saved.controlRev === 0 &&
      saved.speed === 1 &&
      !saved.receipts.length &&
      checkpoint == null &&
      saved.blueprintHash === (await blueprintHash(migrateRoomRecord(new Map())))
    ) {
      const repaired = { ...saved, blueprintHash: hash };
      await storage.put({ [RUN_CONTROLS_KEY]: repaired });
      this.committed(repaired);
      return;
    }
    if (raw !== undefined || checkpoint?.schemaVersion === 2) {
      this.available = false;
      this.value = { ...this.value, designRev: record.rev, controlRev: saved?.controlRev ?? 0 };
      return;
    }
    this.value = { ...this.value, designRev: record.rev, blueprintHash: hash };
    await storage.put({ [RUN_CONTROLS_KEY]: this.value });
  }
  next(record: RoomRecord, speed: RunSpeed, receipt?: RunReceipt, hash = this.value.blueprintHash): RunControlRecord {
    if (this.revision >= Number.MAX_SAFE_INTEGER - 1) throw Error('Run control revision exhausted');
    return {
      schemaVersion: 1,
      designRev: record.rev,
      blueprintHash: hash,
      controlRev: this.revision + 1,
      speed,
      receipts: receipt ? [...this.value.receipts, receipt].slice(-RUN_RECEIPT_LIMIT) : this.value.receipts,
    };
  }
  committed(value: RunControlRecord) {
    this.value = value;
    this.available = true;
  }
}
