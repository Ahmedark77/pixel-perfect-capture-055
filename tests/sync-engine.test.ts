import { test, expect } from 'bun:test';
import { SyncEngine, isAppKey, type StateRow, type SyncAdapter } from '../src/lib/sync-engine';

function pair() {
 const cloud = new Map<string, StateRow>();
 const adapter: SyncAdapter = {
  async list() { return structuredClone([...cloud.values()]); },
  async save(key, edit) {
   const current = cloud.get(key);
   if ((current?.revision ?? 0) !== edit.revision) return null;
   const row = { key, value: edit.value, deleted: edit.deleted, revision: edit.revision + 1 };
   cloud.set(key, structuredClone(row)); return structuredClone(row);
  },
 };
 const localA = new Map(), localB = new Map();
 const make = (local: Map<string, unknown>) => new SyncEngine(adapter, (key, value, deleted) => deleted ? local.delete(key) : local.set(key, value), () => {}, () => {});
 return { a: make(localA), b: make(localB), localA, localB, cloud, adapter };
}
test('tasks added on one device read back on the other without a page reload', async () => {
 const { a, b, localB } = pair(); await Promise.all([a.refresh(), b.refresh()]);
 a.edit('todo:2026-12-05', [{ id: 'one', text: 'Prepare tomorrow', done: false }]); await a.flush(); await b.refresh();
 expect(localB.get('todo:2026-12-05')).toEqual([{ id: 'one', text: 'Prepare tomorrow', done: false }]);
});
test('edits from the second device propagate back to the first', async () => {
 const { a, b, localA } = pair(); a.edit('journal:list', [{ text: 'First note' }]); await a.flush(); await b.refresh();
 b.edit('journal:list', [{ text: 'Updated note' }]); await b.flush(); await a.refresh();
 expect(localA.get('journal:list')).toEqual([{ text: 'Updated note' }]);
});
test('deleted data stays deleted on a reconnecting device', async () => {
 const { a, b, localB, cloud } = pair(); a.edit('projects:list', [{ id: 'project' }]); await a.flush(); await b.refresh();
 a.edit('projects:list', null, true); await a.flush(); await b.refresh();
 expect(localB.has('projects:list')).toBe(false); expect(cloud.get('projects:list')?.deleted).toBe(true);
});
test('simultaneous edits cannot silently overwrite another device', async () => {
 const { a, b, cloud } = pair(); a.edit('journal:list', ['original']); await a.flush(); await b.refresh();
 a.edit('journal:list', ['device A']); await a.flush(); b.edit('journal:list', ['device B']); await b.flush();
 expect(b.status).toBe('conflict'); expect(cloud.get('journal:list')?.value).toEqual(['device A']);
 b.resolve('journal:list', 'local'); await b.flush(); expect(cloud.get('journal:list')?.value).toEqual(['device B']);
});
test('offline changes survive queue restore and upload after reconnection', async () => {
 const { a, adapter, cloud } = pair(); const original = adapter.save; adapter.save = async () => { throw new Error('offline'); };
 a.edit('skills:list', ['Arabic']); await a.flush(); expect(a.status).toBe('offline');
 const pending = structuredClone([...a.pending.entries()]); a.stop(); adapter.save = original;
 const restored = new SyncEngine(adapter, () => {}, () => {}, () => {}); restored.restore([], pending); await restored.refresh();
 expect(cloud.get('skills:list')?.value).toEqual(['Arabic']); expect(restored.pending.size).toBe(0);
});
test('authentication tokens and theme keys never enter synchronized app data', () => {
 expect(isAppKey('sb-project-auth-token')).toBe(false); expect(isAppKey('theme:dark')).toBe(false);
 expect(isAppKey('architect:sync:another-user')).toBe(false); expect(isAppKey('projects:list')).toBe(true);
});
