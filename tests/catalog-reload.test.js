import test from 'node:test';
import assert from 'node:assert/strict';
import {WukuApp} from '../index.js';
import {builtinEntries} from '../src/builtin-worldbook.js';
import {catalogGroups} from '../src/catalog-groups.js';
import {MODULE_ID,createPower,injectionRules} from '../src/core.js';
import {WorkbenchUI} from '../src/ui.js';

test('connection reload restores recent entries and leaves injection text intact',()=>{
  const entries=builtinEntries(), catalog=entries.slice(0,-9);
  globalThis.SillyTavern={getContext:()=>({userHandle:'test',extensionSettings:{[MODULE_ID]:{catalog}}})};
  const app=Object.create(WukuApp.prototype);
  app.reloadSettings();
  const groups=catalogGroups(app.settings.catalog);
  for(const entry of entries.slice(-9)){
    const list=entry.auxiliary?groups.supplements:groups.main.flatMap(root=>root.groups);
    const found=list.flatMap(g=>g.entries).find(e=>e.name===entry.name);
    assert.equal(found.content,entry.content);
    assert.equal(WorkbenchUI.prototype.entryOption(found),'<option value="'+found.id+'">'+entry.name+'</option>');
    if(!entry.auxiliary)assert.equal(injectionRules(createPower(found)),entry.content);
  }
});
