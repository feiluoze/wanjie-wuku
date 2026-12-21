import { MODULE_ID, validateState } from './core.js';

const prefix = MODULE_ID + ':chat:';
const table = 'chats';
const accountOf = key => key.slice(0, key.indexOf('|') + 1);

function openDatabase(factory) {
  return new Promise((resolve, reject) => {
    const request = factory.open(MODULE_ID + '-backups', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(table);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('本机备份库被其他页面占用'));
    request.onsuccess = () => resolve(request.result);
  });
}

// Resolve only after commit. A successful put alone cannot retire an old copy.
async function transaction(factory, mode, run) {
  const db = await openDatabase(factory);
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(table, mode);
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error || new Error('本机备份写入中断'));
      run(tx.objectStore(table), value => { result = value; });
    });
  } finally { db.close(); }
}

export class ChatBackups {
  constructor(factory) { this.factory = factory; }
  read(key) {
    return transaction(this.factory, 'readonly', (store, done) => {
      store.get(key).onsuccess = e => done(e.target.result);
    });
  }
  put(key, state, migrating = false) {
    const row = { state, verified:false, bytes:new Blob([JSON.stringify(state)]).size };
    return transaction(this.factory, 'readwrite', (store, done) => {
      store.get(key).onsuccess = e => {
        const prior = e.target.result?.state;
        if (prior && prior.writeVersion >= state.writeVersion) {
          if (prior.writeVersion === state.writeVersion && JSON.stringify(prior) === JSON.stringify(state)) return done(true);
          return done(false);
        }
        if (migrating && prior && prior.id !== state.id) return done(false);
        store.put(row,key);
        done(true);
      };
    });
  }
  confirm(key, state) {
    return transaction(this.factory, 'readwrite', store => {
      store.get(key).onsuccess = e => {
        const row = e.target.result;
        if (row && !row.verified && row.state.id === state.id && row.state.writeVersion === state.writeVersion) {
          row.verified = true;
          store.put(row,key);
        }
      };
    });
  }
  async migrate(storage, key) {
    if (!storage) return;
    const start = prefix + accountOf(key);
    const keys = Array.from({length:storage.length}, (_,i)=>storage.key(i)).filter(k=>k?.startsWith(start));
    for (const name of keys) {
      const raw = storage.getItem(name);
      let item;
      try {
        item = JSON.parse(raw);
        if (!item || prefix + item.chatKey !== name) continue;
        validateState(item.state);
      } catch { continue; }
      if (await this.put(item.chatKey,item.state,true) && storage.getItem(name) === raw) storage.removeItem(name);
    }
  }
  usage(key, clean = false, protectedKeys = new Set()) {
    const account = accountOf(key);
    const summary = { count:0, bytes:0, eligible:0, removed:0 };
    return transaction(this.factory, clean ? 'readwrite' : 'readonly', (store, done) => {
      store.openCursor().onsuccess = e => {
        const cursor = e.target.result;
        if (!cursor) return done(summary);
        if (cursor.key.startsWith(account)) {
          const row = cursor.value;
          const eligible = row.verified && cursor.key !== key && !protectedKeys.has(cursor.key);
          if (clean && eligible) { cursor.delete(); summary.removed++; }
          else {
            summary.count++;
            summary.bytes += row.bytes;
            if (eligible) summary.eligible++;
          }
        }
        cursor.continue();
      };
    });
  }
}
