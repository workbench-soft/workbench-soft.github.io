import { RoomQueue } from './machine-room-queue.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { COMMUNITY_INDEX, decodeCommunityIndex, type CommunityRecord } from './machine-community-record.ts';

// Serialize every catalog transition; index and new immutable snapshot share one write.
export class CommunityStorage {
  private readonly queue = new RoomQueue();
  constructor(private readonly storage: RoomStorage) {}

  run<T>(operation: (records: CommunityRecord[]) => Promise<T>): Promise<T> {
    return this.queue.run(async () => {
      const records = decodeCommunityIndex((await this.storage.get([COMMUNITY_INDEX])).get(COMMUNITY_INDEX));
      return operation(records);
    });
  }

  save(records: CommunityRecord[], extra: Record<string, unknown> = {}) {
    return this.storage.put({ ...extra, [COMMUNITY_INDEX]: decodeCommunityIndex(records) });
  }

  async snapshot(key: string) {
    return (await this.storage.get([key])).get(key);
  }
}
