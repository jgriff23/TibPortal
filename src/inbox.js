'use strict';

// Notification history behind the 🔔 button.
//
// Every alert TibPortal shows (a death, a character going idle, or other
// activity in a tab) is also saved here. New ones are unread until you
// open them or mark them read. Everything older than 72 hours is dropped.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RETENTION_MS = 72 * 60 * 60 * 1000;
const MAX_ITEMS = 500;
const KINDS = new Set(['death', 'ended', 'activity']);

function clean(item) {
  if (!item || typeof item !== 'object') return null;
  const ts = Number(item.ts);
  if (!Number.isFinite(ts) || typeof item.id !== 'string') return null;
  return {
    id: item.id,
    ts,
    profileId: typeof item.profileId === 'string' ? item.profileId : null,
    profileName: String(item.profileName || '').slice(0, 64),
    kind: KINDS.has(item.kind) ? item.kind : 'activity',
    title: String(item.title || '').slice(0, 160),
    body: String(item.body || '').slice(0, 300),
    read: !!item.read,
  };
}

class Inbox {
  constructor(filePath, now = () => Date.now()) {
    this.filePath = filePath;
    this.now = now;
    this.items = [];
    if (filePath) {
      try {
        const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        this.items = (Array.isArray(raw.items) ? raw.items : []).map(clean).filter(Boolean);
      } catch {
        // Missing or unreadable file: start empty.
      }
    }
    this.prune();
  }

  save() {
    if (!this.filePath) return;
    try {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
      const tmp = `${this.filePath}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify({ items: this.items }));
      fs.renameSync(tmp, this.filePath);
    } catch (err) {
      console.warn('Could not save notifications:', err);
    }
  }

  // Drop anything older than 72 hours. Returns true if something was removed.
  prune() {
    const cutoff = this.now() - RETENTION_MS;
    const before = this.items.length;
    this.items = this.items.filter((i) => i.ts >= cutoff).slice(-MAX_ITEMS);
    return this.items.length !== before;
  }

  add({ profileId, profileName, kind, title, body }) {
    this.prune();
    const item = clean({
      id: crypto.randomUUID(), ts: this.now(), profileId, profileName, kind, title, body, read: false,
    });
    this.items.push(item);
    this.items = this.items.slice(-MAX_ITEMS);
    this.save();
    return item;
  }

  get(id) {
    return this.items.find((i) => i.id === id) || null;
  }

  markRead(id) {
    const item = this.get(id);
    if (!item || item.read) return false;
    item.read = true;
    this.save();
    return true;
  }

  markAllRead() {
    let changed = false;
    for (const i of this.items) if (!i.read) { i.read = true; changed = true; }
    if (changed) this.save();
    return changed;
  }

  clearRead() {
    const before = this.items.length;
    this.items = this.items.filter((i) => !i.read);
    if (this.items.length !== before) this.save();
  }

  // A deleted profile's alerts stay in the history under its old name.
  unreadCount() {
    this.prune();
    return this.items.filter((i) => !i.read).length;
  }

  // Newest first.
  snapshot() {
    if (this.prune()) this.save();
    const newest = [...this.items].reverse();
    return {
      unread: newest.filter((i) => !i.read),
      read: newest.filter((i) => i.read),
      retentionHours: RETENTION_MS / 3600000,
    };
  }
}

module.exports = { Inbox, RETENTION_MS, MAX_ITEMS };
