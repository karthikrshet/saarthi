import fs from 'node:fs';
import path from 'node:path';
import {
  sha256,
  exists,
  readText,
  readJSON,
  writeFile,
  writeJSON,
  upsertBlock,
  removeBlock,
  STATE_DIR,
  MANIFEST_FILE,
  PKG,
} from './util.js';

export function manifestPath(base) {
  return path.join(base, STATE_DIR, MANIFEST_FILE);
}

export function loadManifest(base) {
  return readJSON(manifestPath(base), null);
}

export function saveManifest(base, manifest) {
  writeJSON(manifestPath(base), manifest);
}

function getAt(obj, pointer, create) {
  let cur = obj;
  for (const k of pointer) {
    if (cur[k] === undefined) {
      if (!create) return undefined;
      cur[k] = {};
    }
    cur = cur[k];
  }
  return cur;
}

const OWN = 'saarthi';
const owned = (item) => JSON.stringify(item).includes(`${STATE_DIR}/hooks`) || JSON.stringify(item).includes(OWN);

/**
 * Apply operations to disk. Returns manifest entries.
 * opts: { base, dryRun, force, previous } — previous manifest lets us detect user-modified files.
 */
export function applyOps(ops, { base, dryRun = false, force = false, previous = null }) {
  const entries = [];
  const report = { written: 0, unchanged: 0, skipped: [], conflicts: [] };
  const prevByPath = new Map((previous?.files || []).filter((f) => f.type === 'file').map((f) => [f.path, f]));

  // json-array ops for the same file+pointer must be merged before writing so we only clear our items once.
  const jsonCache = new Map();
  const loadJ = (p) => {
    if (!jsonCache.has(p)) jsonCache.set(p, readJSON(path.join(base, p), {}) || {});
    return jsonCache.get(p);
  };
  const clearedArrays = new Set();

  for (const op of ops) {
    const abs = path.join(base, op.path);
    if (op.type === 'file') {
      const buf = Buffer.isBuffer(op.content) ? op.content : Buffer.from(op.content);
      const hash = sha256(buf);
      if (exists(abs)) {
        const cur = sha256(fs.readFileSync(abs));
        const prev = prevByPath.get(op.path);
        if (cur === hash) {
          report.unchanged++;
          entries.push({ type: 'file', path: op.path, sha256: hash });
          continue;
        }
        const userOwned = !prev; // existed before Saarthi ever touched it
        const userModified = prev && prev.sha256 !== cur;
        if ((userOwned || userModified) && !force) {
          report.conflicts.push(op.path);
          if (prev) entries.push(prev);
          continue;
        }
      }
      if (!dryRun) writeFile(abs, buf, op.mode);
      report.written++;
      entries.push({ type: 'file', path: op.path, sha256: hash });
    } else if (op.type === 'block') {
      const cur = readText(abs, '');
      const next = upsertBlock(cur, op.id, op.content, op.comment);
      if (next !== cur) {
        if (!dryRun) writeFile(abs, next);
        report.written++;
      } else report.unchanged++;
      entries.push({ type: 'block', path: op.path, id: op.id, comment: op.comment });
    } else if (op.type === 'json') {
      const j = loadJ(op.path);
      getAt(j, op.pointer, true)[op.key] = op.value;
      entries.push({ type: 'json', path: op.path, pointer: op.pointer, key: op.key });
    } else if (op.type === 'json-array') {
      const j = loadJ(op.path);
      const parent = getAt(j, op.pointer.slice(0, -1), true);
      const k = op.pointer[op.pointer.length - 1];
      const marker = `${op.path}#${op.pointer.join('/')}`;
      if (!Array.isArray(parent[k])) parent[k] = [];
      if (!clearedArrays.has(marker)) {
        parent[k] = parent[k].filter((it) => !owned(it));
        clearedArrays.add(marker);
      }
      parent[k].push(...op.items);
      entries.push({ type: 'json-array', path: op.path, pointer: op.pointer });
    }
  }
  for (const [p, j] of jsonCache) {
    const abs = path.join(base, p);
    const next = JSON.stringify(j, null, 2) + '\n';
    if (readText(abs) !== next) {
      if (!dryRun) writeFile(abs, next);
      report.written++;
    }
  }
  return { entries: dedupe(entries), report };
}

function dedupe(entries) {
  const seen = new Set();
  return entries.filter((e) => {
    const k = JSON.stringify([e.type, e.path, e.id, e.pointer, e.key]);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Remove everything listed in a manifest. User-modified files are kept unless force. */
export function removeEntries(entries, { base, force = false, dryRun = false }) {
  const report = { removed: 0, kept: [] };
  const jsonCache = new Map();
  const loadJ = (p) => {
    if (!jsonCache.has(p)) jsonCache.set(p, readJSON(path.join(base, p), null));
    return jsonCache.get(p);
  };
  for (const e of entries) {
    const abs = path.join(base, e.path);
    if (e.type === 'file') {
      if (!exists(abs)) continue;
      const cur = sha256(fs.readFileSync(abs));
      if (cur !== e.sha256 && !force) {
        report.kept.push(e.path);
        continue;
      }
      if (!dryRun) {
        fs.rmSync(abs);
        pruneEmptyDirs(path.dirname(abs), base);
      }
      report.removed++;
    } else if (e.type === 'block') {
      const cur = readText(abs);
      if (cur == null) continue;
      const next = removeBlock(cur, e.id, e.comment);
      if (!dryRun) {
        if (next.trim() === '' || next.trim() === '#') {
          fs.rmSync(abs);
          pruneEmptyDirs(path.dirname(abs), base);
        } else writeFile(abs, next);
      }
      report.removed++;
    } else if (e.type === 'json') {
      const j = loadJ(e.path);
      if (!j) continue;
      const parent = getAt(j, e.pointer, false);
      if (parent && e.key in parent) {
        delete parent[e.key];
        report.removed++;
      }
    } else if (e.type === 'json-array') {
      const j = loadJ(e.path);
      if (!j) continue;
      const parent = getAt(j, e.pointer.slice(0, -1), false);
      const k = e.pointer[e.pointer.length - 1];
      if (parent && Array.isArray(parent[k])) {
        parent[k] = parent[k].filter((it) => !owned(it));
        if (!parent[k].length) delete parent[k];
        report.removed++;
      }
    }
  }
  for (const [p, j] of jsonCache) {
    if (!j || dryRun) continue;
    cleanEmpty(j);
    const abs = path.join(base, p);
    if (Object.keys(j).length === 0 || (Object.keys(j).length === 1 && j.version !== undefined && p.endsWith('hooks.json'))) {
      fs.rmSync(abs, { force: true });
      pruneEmptyDirs(path.dirname(abs), base);
    } else writeJSON(abs, j);
  }
  return report;
}

function cleanEmpty(obj) {
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      cleanEmpty(v);
      if (!Object.keys(v).length) delete obj[k];
    }
  }
}

function pruneEmptyDirs(dir, stop) {
  while (dir.startsWith(stop) && dir !== stop) {
    try {
      if (fs.readdirSync(dir).length) return;
      fs.rmdirSync(dir);
    } catch {
      return;
    }
    dir = path.dirname(dir);
  }
}

export function newManifest({ profile, packs, targets, scope, entries, only }) {
  return {
    tool: 'saarthi',
    version: PKG.version,
    installedAt: new Date().toISOString(),
    profile,
    packs,
    targets,
    scope,
    only: only || null,
    files: entries,
  };
}
