'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Inbox, RETENTION_MS, MAX_ITEMS } = require('../src/inbox');

const HOUR = 3600000;
function tmpFile() {
  return path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'inbox-')), 'notifications.json');
}

test('new alerts are unread and listed newest first', () => {
  let t = 1_000_000;
  const box = new Inbox(null, () => t);
  box.add({ profileName: 'Main', kind: 'death', title: 'Main died' });
  t += 1000;
  box.add({ profileName: 'Alt', kind: 'ended', title: 'Alt is idle' });
  const s = box.snapshot();
  assert.deepStrictEqual(s.unread.map((i) => i.title), ['Alt is idle', 'Main died']);
  assert.strictEqual(s.read.length, 0);
  assert.strictEqual(box.unreadCount(), 2);
});

test('marking read moves an alert to the read list', () => {
  const box = new Inbox(null);
  const a = box.add({ title: 'a' });
  box.add({ title: 'b' });
  assert.strictEqual(box.markRead(a.id), true);
  assert.strictEqual(box.markRead(a.id), false);
  const s = box.snapshot();
  assert.deepStrictEqual(s.unread.map((i) => i.title), ['b']);
  assert.deepStrictEqual(s.read.map((i) => i.title), ['a']);
  box.markAllRead();
  assert.strictEqual(box.unreadCount(), 0);
  box.clearRead();
  assert.strictEqual(box.snapshot().read.length, 0);
});

test('alerts older than 72 hours are dropped', () => {
  let t = 10 * RETENTION_MS;
  const box = new Inbox(null, () => t);
  const old = box.add({ title: 'old' });
  box.markRead(old.id);
  t += 50 * HOUR;
  box.add({ title: 'new' });
  t += 23 * HOUR; // "old" is now 73 hours old
  const s = box.snapshot();
  assert.deepStrictEqual([...s.unread, ...s.read].map((i) => i.title), ['new']);
});

test('history is saved to disk and reloaded', () => {
  const file = tmpFile();
  const box = new Inbox(file);
  const a = box.add({ profileId: 'p1', profileName: 'Main', kind: 'death', title: 'Main died', body: 'Rotworms' });
  box.markRead(a.id);
  box.add({ kind: 'bogus', title: 'x' });
  const again = new Inbox(file);
  const s = again.snapshot();
  assert.strictEqual(s.read[0].title, 'Main died');
  assert.strictEqual(s.read[0].profileId, 'p1');
  assert.strictEqual(s.unread[0].kind, 'activity');
});

test('a corrupt file starts an empty history', () => {
  const file = tmpFile();
  fs.writeFileSync(file, '{not json');
  assert.strictEqual(new Inbox(file).snapshot().unread.length, 0);
});

test('history is capped', () => {
  const box = new Inbox(null);
  for (let i = 0; i < MAX_ITEMS + 20; i++) box.add({ title: String(i) });
  assert.strictEqual(box.unreadCount(), MAX_ITEMS);
  assert.strictEqual(box.snapshot().unread[0].title, String(MAX_ITEMS + 19));
});
