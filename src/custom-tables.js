import {assert, text} from './primitives.js';

export const CUSTOM_TABLE_ADAPTER = 'wuku.custom_tables';
export const CUSTOM_TABLE_LIMIT = 12;
export const CUSTOM_COLUMN_LIMIT = 12;

export function customTable(power, id) {
  return power?.customTables?.find(table => table.id === id);
}

export function manualTableRow(power, row) {
  return row?.specific?.adapterId === CUSTOM_TABLE_ADAPTER &&
    customTable(power, row.specific.recordId)?.mode !== 'ai';
}

export function validateCustomTables(tables) {
  if (tables === undefined) return;
  assert(Array.isArray(tables) && tables.length <= CUSTOM_TABLE_LIMIT, '自定义表数量超出上限');
  const ids = new Set(), names = new Set();
  for (const table of tables) {
    assert(table && /^custom_[a-z0-9_-]{1,55}$/.test(table.id) && !ids.has(table.id), '自定义表标识无效');
    const label = text(table.label, 60).trim();
    assert(label && !names.has(label) && ['ai','manual'].includes(table.mode), '表名不可为空或重复，请选择填写方式');
    text(table.description, 800);
    ids.add(table.id);
    names.add(label);
    assert(Array.isArray(table.fields) && table.fields.length > 0 && table.fields.length <= CUSTOM_COLUMN_LIMIT, '每张表须有 1–12 个自定义列');
    const fieldIds = new Set(), labels = new Set();
    for (const field of table.fields) {
      const label = text(field?.label, 60).trim();
      assert(field && /^field_[a-z0-9_-]{1,56}$/.test(field.id) && label && !fieldIds.has(field.id) && !labels.has(label), '列名须填写且不可重复');
      text(field.description, 300);
      fieldIds.add(field.id);
      labels.add(label);
    }
  }
}

export function saveCustomTable(power, id, values, uid) {
  const tables = power.customTables || [], previous = customTable(power,id);
  assert(!id || previous, '表格已变化，请重新打开');
  const fields = (previous?.fields || []).map(field => ({
    id:field.id,
    label:text(values['label:'+field.id],60).trim(),
    description:text(values['help:'+field.id] || '',300).trim(),
  }));
  for (const line of text(values.newColumns || '', 4500).split(/\r?\n/)) {
    if (!line.trim()) continue;
    const separator = line.indexOf('|');
    const label = (separator < 0 ? line : line.slice(0,separator)).trim();
    const description = separator < 0 ? '' : line.slice(separator+1).trim();
    fields.push({id:uid('field'),label,description});
  }
  const table = {id:previous?.id || uid('custom'),label:text(values.label,60).trim(),
    description:text(values.description || '',800).trim(),mode:values.mode,fields};
  const next = previous ? tables.map(item => item.id===id ? table : item) : [...tables,table];
  validateCustomTables(next);
  power.customTables = next;
  // Labels are display metadata. Stable column IDs retain current values and history.
  for (const row of Object.values(power.archives || {})) {
    if (row.specific?.adapterId !== CUSTOM_TABLE_ADAPTER || row.specific.recordId !== table.id) continue;
    row.specific.label = table.label;
    for (const field of fields) row.specific.labels[field.id] = field.label;
  }
  return table;
}

export function customTableSchema(table) {
  return {id:table.id,label:table.label,description:table.description,fields:table.fields.map(field=>({...field,type:'text'}))};
}

