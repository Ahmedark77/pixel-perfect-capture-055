export type StateRow = { key: string; value: unknown; deleted: boolean; revision: number };
export type PendingEdit = { value: unknown; deleted: boolean; revision: number };
export type SyncStatus = "loading" | "synced" | "syncing" | "offline" | "conflict";
export interface SyncAdapter {
  list(): Promise<StateRow[]>;
  save(key: string, edit: PendingEdit): Promise<StateRow | null>;
}
export const APP_PREFIXES = ["muslim:", "nutrition:", "nut:", "gym:", "study:", "habits:", "prio:", "todo:", "journal:", "skills:", "systems:", "books:", "roadmap:", "quotes:", "fin:", "projects:", "schedule:", "programs:", "hard75:", "sleep:"];
export function isAppKey(key: string) {
  return APP_PREFIXES.some((prefix) => key.startsWith(prefix));
}

/** Framework-independent cloud queue, reusable by web and a future mobile client. */
export class SyncEngine {
  rows = new Map<string, StateRow>();
  pending = new Map<string, PendingEdit>();
  conflicts = new Map<string, StateRow>();
  status: SyncStatus = "loading";
  private stopped = false;
  private running: Promise<void> | null = null;
  constructor(
    private adapter: SyncAdapter,
    private apply: (key: string, value: unknown, deleted: boolean) => void,
    private notify: () => void,
    private persist: (rows: StateRow[], pending: [string, PendingEdit][]) => void,
  ) {}

  restore(rows: StateRow[], pending: [string, PendingEdit][]) {
    for (const row of rows) {
      if (!isAppKey(row.key)) continue;
      this.rows.set(row.key, row);
      this.apply(row.key, row.value, row.deleted);
    }
    for (const [key, edit] of pending) {
      if (!isAppKey(key)) continue;
      this.pending.set(key, edit);
      this.apply(key, edit.value, edit.deleted);
    }
  }
  private changed() {
    if (this.stopped) return;
    this.persist([...this.rows.values()], [...this.pending.entries()]);
    this.notify();
  }
  private accept(row: StateRow) {
    if (!isAppKey(row.key)) return;
    const old = this.rows.get(row.key);
    if (old && old.revision > row.revision) return;
    this.rows.set(row.key, row);
    const edit = this.pending.get(row.key);
    if (!edit) this.apply(row.key, row.value, row.deleted);
    else if (edit.revision !== row.revision) {
      if (edit.deleted === row.deleted && JSON.stringify(edit.value) === JSON.stringify(row.value)) {
        this.pending.delete(row.key);
        this.conflicts.delete(row.key);
        this.apply(row.key, row.value, row.deleted);
      } else this.conflicts.set(row.key, row);
    }
  }
  async refresh() {
    if (this.stopped) return;
    try {
      const rows = await this.adapter.list();
      if (this.stopped) return;
      rows.forEach((row) => this.accept(row));
      this.status = this.conflicts.size ? "conflict" : this.pending.size ? "syncing" : "synced";
      this.changed();
      await this.flush();
    } catch {
      if (!this.stopped) { this.status = "offline"; this.changed(); }
    }
  }
  edit(key: string, value: unknown, deleted = false) {
    if (this.stopped || !isAppKey(key)) return;
    const previous = this.pending.get(key);
    this.pending.set(key, { value: deleted ? null : value, deleted, revision: previous?.revision ?? this.rows.get(key)?.revision ?? 0 });
    this.status = this.conflicts.size ? "conflict" : "syncing";
    this.changed();
    void this.flush();
  }
  flush(): Promise<void> {
    if (this.running) return this.running;
    this.running = this.drain().finally(() => { this.running = null; });
    return this.running;
  }
  private async drain() {
    while (!this.stopped) {
      const entry = [...this.pending].find(([key]) => !this.conflicts.has(key));
      if (!entry) break;
      const [key, edit] = entry;
      try {
        const row = await this.adapter.save(key, edit);
        if (this.stopped) return;
        if (!row) {
          const rows = await this.adapter.list();
          if (this.stopped) return;
          rows.forEach((item) => this.accept(item));
          // A failed compare-and-swap must never be retried against a newer version silently.
          if (!this.conflicts.has(key) && this.pending.has(key)) {
            const remote = this.rows.get(key);
            if (remote) this.conflicts.set(key, remote);
            else throw new Error("Saved record unavailable");
          }
        } else {
          this.rows.set(key, row);
          const latest = this.pending.get(key);
          if (latest === edit) {
            this.pending.delete(key);
            this.conflicts.delete(key);
            this.apply(key, row.value, row.deleted);
          } else if (latest) {
            this.pending.set(key, { ...latest, revision: row.revision });
          }
        }
        this.changed();
      } catch {
        this.status = "offline";
        this.changed();
        return;
      }
    }
    if (!this.stopped) {
      this.status = this.conflicts.size ? "conflict" : this.pending.size ? "syncing" : "synced";
      this.changed();
    }
  }
  resolve(key: string, choice: "local" | "cloud") {
    const row = this.conflicts.get(key);
    const edit = this.pending.get(key);
    if (!row || !edit) return;
    this.conflicts.delete(key);
    if (choice === "cloud") {
      this.pending.delete(key);
      this.apply(key, row.value, row.deleted);
    } else this.pending.set(key, { ...edit, revision: row.revision });
    this.changed();
    void this.flush();
  }
  stop() { this.stopped = true; }
}