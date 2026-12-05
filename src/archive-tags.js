const TAG_NAME = /^[\p{L}_][\p{L}\p{N}_.:-]{0,63}$/u;
const PROTOCOL_TAG = /^(?:(?:wjwk|mmlc|taishi)-(?:settle|status|state)|mmlc-archive)$/i;

export function normalizeArchiveTags(mode, input) {
  if (mode == null || mode === 'all') return undefined;
  if (!['skip', 'only'].includes(mode)) throw new Error('请选择有效的标签读取方式');
  const names = Array.isArray(input) ? input : String(input ?? '').split(/[\s,，、]+/u);
  const tags = [...new Set(names.filter(Boolean).map(name => String(name).replace(/^<\/?([^<>]+)>$/, '$1').toLowerCase()))].sort();
  if (!tags.length || tags.length > 30 || tags.some(name => !TAG_NAME.test(name) || PROTOCOL_TAG.test(name))) {
    throw new Error('请填写 1–30 个普通标签名，例如 summary、ooc。武库的状态和结算标签会自动保留。');
  }
  return {mode, tags};
}

function mergeRanges(ranges) {
  const merged = [];
  for (const [start, end] of ranges.sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

export function filterArchiveTags(body, filter) {
  if (!filter) return body;
  const selected = new Set(filter.tags);
  const pending = new Map(), selectedRanges = [], protocolRanges = [];
  const tokens = /<!--[\s\S]*?-->|(`+)[\s\S]*?\1|<(\/?)([\p{L}_][\p{L}\p{N}_.:-]*)(?=[\s/>])(?:[^<>"']|"[^"]*"|'[^']*')*>/gu;

  for (const match of body.matchAll(tokens)) {
    if (!match[3]) continue;
    const tag = match[3].toLowerCase(), protocol = PROTOCOL_TAG.test(tag);
    if (!protocol && !selected.has(tag)) continue;
    const end = match.index + match[0].length;
    const openings = pending.get(tag) || [];
    pending.set(tag, openings);
    const ranges = protocol ? protocolRanges : selectedRanges;
    if (match[2]) {
      const start = openings.pop();
      if (start) ranges.push(protocol || filter.mode === 'skip' ? [start[0], end] : [start[1], match.index]);
    } else if (match[0].endsWith('/>')) {
      if (filter.mode === 'skip') ranges.push([match.index, end]);
    } else {
      openings.push([match.index, end]);
    }
  }

  if (filter.mode === 'only') {
    return mergeRanges([...selectedRanges, ...protocolRanges]).map(([start, end]) => body.slice(start, end)).filter(part => part.trim()).join('\n\n').trim();
  }

  const retained = [...protocolRanges];
  let cursor = 0;
  for (const [start, end] of mergeRanges(selectedRanges)) {
    retained.push([cursor, start]);
    cursor = end;
  }
  retained.push([cursor, body.length]);
  return mergeRanges(retained).map(([start, end]) => body.slice(start, end)).join('').trim();
}

export function validArchiveReadFilter(filter) {
  return Boolean(filter && ['skip', 'only'].includes(filter.mode) &&
    Array.isArray(filter.tags) && filter.tags.length > 0 && filter.tags.length <= 30 &&
    filter.tags.every(tag => typeof tag === 'string' && TAG_NAME.test(tag) && !PROTOCOL_TAG.test(tag)));
}

// Persist the reading settings with the source so changing the filter keeps old evidence usable.
export function archiveReadAnchor({index, swipeId, length, textHash, format, readFilter}) {
  return {index, swipeId, length, textHash, ...(format ? {format} : {}), ...(readFilter ? {readFilter} : {})};
}

