import {CUSTOM_TABLE_ADAPTER,CUSTOM_TABLE_LIMIT,CUSTOM_COLUMN_LIMIT,customTable} from './custom-tables.js';
import {frameworkChoicesHTML,frameworkLauncherHTML} from './record-framework-ui.js';
import {injectionMetrics,formatCharCount,archiveCandidateEditorHTML,repairIssueFormHTML,uiEnhancementMethods} from './ui-enhancements.js';
import {archiveDisplayFields} from './archives.js';
import {archiveTables,tableForRecord,archiveNeedsDetails} from './archive-tables.js';
import {archiveSyncSummary} from './archive-sync-summary.js';
import {archiveHealth} from './archive-health.js';
import {statusbarResource,archiveResource,resourceDefinition,projectResourceStatus} from './builtin-resources.js';
import {builtinStatusbar,isStatusbarRecord} from './builtin-statusbar.js';
import {mmlcChainHTML,mmlcFocusHTML} from './mmlc-workbench.js';
import {mmlcBriefHTML} from './mmlc-brief.js';
import {mmlcTableHTML,mmlcTableResultsHTML} from './mmlc-table.js';
import {REVIEW_SEGMENT_SIZE} from './archive-result-list.js';
import {receiptStatus} from './receipt-status.js';
import {taishiStructureUI} from './taishi-structure-ui.js';
import {taishiLayoutUIMethods,taishiFieldControl,layoutTitles} from './taishi-layout-ui.js';
import {worldSchedules} from './taishi-schedule.js';
import {designAside,manualAttentionCount} from './workbench-design.js';
import {MMLC_RULEBOOK} from './mmlc-rulebook.js';
import {taishiControlUI} from './taishi-control-ui.js';
import {MODULE_NAMES} from './module-backup.js';
import {creationConfig} from './creation-config.js';
import {worldLinksHTML} from './taishi-world.js';
import {archiveLibraryPage} from './archive-library.js';
import {branchCurrent} from './archive-branch.js';
import {taishiMemorySettings,TAISHI_MEMORY_CHANNELS} from './taishi-memory.js';
import {moduleEnabled} from './space-controller.js';
import {taishiBrief} from './taishi-brief.js';
import {compactHelp} from './compact-help.js';
import {foreignArchiveOwner} from './archive-ownership.js';
import {isBuiltinBook, builtinWorldbookInfo, importedCatalogBooks} from './builtin-worldbook.js';
import { runtimeLogUIMethods } from './runtime-log-ui.js';
import { referenceUIMethods } from './ai-worldbooks-ui.js';
import { mmlcDashboard, mmlcFacts, mmlcLinked, mmlcRelations } from './mmlc-view.js';
import { THEMES, themeId, GENERATION_DEFAULTS, OUTPUT_TOKEN_LIMIT, REQUEST_TIMEOUT_LIMIT } from './preferences.js';
import { matchingAdapters } from './adapter-library.js';
import { specializedGroups, statisticsDashboard, specificRows, specificDiff } from './specialized-records.js';
import { CREATION_PROGRESS, creationProgressCurrent } from './creation-results.js';
import { primaryHash, adapterBindingCurrent, ADAPTER_OPERATIONS } from './adapters.js';
import { currentOverview, overviewHighlights } from './current-overview.js';
import { TERMINAL_PROGRESS, terminalProgressCurrent } from './terminal-results.js';
import { creationCurrent } from './creation.js';
import { outboxSummary } from './outbox.js';
import { TERMINAL_KINDS, terminalSubjects, terminalOrderCurrent } from './terminal.js';
import { archiveRangeLabel, normalizeArchiveAuto } from './archive-scope.js';
import {isTaishi,TAISHI_SECTIONS} from './taishi.js';
import {taishiUIMethods} from './taishi-ui.js';
import {AI_TASKS} from './task-routing.js';
import { isMmlc, MMLC_MODULES, mmlcModule } from './mmlc.js';
import { managementProfile } from './management-profiles.js';
import {catalogGroups} from './catalog-groups.js';
import { profilePanel, coveragePanel, coverageResults } from './profile-view.js';
import { renderWorkflows, workflowForm } from './workflow.js';
import { MANAGEMENT_CATEGORIES } from './management.js';
import { SCENE_KINDS, storyEvidenceCurrent } from './narrative.js';
import { archiveIdentity, terminalMemoryIdentity, terminalMemoryCurrent } from './archive-memory.js';
import { currentPlayerGuide, playerTimeline } from './player-home.js';
import { archiveChangeTarget, canEditArchiveCandidate } from './archive-review.js';
import { ARCHIVE_TYPES, ARCHIVE_STATUS, ARCHIVE_FIELDS, archiveContextCurrent, archiveCurrent, isMotherNest, archivePanel, archiveUpdateSummary, archiveJourney } from './archives.js';
import { amount, canAfford, inferResources, VERSION, workflowText, managementRecordCurrent, primaryInjectionSource } from './core.js';

// Presentation only; never determines archive ownership or gameplay routing.
export const workbenchAppearance = power => isMmlc(power) ? 'journey' : isTaishi(power)?'taishi': /^太始天(?:[（(·].*)?$/.test(String(power?.name || '').trim()) ? 'taishi' : 'arsenal';
const appearanceLabels = { arsenal:'能力藏馆', journey:'修行道场', taishi:'诸界观测台' };
const moduleMarks = {land:'山',sect:'宗',arts:'经',body:'修',items:'器',spirits:'灵',fleet:'舟',projects:'研'};

export const requiresFormValidation = action => ['archive-merge-compare','archive-merge-preview','frameworks-save','custom-table-save','custom-table-template-insert','taishi-structure-save','taishi-civilization-save','taishi-schedule-test','taishi-schedule-save','taishi-relation-save','archive-batch-create', 'taishi-world-action-draft', 'taishi-setting-preview', 'taishi-clock-preview', 'taishi-descent-draft', 'taishi-evolve', 'taishi-draft-submit', 'taishi-people-save', 'archive-correct-draft', 'creation-draft', 'creation-refine', 'terminal-draft', 'terminal-confirm', 'archive-tag-preview', 'save-archive-range', 'register', 'save-injection-rule', 'save-baseline', 'save-balances', 'save-settings', 'save-api-profile', 'role-save', 'save-management', 'save-workflow', 'save-archive', 'save-manual-story', 'save-memory', 'preview-memory'].includes(action);

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const archiveStatus = r => r.status === 'active' ? ({ member: '在册', skill: '已掌握', bond: '有效' })[r.type] || ARCHIVE_STATUS.active : ARCHIVE_STATUS[r.status];
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${({ arsenal: 'M12 3 4 7v10l8 4 8-4V7ZM4 7l8 4 8-4M12 11v10', close: 'm6 6 12 12M6 18 18 6', settings: 'M4 7h16M4 17h16M8 4v6M16 14v6', arrow: 'M4 12h16m-6-6 6 6-6 6', plus: 'M12 5v14M5 12h14', theme:'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 0-4h-1a2 2 0 0 1 0-4h4a5 5 0 0 0 0-10ZM7 9h.01M12 7h.01M17 9h.01', modules:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', chevron:'m6 9 6 6 6-6', search:'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm10 2-4.35-4.35', check:'m5 12 5 5L20 7', alert:'M12 8v5m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z' })[name] || 'M5 12h14'}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const btn = (action, label, cls = '', disabled = false, attributes = '') => `<button type="button" class="${cls}" data-action="${action}"${attributes?' '+attributes:''} ${disabled ? 'disabled' : ''}>${label}</button>`;
const empty = message => `<div class="wjwk-empty">${esc(message)}</div>`;
const resText = (power, cost) => `${(cost.kind === 'resource' ? power.resources : power.assets)[cost.id]?.name || cost.id} × ${cost.amount}`;
const effectText = e => e.type === 'asset_grant' ? `${e.name} × ${e.quantity}｜${e.description}` : e.type === 'resource_credit' ? `资源收入 +${e.amount}` : e.type === 'field_set' ? `${e.label}：${e.value}` : e.description;

export class WorkbenchUI {
  constructor({ action, settings }) {
    this.action = action; this.settings = settings; this.goal = ''; this.storyNote = ''; this.tab = 'management'; this.open = false;
    this.root = document.createElement('div'); this.root.className = 'wjwk'; this.root.id = 'wjwk-root';
    this.root.innerHTML = `<button type="button" class="wjwk-fab" data-action="toggle" title="万界武库（可拖动）" aria-label="打开万界武库">${icon('arsenal')}<span>武库</span></button><button type="button" data-action="minimize-fab" class="wjwk-fab-fold" aria-label="将悬浮按钮收起到边缘">收起</button><button type="button" data-action="restore-fab" class="wjwk-edge-tab" hidden aria-label="恢复万界武库">武库 ‹</button><section class="wjwk-window" hidden aria-label="万界武库操作台"></section><div class="wjwk-modal" hidden></div><aside class="wjwk-ai-activity" hidden aria-label="武库任务状态"><div class="wjwk-ai-heading"><strong data-ai-title></strong><span data-ai-time aria-hidden="true"></span><button type="button" data-action="minimize-fab" aria-label="将任务与面板收起到边缘">‹</button><button type="button" data-action="ai-status-close" aria-label="收起提示，任务继续">×</button></div><div data-ai-connections hidden></div><div data-ai-budget class="wjwk-ai-budget" hidden></div><div data-ai-message role="status" aria-live="polite"></div><button type="button" data-action="ai-task-cancel" hidden class="wjwk-secondary" aria-label="取消当前插件任务">取消当前任务</button></aside><div class="wjwk-toast" role="alert" aria-live="assertive" hidden><span data-toast-text></span><button type="button" data-action="notice-dismiss" class="wjwk-toast-close" aria-label="关闭错误提示">×</button></div>`;
    document.body.append(this.root); this.panel = this.root.querySelector('.wjwk-window'); this.modal = this.root.querySelector('.wjwk-modal');
    for(const button of this.root.querySelectorAll('.wjwk-fab,.wjwk-edge-tab'))button.insertAdjacentHTML('beforeend','<span class="wjwk-attention-badge" hidden aria-hidden="true"></span>');
    this.eventController = new AbortController();
    const listen = (name, handler, capture = false) => this.root.addEventListener(name, handler, { capture, signal: this.eventController.signal });
    listen('click', event => {
      // Isolate native form clicks from the host's document-level handlers.
      // Do not cancel defaults: labels, checkbox clicks and Space stay native.
      event.stopPropagation();
      const button = event.target.closest('[data-action]'); if (!button || button.disabled) return;
      const name = button.dataset.action;
      if (name === 'notice-dismiss') { this.hideToast(); return; }
      if (name === 'manage-tab') { this.setManageTab(button.dataset.tab); return; }
      if (name === 'settings-tab') { this.setSettingsTab(button.dataset.tab); return; }
      if (name === 'overview-all') { this.overviewAll = true; this.tab = 'management'; this.render(this.view); return; }
      if (name === 'select-power') { this.overviewAll = false; }
      if (name === 'settings-proxy') { const target = this.modal.querySelector(`[data-action="${button.dataset.proxy}"]`); if (target && !target.disabled) target.click(); return; }
      if (name === 'goal-example') { const field = this.panel.querySelector('[data-goal]'); if (field) { field.value = button.dataset.text || ''; this.goal = field.value; field.focus(); field.dispatchEvent(new Event('input', { bubbles: true })); } return; }
      if(name==='taishi-record-view'){this.taishiRecordView=button.dataset.view==='cards'?'cards':'table';this.render(this.view);return;}
      if(name==='taishi-layout-mode'){this.setTaishiLayout({mode:button.dataset.mode});return;}
      if(name==='taishi-enter-world'){this.setTaishiLayout({mode:'single',worldId:button.dataset.id});return;}
      if(name==='taishi-enter-civilization'){this.taishiSection='civilizations';this.setTaishiLayout({civilizationId:button.dataset.id});return;}
      if(name==='taishi-layout-search'){this.taishiQuery=this.panel.querySelector('[data-taishi-query]')?.value||'';this.render(this.view);return;}
      if(name==='ai-ref-all'||name==='ai-ref-none'){this.selectReferenceRows(name==='ai-ref-all');return;}
      if (name === 'minimize-fab') { this.minimizeFloating(); return; }
      if (name === 'restore-fab') { this.restoreFloating(); return; }
      if (name === 'taishi-world-report') { this.showTaishiWorldReport(button.dataset.id); return; }
      if (name === 'archive-library') { this.showArchiveLibrary({type:button.dataset.type||'',category:button.dataset.category||'',pending:button.dataset.pending==='1'}); return; }
      if (name === 'archive-library-reset') { this.showArchiveLibrary(); return; }
      if (name === 'archive-library-back') { const back=this.libraryReturn;if(back?.powerId===this.view.power?.id&&back.chatKey===this.view.chatKey)this.showArchiveLibrary(back.filter);return; }
      if (name === 'open-archive') this.libraryReturn=button.closest('[data-library-results]')?{powerId:this.view.power.id,chatKey:this.view.chatKey,filter:{...this.libraryFilter}}:null;
      if (name === 'archive-library-page') { this.libraryFilter.page += Number(button.dataset.direction); this.updateArchiveLibrary(); return; }
      if (name === 'archive-history-more') { this.renderArchiveJourney(this.journeyLimit + 20); return; }
      if (name === 'ai-status-close') { this.hideAIActivity(); return; }
      if (name === 'toggle') { if (this.dragged) { this.dragged = false; return; } this.setOpen(!this.open); return; }
      if (name === 'new-api-profile') { this.newConnectionProfile(); return; }
      if (name === 'close') { this.setOpen(false); return; }
      if (name === 'simple-mode') { this.simpleMode = !this.simpleMode; try { localStorage.setItem('wanjie-wuku:simple', this.simpleMode ? '1' : '0'); } catch {} this.render(this.view); return; }
      if (name === 'dialog-close' && this.modal.querySelector('[data-taishi-draft],[data-taishi-build],[data-taishi-development],[data-taishi-workflow-review]') && (this.view?.querying || this.aiState?.status==='running' || this.modal.querySelector('[data-taishi-loading="true"],[data-taishi-workflow-review]'))) {
        this.suspendTaishiDialogs(this.modal.querySelector('[data-taishi-workflow-review]')?this.archiveReviewView?.pending?.powerId:this.view?.power?.id);
        const readingOnly=this.modal.querySelector('[data-taishi-build]')&&!this.view?.querying&&this.aiState?.status!=='running';
        this.closeDialog();this.setNotice(readingOnly?'窗口已收起，世界书读取会继续；可重新打开初始化入口查看。':'窗口已收起，任务会继续；完成后可从待处理提示查看结果。');return;
      }
      if (name === 'dialog-close') { if(this.modal.querySelector('[data-taishi-structure]'))this.action('taishi-structure-dismiss',{}); if(this.modal.querySelector('[data-taishi-civilization-draft]'))this.action('taishi-civilization-dismiss',{}); if(this.modal.querySelector('[data-taishi-descent],[data-taishi-clock],[data-taishi-clock-preview]'))this.action('taishi-control-dismiss',{}); if(this.modal.querySelector('[data-outbox-dialog]')) this.action('outbox-dismiss',{}); if(this.modal.querySelector('[data-ai-reference-dialog]')) this.action('ai-ref-dismiss',{}); if(this.modal.querySelector('[data-archive-tool-dialog]')) this.action('archive-tool-dismiss',{}); if(this.modal.querySelector('[data-taishi-workflow-review]')) this.action('taishi-workflow-cancel',{}); if(this.modal.querySelector('[data-taishi-build]')) this.action('taishi-build-dismiss',{}); if(this.modal.querySelector('[data-taishi-development]')) this.action('taishi-development-dismiss',{}); if(this.modal.querySelector('[data-taishi-relation]')) this.action('taishi-relation-dismiss',{}); if(this.modal.querySelector('[data-taishi-people]')) this.action('taishi-people-dismiss',{}); if(this.modal.querySelector('[data-taishi-draft]')) this.action('taishi-draft-dismiss',{}); if(this.modal.querySelector('[data-creation-dialog]')) this.action('creation-dismiss',{}); if(this.modal.querySelector('[data-terminal-dialog]')) this.action('terminal-dismiss',{}); if (this.modal.querySelector('[data-scene-dialog]')) this.action('cancel-scene', {}); this.action('cancel-model-list', {}); this.closeDialog(); return; }
      if(name==='mmlc-view'){this.mmlcView=button.dataset.mode==='brief'?'brief':'table';this.render(this.view);this.panel.querySelector(`[data-action="mmlc-view"][data-mode="${this.mmlcView}"]`)?.focus();return;}
      if(name==='mmlc-table-page'){this.mmlcTableFilter={...this.mmlcTableFilter,page:(this.mmlcTableFilter?.page||0)+Number(button.dataset.direction)};this.updateMmlcTable();return;}
      if(name==='mmlc-table-reset'){this.mmlcTableFilter={query:'',status:'',page:0};this.render(this.view);this.panel.querySelector('[data-mmlc-table-query]')?.focus();return;}
      if (name === 'mmlc-section') { this.mmlcSection = button.dataset.section || null; this.mmlcTableFilter={query:'',status:'',page:0};this.tab = 'management'; this.render(this.view); this.panel.querySelector('.wjwk-main')?.scrollTo(0, 0); return; }
      if (name === 'tab' || name === 'open-tab') { this.tab = name === 'tab' ? button.dataset.tab : button.dataset.target; this.render(this.view); this.panel.querySelector('.wjwk-main')?.scrollTo(0, 0); this.panel.querySelector(`.wjwk-tabs [data-tab="${this.tab}"]`)?.focus(); return; }
      if (name === 'choose-archive-target') {
        const index = Number(button.dataset.index), select = this.modal.querySelector(`[data-ambiguous-target="${index}"]`), archiveId = select?.value;
        const issue = this.archiveReviewView?.pending?.issues?.[index];
        if (!archiveId) { this.setNotice('请先选择要更新的原档案。', true); select?.focus(); return; }
        if (!issue?.candidate) { this.setNotice('这条候选已失效，请重新整理。', true); return; }
        Promise.resolve(this.action('repair-archive-candidate', { index, targetArchiveId:archiveId })).catch(error => this.setNotice(error.message, true));
        return;
      }
      if(name==='power-management'){this.showPowerManagement();return;}
      if(name==='attention-open'){this.showAttention();return;}
      if(name==='dismiss-save-notice'){
        (this.dismissedSaveNotices ??= new Set()).add(this.view.chatKey);
        button.closest('.wjwk-save-note').remove();
        return;
      }
      if(name==='attention-main'){this.closeDialog();this.tab='management';this.render(this.view);this.panel.querySelector('.wjwk-main')?.scrollTo(0,0);return;}
      const powerMenu = button.closest('.wjwk-power-menu,[data-power-management]');
      if (powerMenu) {
        if (powerMenu.dataset.powerId !== this.view?.power?.id) { powerMenu.open = false; this.setNotice('词条已切换，请从当前词条的“⋯”菜单重试', true); return; }
        const trigger = powerMenu.querySelector(':scope > summary');
        powerMenu.open = false;
        if(powerMenu.matches('[data-power-management]')&&name==='toggle-power')this.closeDialog();
        trigger?.focus({ preventScroll: true });
      }
      let data = { ...button.dataset };
      if(name==='prompt-preset-up'||name==='prompt-preset-down')data.blockId=button.closest('[data-preset-block]')?.dataset.presetBlock;
      const actionForm=button.form||button.closest('form');
      if (actionForm) { const form = actionForm; if (requiresFormValidation(name)) {const invalid=form.querySelector(':invalid');if(invalid)for(let p=invalid.parentElement;p&&p!==form;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;if(!form.reportValidity())return;} data.form = form; data.values = Object.fromEntries(new FormData(form)); }
      Promise.resolve(this.action(name, data)).catch(error => this.setNotice(error.message, true));
    });
    listen('submit', event => event.preventDefault());
    listen('keydown', event => { if (event.target.matches('input,select,textarea')) event.stopPropagation(); });
    this.root.addEventListener('keydown', event => this.handleKeydown(event), { capture: true, signal: this.eventController.signal });
    this.modal.addEventListener('click', event => { if (event.target === this.modal) this.requestDialogClose(); }, { signal: this.eventController.signal });
    document.addEventListener('pointerdown', event => {
      if (event.target instanceof Element && event.target.closest('.wjwk-action-menu,.wjwk-power-menu')) return;
      for (const node of this.root.querySelectorAll('.wjwk-action-menu[open],.wjwk-power-menu[open]')) node.open = false;
    }, { capture: true, signal: this.eventController.signal });
    this.root.addEventListener('toggle', event => {
      const node = event.target;
      if (!node.matches?.('.wjwk-action-menu,.wjwk-power-menu') || !node.open) return;
      for (const other of this.root.querySelectorAll('.wjwk-action-menu[open],.wjwk-power-menu[open]')) if (other !== node) other.open = false;
      if (node.matches('.wjwk-power-menu')) this.positionPowerMenu(node);
    }, { capture: true, signal: this.eventController.signal });
    const closePowerMenus = event => {
      if (event?.target instanceof Element && event.target.closest('.wjwk-power-menu-list')) return;
      for (const node of this.root.querySelectorAll('.wjwk-power-menu[open]')) node.open = false;
    };
    this.root.addEventListener('scroll', closePowerMenus, { capture: true, signal: this.eventController.signal });
    addEventListener('resize', closePowerMenus, { signal: this.eventController.signal });
    listen('input', event => {
      if(event.target.matches('[name=tagMode],[name=tagNames],[data-archive-range-mode],[data-archive-range-fields] input')){
        event.target.form?.querySelector('[data-archive-tag-preview]')?.replaceChildren();
      }
      if(event.target.matches('[data-mmlc-table-query]')){this.mmlcTableFilter={...this.mmlcTableFilter,query:event.target.value,page:0};this.updateMmlcTable();return;}
      if(event.target.matches('[data-taishi-query]')){this.taishiQuery=event.target.value;clearTimeout(this.taishiSearchTimer);this.taishiSearchTimer=setTimeout(()=>{if(!this.destroyed)this.render(this.view);},180);}
      if(event.target.matches('[data-library-query]')) { this.libraryFilter.query=event.target.value;this.libraryFilter.page=0;this.updateArchiveLibrary(); }
      if(event.target.matches('[data-ai-ref-search]')) this.filterReferenceRows(event.target.value,event.target.dataset.aiRefSearch);
      if (event.target.matches('[data-coverage-search]')) { this.coverageQuery = event.target.value; this.updateCoverage(); }
      if (event.target.matches('[data-scene-focus]')) this.sceneFocus = event.target.value;
      if (event.target.matches('[data-goal]')) { this.goal = event.target.value; const count = this.panel.querySelector('[data-goal-count]'); if (count) count.textContent = String(event.target.value.length); }
      if (event.target.matches('[data-story-note]')) this.storyNote = event.target.value;
      if (event.target.matches('[data-model-search]')) this.filterModels(event.target.value);
      if (event.target.matches('[data-entry-search]')) this.filterEntries(event.target.value);
      if (event.target.matches('[data-entry-injection]')&&this.previewEntryId)this.injectionDrafts.set(this.previewEntryId,event.target.value);
    });
    listen('change', event => {
      if(event.target.matches('[data-prompt-preset-file]')&&event.target.files?.[0])Promise.resolve(this.action('prompt-preset-import',{file:event.target.files[0]})).catch(error=>this.setNotice(error.message,true));
      if(event.target.matches('[data-register-frameworks] [name="record-framework"]')){this.frameworkDrafts?.set(this.frameworkDraftEntry,[...event.target.closest('form').querySelectorAll('[name="record-framework"]:checked')].map(e=>e.value));}
      if(event.target.matches('[data-mmlc-table-module]')){this.mmlcSection=event.target.value||null;this.mmlcTableFilter={query:'',status:'',page:0};this.render(this.view);this.panel.querySelector('[data-mmlc-table-module]')?.focus();return;}
      if(event.target.matches('[data-mmlc-table-status]')){this.mmlcTableFilter={...this.mmlcTableFilter,status:event.target.value,page:0};this.updateMmlcTable();return;}
      if(event.target.matches('[data-taishi-structure] [name="mode"]')){const f=event.target.closest('form'),single=event.target.value==='single';f.querySelector('[data-structure-world]').hidden=!single;f.elements.worldName.disabled=!single;f.elements.worldName.required=single;}
      if(event.target.matches('[data-taishi-main-world]')){this.setTaishiLayout({worldId:event.target.value});return;}
      if(event.target.matches('[data-taishi-civilization]')){this.setTaishiLayout({civilizationId:event.target.value});return;}
      if(event.target.matches('[data-schedule-world]')&&event.target.value)Promise.resolve(this.action('taishi-schedule-world',{id:event.target.value})).catch(e=>this.setNotice(e.message,true));
      if(event.target.matches('[name="schedule:source"],[name="schedule:timeKind"]')) {
        const form=event.target.closest('form');
        for(const section of form.querySelectorAll('[data-schedule-source]'))section.hidden=section.dataset.scheduleSource!==form.elements['schedule:source'].value;
        form.querySelector('[data-schedule-external]').hidden=form.elements['schedule:timeKind'].value!=='external';
        form.querySelector('[data-schedule-preview]').textContent='设置已修改，请重新读取时间测试并保存。';
      }
      if(event.target.matches('[data-library-category],[data-library-status],[data-library-type]')) { this.libraryFilter[event.target.matches('[data-library-category]')?'category':event.target.matches('[data-library-type]')?'type':'status']=event.target.value;this.libraryFilter.page=0;this.updateArchiveLibrary(); }
      if(event.target.matches('[data-library-pending]')) { this.libraryFilter.pending=event.target.checked;this.libraryFilter.page=0;this.updateArchiveLibrary(); }
      if(event.target.matches('[data-runtime-detail]'))this.action('runtime-log-detail',{enabled:event.target.checked});
      if(event.target.matches('[data-ai-ref-entry]')) this.updateReferenceCounts();
      if(event.target.matches('[data-api-profile]') && event.target.value) Promise.resolve(this.action('apply-api-profile',{id:event.target.value})).catch(e=>this.setNotice(e.message,true));
      if (event.target.matches('[data-power-picker]')) { Promise.resolve(this.action('select-power', { id: event.target.value })).catch(error => this.setNotice(error.message, true)); }
      if (event.target.matches('[data-terminal-kind]')) this.terminalSubjectVisibility(event.target.value);
      if (event.target.matches('[data-archive-target]')) this.updateArchiveDiff(Number(event.target.dataset.archiveTarget), event.target.value);
      if (event.target.matches('[data-archive-type]')) this.archiveFields(event.target.value);
      if (event.target.matches('[data-manual-story-source]')) this.manualStoryExcerpt(event.target.value);
      if (event.target.matches('[data-coverage-filter]')) { this.coverageFilter = event.target.value; this.updateCoverage(); }
      if (event.target.matches('[data-workflow-source]')) { const m = this.view.managementChat?.[Number(event.target.value)], body = workflowText(m?.mes ?? m?.content ?? ''); event.target.closest('form').elements.quote.value = body.length <= 4000 ? body : ''; if (body.length > 4000) this.setNotice('该消息超过4000字，请逐字摘录本次相关证据。'); }
      if (event.target.matches('[name="role-rule"]')) this.updateRoleSelection(event.target.closest('form'));
      if (event.target.matches('[data-primary]')) this.previewRule(event.target.value);
      if (event.target.matches('[data-entry-category]')) this.modal.querySelector('[data-entry-subcategory]').value='';
      if (event.target.matches('[data-entry-category],[data-entry-subcategory]')) this.filterEntries(this.modal.querySelector('[data-entry-search]').value);
      if (event.target.matches('[data-archive-range-mode]')) this.archiveRangeVisibility(event.target.value);
      else if (event.target.matches('[name="mode"]')) this.connectionVisibility(event.target.value);
      if (event.target.matches('[data-model-list]')) { const field = event.target.closest('form').querySelector('[name="model"]'); if (event.target.value) field.value = event.target.value; }
      if (event.target.matches('[data-adapter-file]') && event.target.files?.[0]) Promise.resolve(this.action('adapter-import', { file:event.target.files[0] })).catch(error=>this.setNotice(error.message,true));
      if (event.target.matches('[data-book-file]') && event.target.files?.[0]) Promise.resolve(this.action('import-book', { file: event.target.files[0] })).catch(error => this.setNotice(error.message, true));
      if (event.target.matches('[data-backup-file]') && event.target.files?.[0]) Promise.resolve(this.action('import-backup', { file: event.target.files[0] })).catch(error => this.setNotice(error.message, true));
    });
    listen('toggle', event => {
      const node=event.target;if(!node.matches('[data-legacy-management]') || !node.open)return;
      this.fillLegacy(node);
    },true);
    this.applyTheme();
    this.setupDrag();
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true; this.eventController.abort();
    clearInterval(this.aiTick); clearTimeout(this.aiHide); clearTimeout(this.taishiSearchTimer); cancelAnimationFrame(this.positionFrame);
    this.aiTick = this.aiHide = this.positionFrame = null;
    if (!this.modal.hidden) { this.modal.hidden = true; document.body.style.overflow = this.bodyOverflow || ''; }
    this.action = () => {}; this.view = this.aiState = null; this.root.remove();
  }
  fillLegacy(node) {
    const content = node.querySelector('[data-legacy-content]'), v = this.view;
    if (!content || content.dataset.loaded || !v?.power) return;
    const blocked = v.busy || v.historyMismatch || (v.state.roleWrites || []).some(w => w.status === 'pending');
    content.innerHTML = this.legacyManagement(v.state, v.power, blocked, v.settings.mode, v.roleManagement, v.managementChat);
    content.dataset.loaded = 'true';
  }
  panelIdentity(node) {
    const summaries = [];
    for (let parent = node; parent && parent !== this.panel; parent = parent.parentElement) {
      if (parent.tagName === 'DETAILS') summaries.unshift(parent.querySelector(':scope > summary')?.textContent.trim() || '');
    }
    return JSON.stringify([node.tagName, node.getAttribute('name'), node.getAttribute('type'), Object.entries(node.dataset).filter(([k]) => k !== 'loaded').sort(), summaries]);
  }
  capturePanel() {
    if (!this.panel?.querySelectorAll) return null;
    const active = this.panel.ownerDocument.activeElement;
    let focused = this.panel.contains(active) && active.matches('button,input,textarea,select,summary') ? active : null;
    if (focused && [...this.panel.querySelectorAll('button,input,textarea,select,summary')].filter(n => this.panelIdentity(n) === this.panelIdentity(focused)).length !== 1) focused = null;
    return {
      details: [...this.panel.querySelectorAll('details')].map(n => ({ id: this.panelIdentity(n), open: n.open })).filter((item, _, all) => all.filter(other => other.id === item.id).length === 1),
      scroll: ['.wjwk-layout', '.wjwk-main', '.wjwk-sidebar','.wjwk-mmlc-layout .wjwk-content','.wjwk-mmlc-table-scroll'].map(selector => { const n = this.panel.querySelector(selector); return { selector, top: n?.scrollTop || 0, left: n?.scrollLeft || 0 }; }),
      focus: focused && { id: this.panelIdentity(focused), value: focused.matches('textarea,input:not([type]),input[type="text"],input[type="search"]') ? focused.value : undefined, start: focused.selectionStart, end: focused.selectionEnd, direction: focused.selectionDirection, top: focused.scrollTop },
    };
  }
  restorePanel(saved) {
    if (!saved) return;
    const unique = (selector, id) => { const matches = [...this.panel.querySelectorAll(selector)].filter(n => this.panelIdentity(n) === id); return matches.length === 1 ? matches[0] : null; };
    for (const item of saved.details) {
      const node = unique('details', item.id); if (!node) continue;
      node.open = item.open;
      if (item.open && node.matches('[data-legacy-management]')) this.fillLegacy(node);
    }
    if (saved.focus) {
      const item = saved.focus, node = unique('button,input,textarea,select,summary', item.id);
      if (node && !node.disabled && !node.closest('[hidden]')) {
        if (item.value !== undefined) node.value = item.value;
        node.focus({ preventScroll: true });
        if (typeof item.start === 'number' && node.setSelectionRange) node.setSelectionRange(item.start, item.end, item.direction);
        node.scrollTop = item.top;
      }
    }
    for (const item of saved.scroll) { const node = this.panel.querySelector(item.selector); if (node) { node.scrollTop = item.top; node.scrollLeft = item.left; } }
  }
  updateCoverage() { const node = this.panel.querySelector('[data-coverage-results]'); if (node) node.innerHTML = coverageResults(this.view.settings.catalog || [], this.view.state, this.coverageQuery || '', this.coverageFilter || 'all'); }
  saveRecovery(view) {
    const {save,busy,state,chatKey}=view;
    if(!state||!save||save.chatKey!==chatKey||save.verified||save.saving)return '';
    if(save.conflict)return `<section class="wjwk-save-recovery" role="alert" aria-label="档案保存冲突"><strong>酒馆档案与本次保存冲突</strong><p>后续档案修改已暂停。先导出完整备份，再核对酒馆里的档案。</p><div class="wjwk-save-recovery-actions">${btn('export-all','导出完整备份','wjwk-primary')}${btn('runtime-log-open','查看保存日志','wjwk-link')}</div></section>`;
    if(save.local){
      if(this.dismissedSaveNotices?.has(chatKey))return '';
      return `<div class="wjwk-save-note"><span>已有本机备份，酒馆保存待确认</span>${btn('dismiss-save-notice','收起','wjwk-link')}</div>`;
    }
    return `<section class="wjwk-save-recovery" role="alert" aria-label="档案保存需要处理"><strong>档案尚未安全保存，已暂停后续修改</strong><p>当前数据暂留本页，请先导出完整备份。处理前请保持页面开启。</p>${save.storageError||save.server?`<p class="wjwk-muted">${esc([save.storageError&&'浏览器：'+save.storageError,save.server&&'酒馆：'+save.server].filter(Boolean).join('；'))}</p>`:''}<div class="wjwk-save-recovery-actions">${btn('retry-save','重试保存','wjwk-primary',busy)}${btn('export-all','导出完整备份','wjwk-secondary')}${btn('runtime-log-open','查看保存日志','wjwk-link')}</div></section>`;
  }
  showModules(state) {
    this.dialog('独立模块开关', `<form><p data-wjwk-help>开启当前聊天需要的模块。关闭不会删除已有数据。</p><label class="wjwk-checkbox"><input type="checkbox" name="mmlc" ${moduleEnabled(state,'mmlc')?'checked':''}>漫漫长路</label><label class="wjwk-checkbox"><input type="checkbox" name="taishi" ${moduleEnabled(state,'taishi')?'checked':''}>太始天</label><p class="wjwk-muted">漫漫长路需配合世界书使用；太始天自带完整规则，可按需导入个人世界设定。</p>${btn('modules-save','保存模块开关','wjwk-primary')}</form>`);
  }
  powerMenu(power, blocked, busy) {
    const name = esc(power.name);
    const pendingWrite = (this.view?.state?.roleWrites || []).some(w => w.status === 'pending');
    const toggleDisabled = busy || pendingWrite;
    const toggleTitle = toggleDisabled ? '当前有未完成操作，完成后再切换' : power.active ? '暂停接入当前词条' : '恢复接入当前词条';
    const deleteTitle = blocked ? '当前有未完成操作，完成后再删除' : '删除当前词条（需再次确认）';
    return `<details class="wjwk-power-menu" data-power-id="${esc(power.id)}"><summary class="wjwk-power-menu-trigger" aria-label="管理词条：${name}" title="管理词条：${name}" aria-haspopup="menu">⋯</summary><div class="wjwk-power-menu-list" role="menu" aria-label="词条管理：${name}"><span class="wjwk-power-menu-label" aria-hidden="true">${name}</span><button type="button" role="menuitem" data-action="view-rule">查看规则</button><button type="button" role="menuitem" data-action="toggle-power" ${toggleDisabled ? 'disabled' : ''} title="${toggleTitle}">${power.active ? '暂停接入' : '恢复接入'}</button><div class="wjwk-power-menu-danger"><button type="button" role="menuitem" class="wjwk-warning" data-action="delete-power" ${blocked ? 'disabled' : ''} title="${deleteTitle}">删除当前词条</button><small>删除前需二次确认，可先导出备份。</small></div></div></details>`;
  }
  showPowerManagement(){
    const {power,busy,historyMismatch}=this.view||{};if(!power)return;
    const blocked=busy||historyMismatch||(this.view.state?.roleWrites||[]).some(w=>w.status==='pending');
    const hasResources=Object.keys(power.resources||{}).length>0;
    this.dialog(`${power.name} · 管理词条`,`<div data-power-management data-power-id="${esc(power.id)}"><p>管理当前聊天中的「${esc(power.name)}」。</p><div class="wjwk-toolbar">${btn('view-rule','查看／编辑规则','wjwk-secondary')}${btn('frameworks-open','记录框架','wjwk-secondary',blocked)}${hasResources?btn('baseline','核对余额','wjwk-secondary',blocked):''}${btn('toggle-power',power.active?'暂停接入':'恢复接入','wjwk-secondary',blocked)}</div><p>暂停后保留已有档案与余额。</p><section class="wjwk-management-danger"><h3>删除词条</h3><p>移除此词条在当前聊天的记录，可在确认页先导出备份。</p>${btn('delete-power','删除当前词条…','wjwk-warning',blocked)}</section></div>`);
  }
  showAttention(){
    const view=this.view||{},state=view.state||{},review=view.pendingArchiveReview;
    const current=review&&state.powers?.[review.powerId]?.active&&review.captured?.stateId===state.id&&review.captured?.revision===state.revision;
    const writes=(state.roleWrites||[]).filter(w=>w.status==='pending'),stories=(state.narrativeActions||[]).filter(a=>a.status==='presented'&&state.powers?.[a.powerId]?.active);
    this.dialog('待手动处理',`${current?`<section><h3>${esc(state.powers[review.powerId].name)} · 整理结果</h3><p>${review.changes?.length||0} 项可核对，${review.issues?.length||0} 项待处理。</p>${btn('attention-review','打开这份整理结果','wjwk-primary',Boolean(view.busy),`data-id="${esc(review.powerId)}"`)}</section>`:''}${writes.map(w=>`<section><h3>角色同步待完成</h3><p>${esc(state.powers?.[w.powerId]?.name||'已记账行动')} · 继续同步，不重复扣费。</p>${btn('retry-role-write','继续这笔角色同步','wjwk-secondary',Boolean(view.busy),`data-id="${esc(w.id)}"`)}</section>`).join('')}${stories.length?`<section><h3>${stories.length} 项行动等待正文确认</h3>${btn('attention-main','查看行动与正文核对','wjwk-secondary')}</section>`:''}${!current&&!writes.length&&!stories.length?'<p>当前没有待手动处理的内容。</p>':''}`);
  }
  positionPowerMenu(menu) {
    const list = menu.querySelector('.wjwk-power-menu-list');
    const trigger = menu.querySelector(':scope > summary');
    if (!list || !trigger) return;
    if (innerWidth <= 900) {
      Object.assign(list.style, { position: 'fixed', left: '12px', right: '12px', bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))', top: 'auto', width: 'auto', maxWidth: '420px', margin: '0 auto' });
      return;
    }
    const box = trigger.getBoundingClientRect(), frame = this.panel.getBoundingClientRect();
    const transformed = getComputedStyle(this.panel).transform !== 'none';
    const originX = transformed ? frame.left : 0, originY = transformed ? frame.top : 0;
    const limitX = transformed ? frame.right : innerWidth, limitY = transformed ? frame.bottom : innerHeight;
    const width = 190;
    Object.assign(list.style, { position: 'fixed', right: 'auto', bottom: 'auto', width: `${width}px`, maxWidth: '', margin: '0' });
    const height = list.offsetHeight || 180;
    let left = Math.max(originX + 8, Math.min(box.right - width, limitX - width - 8));
    let top = box.bottom + 6;
    if (top + height > limitY - 8) top = box.top - height - 6;
    top = Math.max(originY + 8, Math.min(top, limitY - height - 8));
    list.style.left = `${left - originX}px`;
    list.style.top = `${top - originY}px`;
  }
  hideToast() { const toast = this.root?.querySelector('.wjwk-toast'); if (toast) toast.hidden = true; }
  requestDialogClose() {
    if (this.modal.hidden) return;
    const close = this.modal.querySelector('[data-action="dialog-close"]');
    if (close) close.click(); else this.closeDialog();
  }
  setManageTab(tab) {
    this.manageTab = tab === 'role' ? 'role' : 'entry';
    this.manageVisibility();
  }
  setSettingsTab(tab) {
    this.settingsTab = ['routing', 'presets'].includes(tab) ? tab : 'basic';
    this.settingsVisibility();
  }
  settingsVisibility() {
    if (!this.modal?.querySelectorAll) return;
    for (const panel of this.modal.querySelectorAll('[data-settings-panel]')) panel.hidden = panel.dataset.settingsPanel !== this.settingsTab;
    for (const tab of this.modal.querySelectorAll('[data-action="settings-tab"]')) {
      const active = tab.dataset.tab === this.settingsTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    const footer = this.modal.querySelector('.wjwk-dialog-footer');
    if (footer && this.modal.querySelector('.wjwk-settings-dialog')) footer.hidden = this.settingsTab !== 'basic';
  }
  manageVisibility() {
    if (!this.modal) return;
    for (const panel of this.modal.querySelectorAll('[data-manage-panel]')) panel.hidden = panel.dataset.managePanel !== this.manageTab;
    for (const tab of this.modal.querySelectorAll('[data-action="manage-tab"]')) {
      const active = tab.dataset.tab === this.manageTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
  }
  handleKeydown(event) {
    if (event.key === 'Escape') {
      if (!this.modal.hidden) { event.preventDefault(); event.stopPropagation(); this.requestDialogClose(); return; }
      const menu = this.root.querySelector('.wjwk-action-menu[open],.wjwk-power-menu[open]');
      if (menu) { const trigger = menu.querySelector(':scope > summary'); menu.open = false; trigger?.focus({ preventScroll: true }); event.preventDefault(); return; }
      if (this.open && !(event.target instanceof HTMLElement && event.target.matches('input,textarea,select'))) {
        event.preventDefault();
        this.setOpen(false);
      }
      return;
    }
    if (event.key === 'Tab' && !this.modal.hidden) {
      const dialog = this.modal.querySelector('.wjwk-dialog');
      if (!dialog) return;
      const focusable = [...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,a[href]')]
        .filter(node => node.offsetParent !== null && !node.closest('[hidden]'));
      if (!focusable.length) return;
      const first = focusable[0], last = focusable.at(-1), active = document.activeElement;
      if (!dialog.contains(active)) { event.preventDefault(); first.focus(); return; }
      if (event.shiftKey && active === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
      return;
    }
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && event.target instanceof HTMLElement && event.target.matches('.wjwk-tabs [role="tab"]')) {
      const tabs = [...this.panel.querySelectorAll('.wjwk-tabs [role="tab"]')];
      const index = tabs.indexOf(event.target); if (index < 0) return;
      event.preventDefault();
      const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      next.focus(); next.click();
    }
  }
  suspendTaishiDialogs(powerId){this.suspendedTaishiDialog={powerId,chatKey:this.view?.chatKey};}
  resumeTaishiDialogs(){this.suspendedTaishiDialog=null;}
  taishiDialogsSuspended(powerId){const s=this.suspendedTaishiDialog;return Boolean(s&&s.powerId===powerId&&s.chatKey===this.view?.chatKey);}
  setOpen(value) { this.open = value; this.panel.hidden = !value; if(value && this.floatingMinimized)this.restoreFloating(false); if (value) this.action('refresh', {}); }
  minimizeFloating() {
    this.restorePanelOpen=this.open || !this.panel.hidden;this.floatingMinimized=true;
    this.panel.hidden=true;this.open=false;this.root.dataset.minimized='true';
    this.root.querySelector('.wjwk-edge-tab').hidden=false;
  }
  restoreFloating(openPanel=true) {
    this.floatingMinimized=false;delete this.root.dataset.minimized;
    this.root.querySelector('.wjwk-edge-tab').hidden=true;
    if(openPanel && this.restorePanelOpen)this.setOpen(true);
  }
  showArchiveLibrary(filter = {}) {
    this.libraryFilter={query:'',category:'',type:'',status:'',pending:false,page:0,...filter};
    const power=this.view.power;if(!power)return;
    const data=archiveLibraryPage(power,this.libraryFilter),f=this.libraryFilter;
    this.dialog(power.name+' · 长期档案库',`<label class="wjwk-search-field">搜索档案<input type="search" data-library-query value="${esc(f.query)}" placeholder="输入名称或内容"></label><div class="wjwk-form-grid"><label>档案类型<select data-library-type><option value="">全部类型</option>${Object.entries(ARCHIVE_TYPES).map(([id,label])=>`<option value="${id}" ${f.type===id?'selected':''}>${esc(label)}</option>`).join('')}</select></label><label>状态<select data-library-status><option value="">全部状态</option>${Object.entries(ARCHIVE_STATUS).map(([id,label])=>`<option value="${id}" ${f.status===id?'selected':''}>${esc(label)}</option>`).join('')}</select></label>${data.categories.some(([id])=>id!=='legacy')?`<label>专用分类<select data-library-category><option value="">全部分类</option>${data.categories.map(([id,label])=>`<option value="${esc(id)}" ${f.category===id?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`:''}<label class="wjwk-checkbox"><input type="checkbox" data-library-pending ${f.pending?'checked':''}>只看待补全</label></div>${btn('archive-library-reset','清除筛选','wjwk-link')}<div data-library-results></div>`, { size: 'wide' });
    this.updateArchiveLibrary();
  }
  updateArchiveLibrary() {
    const node=this.modal.querySelector('[data-library-results]');if(!node||!this.view.power)return;
    const data=archiveLibraryPage(this.view.power,this.libraryFilter);this.libraryFilter.page=data.page;
    const chat=this.view.managementChat||[];
    const category=this.libraryFilter.category, custom=category.startsWith(CUSTOM_TABLE_ADAPTER+'/')?customTable(this.view.power,category.split('/')[1]):null;
    const branches=this.view.power.storyBranches||[];
    const branchHTML=branches.length?`<details class="wjwk-support-panel"><summary>旧分支记录 · ${branches.length} 项</summary><p>切换正文分支后失效的记录会暂存在这里，切回原回复可恢复。</p>${branches.map(row=>{
      const {record}=row,floor=record.source.anchor?.index??record.source.index;
      const fields=row.kind==='archive'?[...Object.values(record.fields),...Object.values(record.specific?.fields||{})]:[record.value];
      return `<details><summary>${esc(record.name||record.label)}${Number.isInteger(floor)?' · 第 '+(floor+1)+' 层':''}</summary>${fields.filter(Boolean).map(value=>`<p>${esc(value)}</p>`).join('')}${branchCurrent(row,chat)?btn('restore-story-branch','恢复此版本','wjwk-secondary',this.view.busy,`data-id="${esc(row.id)}"`):'<small>切回对应回复后可恢复。</small>'}</details>`;
    }).join('')}</details>`:'';
    node.innerHTML=branchHTML+`<div class="wjwk-library-summary" role="status"><span>共 ${data.total} 项</span><span>匹配 ${data.matched} 项</span><span>第 ${data.page+1} / ${data.pages} 页</span></div>${custom?this.customTableGrid(custom,data.rows,this.view.busy):'<div class="wjwk-archive-grid">'+(data.rows.map(r=>this.archiveCard(r,this.view.managementChat||[],this.view.busy,true)).join('')||empty('没有匹配档案。调整关键词或筛选条件即可查看其他内容。'))+'</div>'}<div class="wjwk-library-pages">${btn('archive-library-page','上一页','wjwk-secondary',data.page===0).replace('data-action="archive-library-page"','data-action="archive-library-page" data-direction="-1"')}${btn('archive-library-page','下一页','wjwk-secondary',data.page===data.pages-1).replace('data-action="archive-library-page"','data-action="archive-library-page" data-direction="1"')}</div>`;
  }
  hideAIActivity() {
    clearInterval(this.aiTick); clearTimeout(this.aiHide); clearTimeout(this.taishiSearchTimer);
    this.aiTick = this.aiHide = null;
    this.aiHiddenId = this.aiState?.id;
    this.root.querySelector('.wjwk-ai-activity').hidden = true;
  }
  setAIActivity(state) {
    if (this.destroyed) return;
    this.aiState = state;
    const node = this.root.querySelector('.wjwk-ai-activity');
    clearInterval(this.aiTick); clearTimeout(this.aiHide); clearTimeout(this.taishiSearchTimer); this.aiTick = this.aiHide = null;
    if (this.aiHiddenId === state.id) return;
    node.hidden = false; node.dataset.status = state.status;
    node.querySelector('[data-ai-title]').textContent = state.label;
    const edge=this.root.querySelector('.wjwk-edge-tab');if(edge)edge.title=state.label+' · '+state.phase;
    const cancel=node.querySelector('[data-action="ai-task-cancel"]');cancel.hidden=state.status!=='running';cancel.dataset.taskId=String(state.id);
    const connections=node.querySelector('[data-ai-connections]'),labels=Object.values(state.connections||{});
    connections.hidden=!labels.length;connections.textContent=labels.join('\n');
    const budget=node.querySelector('[data-ai-budget]'),requestChars=Number(state.budget?.total??(Number(state.budget?.system||0)+Number(state.budget?.user||0)));
    if(budget){budget.hidden=!requestChars;if(requestChars)budget.textContent=`本次输入 ${requestChars.toLocaleString('zh-CN')} 字 · 约 ${Math.ceil(requestChars/4).toLocaleString('zh-CN')} tokens`;}
    if(budget&&requestChars&&state.usage)budget.textContent+=` · 已发 ${state.usage.requests} 次，累计 ${state.usage.inputCharacters.toLocaleString('zh-CN')} 字`;
    let scope=node.querySelector('[data-ai-reading]');if(!scope){scope=node.ownerDocument.createElement('div');scope.dataset.aiReading='';node.insertBefore(scope,node.querySelector('[data-ai-message]'));}
    scope.hidden=!state.reading;
    if(state.reading){const r=state.reading,floors=(r.floors||[]).slice(0,8).join('、');scope.textContent=`本次请求正文：${floors?'第 '+floors+((r.floors||[]).length>8?' 等':'')+' 层':'口述或设定资料'}；参考前文 ${r.contextFloors?.length||0} 条${r.excerpted?'（含节选）':''}；档案详情 ${r.detailRecords||0} 份、其余身份目录 ${r.identityRecords||0} 份。`;}

    const prefix = { running: '进行中', success: '成功', partial:'部分完成', error: '未完成', cancelled: '已取消', skipped:'未执行', pending:'待确认', invalidated:'已作废' }[state.status];
    node.querySelector('[data-ai-message]').textContent = `${prefix} · ${state.phase}`;
    if(node.ownerDocument){let recovery=node.querySelector('[data-ai-recovery]');if(!recovery){recovery=node.ownerDocument.createElement('div');recovery.dataset.aiRecovery='';node.append(recovery);}recovery.hidden=!['error','partial'].includes(state.status);const pending=this.view?.pendingArchiveReview,ownPending=pending&&pending.powerId===state.powerId&&this.view?.power?.id===pending.powerId;recovery.innerHTML=(ownPending?btn('player-pending','处理剩余候选','wjwk-primary'):['transport','preflight'].includes(state.requestStage)?btn('settings','检查 模型连接','wjwk-secondary'):state.requestStage==='save'?btn('retry-save','重试保存','wjwk-secondary'):'')+btn('runtime-log-open','查看运行日志','wjwk-link')+btn('runtime-log-export','导出日志','wjwk-link');}
    const tick = () => {
      if (!this.root.isConnected) { clearInterval(this.aiTick); return; }
      const elapsed = state.status === 'running' ? performance.now() - state.startedAt : state.elapsed;
      const seconds = Math.max(0, elapsed / 1000);
      node.querySelector('[data-ai-time]').textContent = seconds < 60 ? `${seconds.toFixed(1)} 秒` : `${Math.floor(seconds / 60)} 分 ${(seconds % 60).toFixed(0)} 秒`;
    };
    tick();
    if (state.status === 'running') this.aiTick = setInterval(tick, 200);
    else if (state.status !== 'error') this.aiHide = setTimeout(() => {
      if (this.aiState?.id === state.id) this.hideAIActivity();
    }, 6000);
  }
  setNotice(message, error = false) {
    if (this.destroyed) return;
    this.notice = { message, error };
    for (const node of this.root.querySelectorAll('.wjwk-notice')) { node.textContent = message; node.classList.toggle('wjwk-error', error); }
    const toast = this.root.querySelector('.wjwk-toast');
    if (!toast) return;
    if (error && message) {
      toast.hidden = false;
      toast.querySelector('[data-toast-text]').textContent = message;
    } else if (!error) this.hideToast();
  }
  render(view) {
    if (this.destroyed) return;
    this.view = view; if (!view) return; this.applyTheme(view.settings);
    if (this.simpleMode === undefined) { try { this.simpleMode = localStorage.getItem('wanjie-wuku:simple') === '1'; } catch { this.simpleMode = false; } }
    this.panel.classList?.toggle('wjwk-simple', Boolean(this.simpleMode));
    const attention=manualAttentionCount(view);
    for(const button of this.root?.querySelectorAll?.('.wjwk-fab,.wjwk-edge-tab')||[]){
      const badge=button.querySelector('.wjwk-attention-badge');badge.hidden=!attention;badge.textContent=attention>99?'99+':String(attention);
      const label=button.classList.contains('wjwk-edge-tab')?'恢复万界武库':'打开万界武库';
      button.setAttribute('aria-label',label+(attention?`，${attention} 项待手动处理`:''));
      button.title=attention?`万界武库：${attention} 项待手动处理（整理候选、行动确认或角色同步）`:'万界武库（可拖动）';
    }
    if (this.root) this.root.dataset.appearance = workbenchAppearance(view.state ? view.power : null);
    const { state, power, operations = [], selected, busy, querying, committing, continuing, settings, save, historyMismatch, bridge, error, roleError } = view;
    if (!state) { this.panelContext = null; this.renderWelcome(view); return; }
    if ((isMmlc(power)||isTaishi(power)) && ['operations', 'assets'].includes(this.tab)) this.tab = 'management';
    const layoutNames=isTaishi(power)?layoutTitles(this.getTaishiLayout(power,view.managementChat||[]).mode):{};
    const context = JSON.stringify([view.chatKey, state.id, power?.id, this.space, this.tab, this.mmlcSection, this.taishiSection]);
    const saved = context === this.panelContext ? this.capturePanel() : null;
    this.panelContext = context;
    const powers = Object.values(state?.powers || {}).filter(p => !isMmlc(p)&&!isTaishi(p)), resources = Object.values(power?.resources || {});
    const roleLinked = Boolean(state?.roleLink), pending = (state?.roleWrites || []).filter(w => w.status === 'pending');
    const connection = { off: '异步关闭', st: '酒馆连接', custom: '独立连接' }[settings.mode];
    const appearance = workbenchAppearance(power);
    const status = error || (historyMismatch ? '剧情历史发生改写。请先处理账本接续，再执行或同步。' : querying ? '正在查询模型…' : committing ? save?.note || '正在提交账目…' : continuing ? '正在承接续写与角色变量…' : busy ? '主叙事正在生成…' : save?.note || '档案随当前聊天保存');
    const inventoryCount = Object.values(power?.assets || {}).filter(a => !a.removed && amount(a.quantity) > 0n).length;
    const receiptCount = (state.transactions || []).filter(t => t.powerId === power?.id).length;
    const narrativeCount = (state.narrativeActions || []).filter(a => ['waiting', 'generating', 'presented'].includes(a.status) || a.status === 'confirmed' && view.managementChat && !storyEvidenceCurrent(a, view.managementChat)).length;
    const tabHints = { management: '状态、待确认与长期档案', operations: '生成行动方案、拟定内容与安排事务', assets: '已经到手的能力、物品与消耗品', receipts: '每次扣付、获得与承接' };
    const tabItems = isMmlc(power) ? [['management', '成果统计', narrativeCount], ['receipts', '记录', receiptCount]] : [['management', '现在', narrativeCount], ['operations', '行动'], ['receipts', '记录', receiptCount]];
    const tabbar = isMmlc(power) || isTaishi(power) ? '' : `<div class="wjwk-tabbar"><nav class="wjwk-tabs" role="tablist" aria-label="武库内容">${tabItems.map(([id, label, count]) => `<button type="button" role="tab" data-action="tab" data-tab="${id}" class="${this.tab === id ? 'is-active' : ''}" aria-selected="${this.tab === id}" tabindex="${this.tab === id ? 0 : -1}" title="${label}：${tabHints[id] || ''}${count ? `（${count} 项）` : ''}" aria-label="${label}：${tabHints[id] || ''}${count ? `，${count} 项` : ''}"><span>${label}</span>${count ? `<span class="wjwk-tab-count">${count > 99 ? '99+' : count}</span>` : ''}</button>`).join('')}</nav><span class="wjwk-tabs-hint">${tabHints[this.tab] || ''}</span></div>`;
    const moduleCount = 1 + (moduleEnabled(state, 'mmlc') ? 1 : 0) + (moduleEnabled(state, 'taishi') ? 1 : 0);
    const moduleNav = moduleCount < 2 ? '' : `<nav class="wjwk-spaces" aria-label="内容空间">${btn('space-wuku', '能力藏馆<span class="wjwk-space-caption">万界武库</span>', isMmlc(power)||isTaishi(power) ? '' : 'is-active', busy)}${moduleEnabled(state,'mmlc')?btn('space-mmlc', '修行道场<span class="wjwk-space-caption">漫漫长路</span>', isMmlc(power) ? 'is-active' : '', busy):''}${moduleEnabled(state,'taishi')?btn('space-taishi','诸界观测台<span class="wjwk-space-caption">太始天</span>',isTaishi(power)?'is-active':'',busy):''}</nav>`;
    this.root.dataset.busy = busy || querying || committing || continuing ? 'true' : 'false';
    const injectInfo = injectionMetrics(state, view.managementChat || []);
    const injectPill = btn('injection-overview', `注入 ${formatCharCount(injectInfo.totalChars)} 字`, 'wjwk-secondary wjwk-inject-pill', false, `title="点击查看当前上下文注入总览（约 ${injectInfo.estTokens} tokens）"`);
    this.panel.innerHTML = `<header class="wjwk-header"><div class="wjwk-brand">${icon('arsenal')}<div><strong>万界武库</strong><small>当前聊天 · v${VERSION}</small></div></div><div class="wjwk-header-actions">${attention?btn("attention-open",`待处理 ${attention}`,"wjwk-secondary wjwk-attention-open"):""}${this.outboxButton(state,busy)}${injectPill}<span class="wjwk-connection ${settings.mode === 'off' ? 'is-off' : ''}" title="当前 模型连接方式"><i></i>${connection}</span>${btn('modules-open', icon('modules'), 'wjwk-icon-button').replace('<button ', '<button title="模块开关" aria-label="模块开关" ')}${btn('theme', icon('theme'), 'wjwk-icon-button').replace('<button ', '<button title="切换界面主题" aria-label="切换界面主题" ')}${btn('settings', icon('settings'), 'wjwk-icon-button').replace('<button ', '<button title="模型连接与方案" aria-label="模型连接与方案" ')}${btn('minimize-fab', icon('chevron'), 'wjwk-icon-button').replace('<button ', '<button title="收起到边缘" aria-label="收起到边缘" ')}${btn('close', icon('close'), 'wjwk-icon-button').replace('<button ', '<button title="关闭万界武库" aria-label="关闭万界武库" ')}</div>${moduleNav}</header>${power?.archiveSummaryRecovery?`<p class="wjwk-muted" role="status">${esc(power.archiveSummaryRecovery)}</p>`:''}
      <div class="wjwk-layout ${isMmlc(power) ? 'wjwk-mmlc-layout' : isTaishi(power)?'wjwk-taishi-layout':''} ${!isMmlc(power)&&!isTaishi(power)?'wjwk-wuku-layout':''} ${this.tab !== 'operations' || !selected ? 'wjwk-management-layout' : ''}"><aside class="wjwk-sidebar"><div class="wjwk-design-side-heading"><span>${appearanceLabels[appearance]}</span><small>当前聊天</small></div>${isTaishi(power)?`<nav class="wjwk-mmlc-nav" aria-label="太始天模块"><button data-action="taishi-section" data-section="" class="${!this.taishiSection?'is-selected':''}">${layoutNames.overview}</button>${TAISHI_SECTIONS.map(s=>`<button data-action="taishi-section" data-section="${s.id}" class="${this.taishiSection===s.id?'is-selected':''}">${layoutNames[s.id]||s.title}</button>`).join('')}</nav>`:isMmlc(power) ? `<nav class="wjwk-mmlc-nav" aria-label="漫漫长路模块"><button data-action="mmlc-section" data-section="" class="${!this.mmlcSection ? 'is-selected' : ''}">道场总览</button>${MMLC_MODULES.map(m => `<button data-action="mmlc-section" data-section="${m.id}" class="${this.mmlcSection === m.id ? 'is-selected' : ''}">${m.title}</button>`).join('')}</nav>` : `<div class="wjwk-section-heading"><span>我的金手指</span>${btn('manage', icon('plus'), 'wjwk-icon-button', busy)}</div>
      <div class="wjwk-mobile-power"><label><span>当前金手指</span><select data-power-picker>${powers.map(p => `<option value="${esc(p.id)}" ${p.id === power?.id ? 'selected' : ''}>${esc(p.name)}${p.active ? '' : '（已暂停）'}</option>`).join('') || '<option>尚未接入</option>'}</select></label>${btn('manage', '＋ 添加金手指', 'wjwk-secondary wjwk-mobile-add', busy)}${powers.length > 1 ? btn('overview-all', '全部总览', 'wjwk-secondary', busy) : ''}${power && !isMmlc(power) && !isTaishi(power) ? this.powerMenu(power, busy || historyMismatch || pending.length > 0, busy) : ''}</div>
      <div class="wjwk-power-list">${powers.length > 1 ? `<button type="button" data-action="overview-all" class="wjwk-power wjwk-power-overview ${this.overviewAll ? 'is-selected' : ''}"><span class="wjwk-orb"></span><span>全部总览<small>${powers.filter(p => p.active).length}/${powers.length} 个已启用</small></span></button>` : ''}${powers.map(p => { const selected = !this.overviewAll && power?.id === p.id; return `<div class="wjwk-power-row ${selected ? 'is-selected' : ''}"><button type="button" data-action="select-power" data-id="${esc(p.id)}" class="wjwk-power ${selected ? 'is-selected' : ''}"><span class="wjwk-orb ${p.active ? '' : 'is-paused'}"></span><span>${esc(p.name)}<small>${p.active ? '已接入' : '已暂停'}${isBuiltinBook(p.source?.book) ? '' : ' · '+esc(p.source?.book || '导入词条')}</small></span></button>${selected ? this.powerMenu(p, busy || historyMismatch || pending.length > 0, busy) : ''}</div>`; }).join('') || empty('先接入一个金手指词条')}</div>`}
      ${resources.length ? `<div class="wjwk-resource-heading">资源</div>${btn('baseline','手动修正余额','wjwk-secondary wjwk-manual-balance',busy)}` : ''}${resources.map(r => {const d=resourceDefinition(power,r);return `<div class="wjwk-resource"><span>${esc(r.name)}${d?`<small> · ${{point:'专属点数',energy:'可用能量',quota:'可用次数'}[d.kind]}</small>`:''}</span><strong>${r.balance === null ? '未确认' : esc(r.balance)}</strong></div>`;}).join('')}
      <details class="wjwk-sidebar-tools"><summary>工具与备份</summary>${btn('manage', roleLinked ? `角色变量（已绑 ${Object.keys(state.roleLink.bindings).length} 项）` : '角色变量接入（可选）', 'wjwk-link', busy)}${roleLinked ? btn('role-refresh', '刷新角色余额', 'wjwk-link', busy || pending.length > 0) : ''}${btn('export', '导出当前模块档案', 'wjwk-link', !state)}${btn('export-all', '完整聊天备份', 'wjwk-link', !state)}${btn('backup-storage','本机备份空间','wjwk-link',!state)}${btn('backup', '恢复档案', 'wjwk-link', busy)}${save && save.chatKey===view.chatKey && !save.verified && !save.conflict ? btn('retry-save', '重试酒馆保存', 'wjwk-link', busy || !state) : ''}${btn('simple-mode',this.simpleMode?'切换完整界面':'切换简洁界面','wjwk-link')}${btn('runtime-log-open','运行日志','wjwk-link')}${btn('ai-ref-open','AI 参考世界书','wjwk-link',busy)}${power ? btn('adapter-open','词条适配配置','wjwk-link',busy) : ''}${power && !isMmlc(power)&&!isTaishi(power)&&resources.length ? btn('balances', '查看全部词条余额', 'wjwk-link', busy) : ''}</details><div class="wjwk-design-seal" aria-hidden="true"><span>◇</span><p>一卷一境<br>万象有迹可循</p></div></aside>
      <main class="wjwk-main ${this.tab === 'management' ? 'wjwk-player-main' : ''}" aria-busy="${busy || querying || committing || continuing ? 'true' : 'false'}">${view.storyWaiting?'<div class="wjwk-toolbar" role="status">等待正文结束 · 正文已停？'+btn('release-story','解除等待','wjwk-secondary')+'</div>':''}${this.saveRecovery(view)}<div class="wjwk-context-line"><span class="wjwk-eyebrow">${esc(power?.name || '等待接入')}</span>${power&&!isMmlc(power)&&!isTaishi(power)?btn("view-rule","查看 / 编辑正文","wjwk-secondary",busy)+btn("power-management","管理词条","wjwk-link",busy):""}<span class="wjwk-muted">${esc(view.managementChat?.some(m => !m.is_user && !m.is_system) ? `当前正文：第${view.managementChat.findLastIndex(m => !m.is_user && !m.is_system) + 1}条` : '暂无正文')}</span></div>
      ${power&&(isMmlc(power)||isTaishi(power))?`<nav class="wjwk-quick-tools" aria-label="当前档案常用操作">${btn('open-archive','手动补录 / 修正','wjwk-secondary',busy||historyMismatch||pending.length>0||!power.active)}${resources.length?btn('baseline','修正余额','wjwk-secondary',busy||historyMismatch||pending.length>0):''}${btn('delete-power',isMmlc(power)?'删除统计档案':isTaishi(power)?'删除太始天档案':'删除当前词条','wjwk-warning',busy||historyMismatch||pending.length>0)}</nav>`:''}

      ${pending.map(w => `<div class="wjwk-setup-banner"><strong>角色写回待完成</strong><p data-wjwk-help>武库已记账，点击重试完成角色同步（不重复扣费）。</p><button type="button" data-action="retry-role-write" data-id="${esc(w.id)}" class="wjwk-primary" ${busy ? 'disabled' : ''}>重试这笔写回</button></div>`).join('')}${roleLinked && roleError ? `<p class="wjwk-error">${esc(roleError)}</p>` : ''}
      ${!power ? `<div class="wjwk-setup-banner"><strong>先选择你正在使用的金手指</strong><p>读取世界书，选择词条，确认余额后就能开始。</p>${btn('manage', '接入金手指', 'wjwk-primary', busy)}</div>` : resources.some(r => r.balance === null) ? `<div class="wjwk-setup-banner"><strong>还差一步：确认${esc(resources.filter(r => r.balance === null).map(r => r.name).join('、'))}余额</strong><p>自动从现有聊天找数值；没找到时，直接填入当前余额。</p>${btn('baseline', '确认余额并开始', 'wjwk-primary', busy)}</div>` : ''}
      ${tabbar}
      ${this.tab === 'management' ? this.narratives(state, busy, settings.mode, view.manualStoryBusy) : ''}
      ${!isMmlc(power)&&!isTaishi(power)&&this.tab === 'operations'&&narrativeCount ? `<div class="wjwk-pending-strip"><span>有 ${narrativeCount} 条已结算行动等待正文核对</span><button type="button" class="wjwk-link" data-action="open-tab" data-target="management">去现在处理 →</button></div>` : ''}
      <section class="wjwk-composer" ${this.tab !== 'operations' ? 'hidden' : ''}>
        <header class="wjwk-composer-head"><span class="wjwk-step-badge">01</span><div><h2>说一件你想做的事</h2><p class="wjwk-muted" data-static-help>根据当前词条、余额和已有成果生成方案。确认投入与所得后执行并扣除资源。</p></div></header>
        <div class="wjwk-flow-steps" aria-label="行动流程"><span class="is-current"><b>1</b>说目标</span><span><b>2</b>核对方案</span><span><b>3</b>执行或交给正文</span></div>
        <label class="wjwk-field wjwk-goal-field"><span class="wjwk-field-label">目标描述</span><textarea data-goal rows="4" maxlength="8000" placeholder="例如：基于已掌握的呼吸法，推演适合当前身体的下一阶段，优先保留恢复能力。" ${busy ? 'disabled' : ''}>${esc(this.goal)}</textarea><span class="wjwk-field-meta"><span data-goal-count>${(this.goal||'').length}</span> / 8000</span></label>
        <div class="wjwk-goal-examples" aria-label="目标示例"><span>没想好？试试</span>${['用现有材料做一件能御寒的护具', '推演当前功法适合身体的下一阶段', '盘点手上资源，给出三个可行方向'].map(text => `<button type="button" class="wjwk-example" data-action="goal-example" data-text="${esc(text)}" ${busy ? 'disabled' : ''}>${esc(text)}</button>`).join('')}</div>
        <div class="wjwk-composer-actions">${btn('generate', `${icon('arrow')}生成行动方案`, 'wjwk-primary', busy || pending.length > 0 || !power?.active || settings.mode === 'off' || historyMismatch)}${querying ? btn('cancel', '取消查询', 'wjwk-secondary') : btn('sync', '同步新增剧情', 'wjwk-secondary', busy || pending.length > 0 || !powers.some(p => p.active) || settings.mode === 'off' || historyMismatch)}${settings.mode === 'off' && power ? btn('settings', '连接模型', 'wjwk-secondary', busy) : ''}</div>
        <p class="wjwk-composer-note">浏览方案不扣资源，确认执行才记账。</p>
        ${this.actionEntrances(state, power, view.sceneCandidates || [], busy || historyMismatch || pending.length > 0, settings.mode)}
      </section>
      <div class="wjwk-content">${this.tab === 'management' ? this.management(state, power, busy || historyMismatch || pending.length > 0, settings.mode, view.roleManagement, view.managementChat) : this.tab === 'operations' ? (operations.map(op => `<button type="button" class="wjwk-operation ${selected?.id === op.id ? 'is-selected' : ''}" data-action="select-operation" data-id="${esc(op.id)}" aria-pressed="${selected?.id === op.id}"><div><strong>${esc(op.label)}</strong><span class="wjwk-chip">${op.reused ? '沿用上次报价' : op.builtIn ? '词条自带方案' : '待确认'}</span></div><p>${esc(op.description)}</p><div class="wjwk-operation-foot"><span class="wjwk-cost">${op.costs.length ? '消耗 · ' + esc(op.costs.map(c => resText(power, c)).join(' + ')) : '无需消耗'}</span><span class="wjwk-operation-cta">看方案 →</span></div></button>`).join('') || empty(settings.mode === 'off' ? '异步模型未启用。固定操作仍可直接使用。' : '填写目标即可生成方案。')) + (power && !isMmlc(power) && !isTaishi(power) ? `<section class="wjwk-operations-extra">${this.creationPanel(power, view.managementChat || [], busy || historyMismatch || pending.length > 0, settings.mode)}${this.terminalPanel(power, view.managementChat || [], busy || historyMismatch || pending.length > 0, settings.mode)}</section>` : '') : this.tab === 'assets' ? this.assets(power, busy || historyMismatch || pending.length > 0) : this.receipts(power ? { ...state, transactions: state.transactions.filter(t => t.powerId === power.id) } : state)}
      </div></main>
      <aside class="wjwk-detail" ${this.tab !== 'operations' || !selected ? 'hidden' : ''}><div class="wjwk-section-heading">方案详情</div>${selected && power ? this.detail(power, selected, busy || historyMismatch || !bridge || pending.length > 0, roleLinked, settings.mode) : empty('选择一个操作，核对投入与所得后执行。')}<div class="wjwk-detail-bottom"><span class="wjwk-dot ${bridge ? '' : 'is-off'}"></span>${bridge ? '已接入主叙事请求' : '主叙事接口不可用，执行已停用'}<p>${roleLinked ? '确认后扣除资源、写回角色变量并展开剧情。' : '确认后记账并展开剧情。'}</p></div></aside></div>
      <footer class="wjwk-footer"><span class="wjwk-notice ${error || historyMismatch ? 'wjwk-error' : ''}" role="status">${esc(this.notice?.message || status)}</span><small>${state ? `${isMmlc(power)||isTaishi(power)?'档案':'账本'}版本 ${state.revision}` : '未打开聊天'}</small></footer>`;
    compactHelp(this.panel);
    this.restorePanel(saved);
  }
  renderWelcome(view) {
    const noChat = view.noChat !== false;
    if (this.root) this.root.dataset.busy = 'false';
    this.panel.innerHTML = `<header class="wjwk-header"><div class="wjwk-brand">${icon('arsenal')}<div><strong>万界武库</strong><small>${noChat ? '尚未进入聊天' : '档案暂不可读取'} · v${VERSION}</small></div></div><div class="wjwk-header-actions">${btn('theme',icon('theme'),'wjwk-icon-button').replace('<button ', '<button title="切换界面主题" aria-label="切换界面主题" ')}${btn('close',icon('close'),'wjwk-icon-button').replace('<button ', '<button title="关闭万界武库" aria-label="关闭万界武库" ')}</div></header><main class="wjwk-main wjwk-welcome" data-no-chat-home><span class="wjwk-eyebrow">${noChat?'插件已就绪':'请检查当前档案'}</span><h1>${noChat?'先打开一个角色聊天':'当前档案暂不可读取'}</h1><p>${noChat?'在酒馆角色列表中选择角色并打开聊天，这里会自动显示该聊天的金手指与长期成果。':'请点击重试读取，勿重新接入以免覆盖旧档。'}</p>${noChat?`<div class="wjwk-welcome-grid"><article><h2>万界武库</h2><p>这个金手指能做什么、已经做过什么、留下了哪些成果，一眼查看。</p></article><article><h2>漫漫长路</h2><p>${MMLC_MODULES.map(m=>esc(m.title)).join('、')}，分模块统计。</p></article><article><h2>太始天</h2><p>个人诸界、眷属行动、发展事项与界主所得，保留长期变化。</p></article></div><p class="wjwk-muted">进入聊天后自动加载当前聊天的档案。</p>`:`<p class="wjwk-error">${esc(view.error||'暂时无法读取，请重试。')}</p>`}<div class="wjwk-toolbar">${btn('refresh','重新检查聊天','wjwk-secondary')}${btn('runtime-log-open','运行日志','wjwk-secondary')}${btn('runtime-log-export','导出脱敏日志','wjwk-link')}</div><details><summary>提前设置模型连接（可选）</summary><p class="wjwk-muted">连接设置由当前酒馆账户共用，也可以进入聊天后再设。</p>${btn('settings','设置模型连接','wjwk-secondary')}</details></main><footer class="wjwk-footer"><span role="status">${noChat?'进入聊天后自动显示':'读取失败，原数据已保留'}</span></footer>`;
  }

  management(state, power, blocked, mode, roleView = null, chat = []) {
    if (!power) return empty('先选择你正在使用的金手指。');
    if (isTaishi(power)) return this.taishiStatistics(power,blocked,mode,chat);
    if (isMmlc(power)) return this.mmlcStatistics(power, blocked, mode, chat);
    const generalPowers = Object.values(state?.powers || {}).filter(p => !isMmlc(p) && !isTaishi(p));
    if (this.overviewAll && generalPowers.length > 1) return this.allPowersOverview(state, generalPowers, chat, blocked, mode);
    const guide = currentPlayerGuide(power), archives = Object.values(power.archives || {}).filter(r=>!isStatusbarRecord(r)), valid = archives.filter(r => archiveCurrent(r, chat));
    const pending = this.view?.pendingArchiveReview?.powerId === power.id ? this.view.pendingArchiveReview : null;
    const canAI = !blocked && power.active && mode !== 'off', timeline = playerTimeline(power, chat);
    const groups = Object.entries(ARCHIVE_TYPES).filter(([type]) => archives.some(r => r.type === type&&!r.specific));
    const stale = archives.length - valid.length, active = valid.filter(r => r.status === 'active').length;
    const appearance = workbenchAppearance(power);
    const inventoryCount = Object.values(power.assets || {}).filter(a => !a.removed && amount(a.quantity) > 0n).length;
    const more=`<details class="wjwk-action-menu"><summary><span>更多</span>${icon('chevron')}</summary><div class="wjwk-action-menu-list"><div class="wjwk-menu-group"><span class="wjwk-menu-label">整理与工具</span>${btn('view-rule','查看 / 编辑正文','wjwk-link')}${btn('archive-tools','纠错、口述补充与回顾','wjwk-link',!canAI)}${btn('open-archive','手动补录档案','wjwk-link',blocked||!power.active)}${btn('archive-merge-open','合并重复档案','wjwk-link',blocked||!power.active)}${btn('archive-batch',power.archiveBatch&&power.archiveBatch.cursor<power.archiveBatch.parts.length?'继续分批整理':'分批整理','wjwk-link',!canAI)}${btn('open-tab',inventoryCount?`随身背包（${inventoryCount}）`:'随身背包','wjwk-link',false,'data-target="assets"')}${Object.keys(power.resources||{}).length?btn('baseline','修正余额','wjwk-link',blocked):''}</div></div></details>`;
    const bodyIndex = chat.findLastIndex(m => !m.is_user && !m.is_system);
    const pageHead=`<section class="wjwk-page-head"><div class="wjwk-page-title"><span class="wjwk-eyebrow">${appearanceLabels[appearance]} · 当前词条</span><h1>${esc(power.name)}</h1>${guide?.summary?`<p>${esc(guide.summary)}</p>`:''}</div><div class="wjwk-page-meta"><span class="wjwk-status-pill ${power.active?'is-live':'is-paused'}"><i></i>${power.active?'已接入':'已暂停'}</span><span class="wjwk-status-pill">${valid.length} 项记录</span>${bodyIndex>=0?`<span class="wjwk-status-pill">正文第 ${bodyIndex+1} 条</span>`:''}</div></section>`;
    const actions=`<section class="wjwk-action-bar" aria-label="主要操作"><div class="wjwk-review-actions">${pending?btn('player-pending','确认整理结果','wjwk-primary',blocked):btn(archives.length?'review-archives':'player-initial',archives.length?'整理剧情':'整理当前情况','wjwk-primary',!canAI)}${pending?'':btn('archive-read-range','读取范围','wjwk-secondary',blocked)}</div>${btn('archive-library','长期档案库','wjwk-secondary')}${more}</section>`;
    const recent=(state.transactions||[]).filter(t=>t.powerId===power.id&&['operation','story'].includes(t.type)).slice(-3).reverse();
    const recentHTML=recent.length?`<section class="wjwk-wuku-settlements"><header class="wjwk-section-heading"><h2>最近结算</h2><button type="button" data-action="tab" data-tab="receipts" class="wjwk-link">全部流水 →</button></header><div class="wjwk-settlement-list">${recent.map(t=>`<button type="button" class="wjwk-settlement-row" data-action="tab" data-tab="receipts"><span class="wjwk-settlement-main"><strong>${esc(t.label)}</strong><span class="wjwk-settlement-stages">${receiptStatus(state,t).stages.map(label=>`<span class="wjwk-chip">${esc(label)}</span>`).join('')}</span><span class="wjwk-settlement-change">${esc((t.changes||[]).slice(0,2).join('；').slice(0,180))}</span></span><span class="wjwk-settlement-side"><small>${esc(new Date(t.at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}))}</small><span aria-hidden="true">→</span></span></button>`).join('')}</div></section>`:'';
    const tablesHTML = this.archiveTablesPanel(power, chat, blocked);
    const customHTML = this.customTablesPanel(power,blocked||!power.active, this.view.storyWaiting && !this.view.querying && !this.view.committing && !this.view.continuing && !this.view.historyMismatch && power.active && !state.roleWrites?.some(w=>w.status==="pending"));
    return `<div class="wjwk-wuku-home">${pageHead}${actions}<div class="wjwk-home-automation">${this.automaticArchiveControls(power,blocked,mode)}</div><div class="wjwk-design-content"><div class="wjwk-design-primary">${recentHTML}
    ${this.originalStatusbarPanel(power,blocked)}${tablesHTML}${customHTML}${this.healthPanel(power,chat,blocked)}${this.archiveUpdatePanel(power,chat,blocked)}${tablesHTML?'':this.currentOverviewPanel(power,chat,null,blocked)}
    <details class="wjwk-home-tools" data-legacy-management><summary>更多工具（记录框架、玩法说明、旧版记录）</summary>${frameworkLauncherHTML(power,blocked)}${guide?`<details class="wjwk-support-panel"><summary>玩法与能力说明</summary><div class="wjwk-ability-grid">${guide.abilities.map(a => `<article><strong>${esc(a.name)}</strong><p>${esc(a.description)}</p></article>`).join('')}</div></details>`:''}<div data-legacy-content></div></details></div>${designAside({power,pending,blocked,esc,btn,memory:state.archiveMemory,compactTools:true})}</div></div>`;
  }
  overviewCountLine(counts) {
    return `已建立 ${counts.active} · 进行中 ${counts.working} · 计划 ${counts.planned} · 已结束 ${counts.ended}`;
  }
  savedStatStrip(rows) {
    const stats = [['active','当前成果'],['working','正在进行'],['planned','待执行计划']];
    return `<div class="wjwk-saved-stats" aria-label="已保存档案统计">${stats.map(([status,label])=>`<span><strong>${rows.filter(r=>r.status===status).length}</strong><small>${label}</small></span>`).join('')}</div>`;
  }
  overviewFacts(row) {
    return row.facts.map(f=>`${esc(f.label)}：${f.compact ? esc(f.value) : '内容较长，查看详情'}`).join('；') || '查看当前档案';
  }
  archiveUpdatePanel(power, chat, blocked, module = null) {
    const batch = archiveUpdateSummary(power,chat,module); if (!batch) return '';
    const row = r => {
      const title = isStatusbarRecord(power.archives?.[r.id])?'状态更新':r.kind==='created' ? ({active:'新增成果',planned:'新计划',working:'开始进行',ended:'登记已结束对象'})[r.status] : r.kind==='recovered'?'重新核对':'更新';
      const status = r.previousStatus && r.previousStatus!==r.status ? `${ARCHIVE_STATUS[r.previousStatus]} → ${ARCHIVE_STATUS[r.status]}` : ARCHIVE_STATUS[r.status];
      const facts = r.details.slice(0,2).map(f=>`${f.label}：${f.value.length<=160?esc(f.value):'内容较长，查看档案'}`).join('；');
      return `<li><strong>${title} · ${esc(r.name)}</strong><span>${esc(status)}${r.previousName && r.previousName!==r.name?' · 曾用名：'+esc(r.previousName):''}</span><p class="wjwk-change-facts">${facts}</p>${btn('open-archive','打开档案 →','wjwk-secondary wjwk-open-record',blocked).replace('data-action="open-archive"',`data-action="open-archive" data-id="${esc(r.id)}"`)}<details><summary>变化详情</summary><dl>${r.details.map(f=>`<div><dt>${esc(f.label)}</dt><dd>${r.kind==='updated'?esc(f.before)+' → ':''}${esc(f.value)}</dd></div>`).join('')}</dl></details></li>`;
    };
    const spec=archiveTables(power),tableIds=new Set([...(spec?.tables||[]),...(spec?.retiredTables||[])].map(t=>t.id));
    const counts={main:0,created:0,updated:0,other:0};
    for(const r of batch.rows){const saved=power.archives[r.id];if(isStatusbarRecord(saved))counts.main++;else if(saved?.specific?.adapterId===spec?.adapter&&tableIds.has(saved?.specific?.recordId))counts[r.kind==='created'?'created':'updated']++;else counts.other++;}
    const floor = batch.sourceIndices.length ? `核对第${Math.min(...batch.sourceIndices)+1}—${Math.max(...batch.sourceIndices)+1}层` : '玩家补充或手动保存';
    return `<section class="wjwk-update-summary" data-archive-update><header><strong>最近一次整理</strong><small>${batch.automatic?'自动保存':'已确认保存'} · ${esc(new Date(batch.at).toLocaleString())} · ${floor}</small></header>${batch.rows.length?`<p>已保存：主状态栏 ${counts.main} 项 · 子表新增 ${counts.created} 项、更新 ${counts.updated} 项${counts.other?` · 其他档案 ${counts.other} 项`:""}</p>`:""}${batch.rows.length?`<ul>${batch.rows.slice(0,3).map(row).join('')}</ul>${batch.rows.length>3?`<details><summary>其余${batch.rows.length-3}项变化</summary><ul>${batch.rows.slice(3).map(row).join('')}</ul></details>`:''}`:`<p>${batch.unavailable?'本批记录已有后续更新，当前情况见下方成果。':module&&batch.records.length?'本次没有该模块的保存变化。':'本次没有新增或更新的成果。'}</p>`}${power.archiveUndo?btn('archive-undo','撤销本次整理 / 纠错','wjwk-link',blocked||!power.active):''}${batch.unavailable&&batch.rows.length?`<small>${batch.unavailable}项已有后续更新，未展示旧摘要。</small>`:''}${batch.arrangements?`<small>另保存${batch.arrangements}项安排进展，见安排面板。</small>`:''}</section>`;
  }
  memoryDiagnosticLabel(d) {
    if (!d) return '尚无本页请求记录';
    const observed = d.readback || d.request;
    if (d.readError) return '请求回读失败，单次提醒保留';
    if (observed?.status === 'matched') return `请求钩子已带入 · ${d.items.length}项 / ${observed.chars}字符`;
    return ({invalid:'旧记忆已撤回',missing:'请求回读未找到记忆',different:'请求回读内容有变化',unexpected:'请求中有非本次记忆',empty:'本次未带入记忆'})[observed?.status] || (d.outcome==='running'?'等待正文请求钩子':'未观察到正文请求钩子');
  }
  memoryStatusPanel(power, blocked) {
    const config = this.view?.state?.archiveMemory, manual = Object.values(config?.selections || {}).some(s=>s.mode==='pinned'||s.mode==='next');
    return `<div class="wjwk-toolbar wjwk-memory-status"><small>带入正文的档案 · ${config?.auto ? '自动选择' : manual ? '仅发送手动指定项' : '未开启'}</small>${btn('open-memory','发送设置与预览','wjwk-link',blocked || !power.active)}${btn('memory-report','最近发送记录','wjwk-link')}</div>`;
  }
  memoryReport(d, available = true) {
    if (!d) return `<p>${available ? '本页还没有正文请求记录，生成一次正文后可查看。' : '当前接口不支持正文请求监听，无法核对记忆带入。'}</p><small>实际发送情况见「最近发送记录」。</small>`;
    const request = d.request, readback = d.readback;
    const result = d.generated ? `已生成新正文 · 第${d.index+1}条消息` : d.outcome==='stopped' ? '生成已停止，单次提醒未消费' : d.outcome==='ended' ? '生成已结束，尚未确认有新正文' : '正文生成中';
    return `<p><strong>${esc(this.memoryDiagnosticLabel(d))}</strong></p><p>${esc(result)}${d.saved===false?'；本地保存失败，单次提醒保留':''}</p><small>仅记录本页最近一次随正文发出的记忆，刷新后清除。</small>${d.reason?`<p>${esc(d.reason)}</p>`:''}${request?`<p>接口：${request.kind==='chat'?'聊天补全':'文本补全'} · ${new Date(request.at).toLocaleTimeString()} · ${request.chars}字符 · ${request.blocks}个记忆包</p>`:'<p>未检测到正文请求记录。</p>'}${readback?`<p>结束时回读：${({matched:'记忆与计划一致',empty:'没有记忆包',missing:'记忆包已不在请求对象中',different:'记忆包内容或份数变化',invalid:'旧记忆失效',unexpected:'出现非本次记忆'})[readback.status] || '无法确认'}。</p>`:''}${d.items.length?`<details><summary>本次计划条目 · ${d.items.length}项</summary><ul>${d.items.map(r=>`<li>${esc(r.name)} · ${esc(({next:'单次提醒',pinned:'固定提醒',auto:'自动记忆'})[r.mode]||r.mode)}</li>`).join('')}</ul></details>`:''}${d.omitted.length?`<details><summary>未带入及原因 · ${d.omitted.length}项</summary><ul>${d.omitted.map(r=>`<li>${esc(r.name)}：${esc(r.reason)}</li>`).join('')}</ul></details>`:''}${request?.packet?`<details><summary>请求钩子回读的记忆原文</summary><pre class="wjwk-full-rule">${esc(request.packet)}</pre></details>`:''}${readback?.packet && readback.signature!==request?.signature?`<details><summary>结束时回读的记忆原文</summary><pre class="wjwk-full-rule">${esc(readback.packet)}</pre></details>`:''}`;
  }
  showMemoryReport(d, available) { this.dialog('发送给正文模型 · 最近记录', this.memoryReport(d, available)); }
  originalStatusbarPanel(power,blocked=false) {
    const spec=builtinStatusbar(power);if(!spec||spec.disposition==='dedicated')return '';
    const value=(f,r)=>{const b=statusbarResource(power,f.id);if(b)return b.conflict?'同名资源账本有歧义，需核对':b.resource?.balance!=null?String(b.resource.balance):b.definition.kind==='energy'&&!/\d/.test(r?.specific?.fields[f.id]||'')?(r?.specific?.fields[f.id]||'未确认（可保留定性状态）'):'未确认（以资源账本为准）';return r?.specific?.fields[f.id]||'';};
    const table=(g,r)=>`<div>${g.cardinality==='per-object'&&r?`<h4>${esc(r.name)}</h4>`:''}<dl>${g.fields.filter(f=>value(f,r)).map(f=>`<div><dt>${esc(f.label)}${statusbarResource(power,f.id)?' · 共用余额':''}</dt><dd>${esc(value(f,r))}</dd></div>`).join('')}</dl>${r?btn('open-archive','查看与修正状态','wjwk-link',blocked,`data-id="${esc(r.id)}"`):'<p class="wjwk-muted">其余状态待核对。</p>'}</div>`;
    const hasResources=spec.groups.some(g=>g.fields.some(f=>statusbarResource(power,f.id)));
    return `<section class="wjwk-original-statusbar"><h2>当前状态</h2>${hasResources?`<p class="wjwk-muted" data-static-help>余额同步自账本或角色 MVU 变量。</p>${btn('baseline','核对资源余额','wjwk-link',blocked)}`:''}${spec.groups.map(g=>{const records=Object.values(power.archives||{}).filter(r=>r.specific?.recordId===g.id);return `<article><h3>${esc(g.title)}</h3>${records.length>1&&g.cardinality!=='per-object'?'<p>主记录重复，请先手动核对。</p>':records.length?records.map(r=>table(g,r)).join(''):table(g,null)}</article>`;}).join('')}<details><summary>原文栏目与保留规则</summary><pre class="wjwk-full-rule">${esc(spec.block)}</pre></details></section>`;
  }
  showRecordFrameworks(power) {
    this.dialog(`${power.name} · 记录框架`, `<form id="wjwk-framework-form" data-framework-settings>${frameworkChoicesHTML(power)}</form>`,{footer:btn('frameworks-save','保存框架选择','wjwk-primary',false,'form="wjwk-framework-form"')});
  }
  previewFrameworkChoices(entry) {
    const container=this.modal.querySelector('[data-register-frameworks]');if(!container)return;
    this.frameworkDrafts ||= new Map();this.frameworkDraftEntry=entry?.id;
    if(!entry){container.innerHTML='';return;}
    const existing=Object.values(this.view?.state?.powers||{}).find(p=>(p.primaryRules??p.rules)===entry.content);
    const power={id:entry.id,name:entry.name,primaryRules:entry.content,recordFrameworks:existing?.recordFrameworks};
    container.innerHTML=frameworkChoicesHTML(power,this.frameworkDrafts.get(entry.id));
  }
  customTableGrid(table, rows, blocked=false) {
    if(!rows.length)return empty('这张表还没有记录。');
    const header=table.fields.map(f=>'<th scope="col">'+esc(f.label)+'</th>').join('');
    const body=rows.map(row=>{
      const cells=table.fields.map(f=>'<td data-label="'+esc(f.label)+'">'+esc(row.specific.fields[f.id]||'')+'</td>').join('');
      return '<tr><td data-label="名称">'+btn('open-archive',esc(row.name),'wjwk-link',blocked,'data-id="'+esc(row.id)+'"')+'</td><td data-label="状态">'+esc(ARCHIVE_STATUS[row.status])+'</td>'+cells+'</tr>';
    }).join('');
    return '<div class="wjwk-custom-table-scroll"><table class="wjwk-subtable-preview wjwk-custom-table"><thead><tr><th scope="col">名称</th><th scope="col">状态</th>'+header+'</tr></thead><tbody>'+body+'</tbody></table></div>';
  }
  customTablesPanel(power,blocked,allowRows=false) {
    const tables=power.customTables||[];
    const articles=tables.map(table=>{
      const key=CUSTOM_TABLE_ADAPTER+'/'+table.id;
      const records=archiveLibraryPage(power,{category:key});
      const mode=table.mode==='ai'?'AI 整理与手填':'仅手填';
      return '<article><h3>'+esc(table.label)+'</h3><small>'+mode+' · '+records.matched+' 条</small>'+
        (table.description?'<p>'+esc(table.description)+'</p>':'')+this.customTableGrid(table,records.rows.slice(0,3),blocked&&!allowRows)+
        '<div class="wjwk-toolbar">'+btn('open-archive','添加一行','wjwk-secondary',blocked&&!allowRows,'data-table-id="'+esc(table.id)+'"')+
        btn('archive-library','打开表格','wjwk-link',false,'data-category="'+esc(key)+'"')+
        btn('custom-table-open','表格设置','wjwk-link',blocked,'data-id="'+esc(table.id)+'"')+
        btn('custom-table-template-save','存入表格库','wjwk-link',blocked,'data-id="'+esc(table.id)+'"')+'</div></article>';
    }).join('');
    return '<section class="wjwk-long-term" aria-label="自定义表格"><header><h2>自定义表格</h2>'+
      btn('custom-table-open','新建表格','wjwk-secondary',blocked||tables.length>=CUSTOM_TABLE_LIMIT)+
      btn('custom-table-library','表格库','wjwk-link',blocked)+
      '</header><div class="wjwk-long-term-grid">'+articles+'</div></section>';
  }
  showCustomTableLibrary(power,templates) {
    const occupied=new Set((power.customTables||[]).map(table=>table.label));
    const rows=templates.map(table=>{
      const mode=table.mode==='ai'?'AI 整理与手填':'仅手填';
      const name=occupied.has(table.label)?'':table.label;
      return '<details><summary>'+esc(table.label)+' · '+mode+'</summary><p>'+esc(table.fields.map(field=>field.label).join('、'))+'</p>'+
        '<form><label>插入后的表名<input name="label" value="'+esc(name)+'" maxlength="60" required placeholder="请输入不同的表名"></label>'+
        btn('custom-table-template-insert','插入到当前词条','wjwk-primary',occupied.size>=CUSTOM_TABLE_LIMIT,'data-id="'+esc(table.id)+'"')+'</form></details>';
    });
    this.dialog('自建表格库','<p class="wjwk-muted">同一个酒馆账号的聊天都能用。插入时带入列和填写方式，创建空表。</p>'+
      (rows.join('')||empty('表格库是空的。先在一张自定义表上点「存入表格库」。')));
  }
  showCustomTableSettings(power,table) {
    const columns=(table?.fields||[]).map(field=>'<fieldset class="wjwk-form-grid"><label>列名<input name="label:'+esc(field.id)+'" maxlength="60" value="'+esc(field.label)+'" required></label>'+
      '<label>填写提示<input name="help:'+esc(field.id)+'" maxlength="300" value="'+esc(field.description)+'"></label></fieldset>').join('');
    const existing=table?.fields.length||0;
    this.dialog(power.name+' · '+(table?'表格设置':'新建表格'),
      '<form><label>表名<input name="label" maxlength="60" required value="'+esc(table?.label||'')+'" placeholder="例如：商队货物"></label>'+
      '<label>填写方式<select name="mode"><option value="manual"'+(table?.mode!=='ai'?' selected':'')+'>仅手填</option><option value="ai"'+(table?.mode==='ai'?' selected':'')+'>AI 整理与手填</option></select></label>'+
      '<p class="wjwk-muted">选择 AI 后，在整理剧情时填入有正文依据的内容。任何表都能手动加行。</p>'+
      '<label>这张表记录什么<textarea name="description" rows="2" maxlength="800" placeholder="例如：只记录已经装车的货物">'+esc(table?.description||'')+'</textarea></label>'+
      columns+(existing<CUSTOM_COLUMN_LIMIT?'<label>添加列<textarea name="newColumns" maxlength="4500" rows="4" '+(!existing?'required':'')+' placeholder="货物数量 | 写实际数量和单位&#10;目的地"></textarea></label><small>每行一列，用 | 隔开列名和可选的填写提示。最多 '+CUSTOM_COLUMN_LIMIT+' 列。</small>':'')+
      '<div class="wjwk-toolbar">'+btn('custom-table-save','保存表格','wjwk-primary')+'</div></form>');
  }
  showCustomTableRow(table,row) {
    const cells=table.fields.map(f=>'<label>'+esc(f.label)+'<textarea name="specific:'+esc(f.id)+'" maxlength="4000" rows="2">'+esc(row?.specific?.fields[f.id]||'')+'</textarea></label>').join('');
    const statuses=Object.entries(ARCHIVE_STATUS).map(([id,label])=>'<option value="'+id+'"'+((row?.status||'active')===id?' selected':'')+'>'+esc(label)+'</option>').join('');
    this.dialog(table.label+' · '+(row?'编辑记录':'添加一行'),
      btn('archive-library','返回表格','wjwk-link',false,'data-category="'+esc(CUSTOM_TABLE_ADAPTER+'/'+table.id)+'"')+
      '<form><input type="hidden" name="type" value="record"><label>名称<input name="name" maxlength="200" required value="'+esc(row?.name||'')+'"></label>'+
      '<label>状态<select name="status">'+statuses+'</select></label>'+cells+
      '<label>备注或来源<input name="note" maxlength="600" value="'+esc(row?.source?.note||'')+'"></label>'+btn('save-archive','保存记录','wjwk-primary')+'</form>');
  }
  archiveTablesPanel(power,chat,blocked=false) {
    const shown=archiveTables(power),tables=shown?.tables.filter(t=>t.adapter!==CUSTOM_TABLE_ADAPTER);
    if(!tables?.length)return '';
    const spec={...shown,tables};
    const groups=tables.map(t=>{
      const rows=Object.values(power.archives||{}).filter(r=>r.specific?.adapterId===spec.adapter&&r.specific.recordId===t.id),valid=rows.filter(r=>archiveCurrent(r,chat));
      const preview=[...rows].sort((a,b)=>Number(!archiveCurrent(a,chat))-Number(!archiveCurrent(b,chat))||Number(a.status==='ended')-Number(b.status==='ended')||(b.updatedAt||0)-(a.updatedAt||0)).slice(0,3);
      const facts=r=>t.fields.filter(f=>r.specific.fields[f.id]).slice(0,2).map(f=>`<span><b>${esc(f.label)}：</b>${esc(String(r.specific.fields[f.id]).slice(0,180))}${String(r.specific.fields[f.id]).length>180?'…':''}</span>`).join('')||esc('详情尚未填写');
      const content=preview.length?`<table class="wjwk-subtable-preview"><caption class="wjwk-muted">${rows.length>preview.length?`展示 ${preview.length} / ${rows.length} 项，可查看全部记录`:'已保存记录'}</caption><thead><tr><th scope="col">对象</th><th scope="col">状态</th><th scope="col">记录内容</th></tr></thead><tbody>${preview.map(r=>`<tr><td data-label="对象"><button type="button" class="wjwk-link" data-action="open-archive" data-id="${esc(r.id)}" ${blocked?'disabled':''}>${esc(r.name)} →</button></td><td data-label="状态">${esc(archiveCurrent(r,chat)?ARCHIVE_STATUS[r.status]||r.status:'来源待核对')}</td><td data-label="记录内容">${facts(r)}</td></tr>`).join('')}</tbody></table>`:'<p class="wjwk-muted" data-static-help>暂无记录，整理剧情时会自动收录。</p>';
      return `<article data-long-term-table="${esc(t.id)}"><h3>${esc(t.label)}</h3><small>${t.kind==='event'?'独立事件 · 默认不自动带入正文':t.kind==='singleton'?'单行现状':'长期对象'} · 当前 ${valid.filter(r=>r.status!=='ended').length} · 已结束 ${valid.filter(r=>r.status==='ended').length}${rows.length>valid.length?' · 来源待核对 '+(rows.length-valid.length):''}</small><p>${esc(t.retain)}</p>${content}<button type="button" class="wjwk-secondary" data-action="archive-library" data-category="${esc(spec.adapter+'/'+t.id)}">${rows.length?'查看全部 '+rows.length+' 项':'打开子表'} →</button><details><summary>记录说明</summary><p>${esc(t.update)}</p></details></article>`;
    });
    const pendingTotal=Object.values(power.archives||{}).filter(r=>archiveNeedsDetails(r,spec)).length;
    return `<section class="wjwk-long-term" aria-label="长期档案"><header><h2>长期档案 · 子表</h2><small>已启用 ${spec.tables.length} 类 · 同一对象接续更新${pendingTotal?` · <button type="button" class="wjwk-link" data-action="archive-library" data-pending="1">待补全 ${pendingTotal}</button>`:''}</small></header><p class="wjwk-muted" data-static-help>整理剧情时会同步更新状态栏与下方子表。</p><div class="wjwk-long-term-grid">${groups.join('')}</div></section>`;
  }

  healthPanel(power, chat, blocked) {
    const health = archiveHealth(power, chat);
    if (!health.issues.length) return '';
    const rows = health.issues.map(issue => `<li><strong>${esc(issue.label)}</strong><span>${issue.count} 项 · ${issue.records.slice(0,3).map(r => `<button type="button" class="wjwk-link" data-action="open-archive" data-id="${esc(r.id)}" ${blocked?'disabled':''}>${esc(r.name)}</button>`).join('、')}${issue.records.length>3?` 等 ${issue.records.length} 项`:''}</span>${issue.code==='duplicate_table_name'?btn('archive-merge-open','核对并合并','wjwk-secondary',blocked,`data-keep-id="${esc(issue.records[0].id)}" data-remove-id="${esc(issue.records[1].id)}"`):''}${issue.category?btn('archive-library','查看分类','wjwk-link',false,`data-category="${esc(issue.category)}"`):''}</li>`).join('');
    return `<details class="wjwk-support-panel wjwk-health"><summary>数据健康 · ${health.issues.length} 类提示${health.pending?` · 待补全 ${health.pending}`:''}</summary><p>查看档案问题，选择需要处理的条目。</p><ul>${rows}</ul>${health.pending?btn('archive-library','查看待补全记录','wjwk-link',false,'data-pending="1"'):''}</details>`;
  }
  currentOverviewPanel(power,chat,moduleId=null,blocked=false) {
    const overview=currentOverview(power,chat), groups=moduleId?overview.groups.filter(g=>g.id===moduleId):overview.groups.filter(g=>g.records.length||g.stale);
    const counts=moduleId?groups[0]?.counts||{active:0,working:0,planned:0,ended:0}:overview.counts;
    const stale=moduleId?groups[0]?.stale||0:overview.stale;
    return `<section class="wjwk-current-overview" aria-label="当前概况"><header><h2>当前概况</h2><small>${overview.paused?'已暂停统计 · 保留上次记录':'随已保存档案自动更新'}</small></header><p class="wjwk-overview-counts">${this.overviewCountLine(counts)}</p>${stale?`<p class="wjwk-error">${stale} 项来源待核对，未计入现状</p>`:''}${groups.length?`<div class="wjwk-overview-groups">${groups.map(group=>`<div><header class="wjwk-group-heading"><h3>${esc(group.title)}</h3><button type="button" class="wjwk-link" data-action="archive-library" ${isMmlc(power)?'':`data-type="${esc(group.id)}"`}>${isMmlc(power)?'浏览全部档案':`查看全部 ${group.records.length} 项`} →</button></header>${overviewHighlights(group).map(row=>`<p><strong>${esc(row.name)}</strong><small>${esc(ARCHIVE_STATUS[row.status])}</small><span>${this.overviewFacts(row)}</span><button type="button" class="wjwk-link" data-action="open-archive" data-id="${esc(row.id)}" ${blocked?'disabled':''}>打开档案 →</button></p>`).join('')||'<p class="wjwk-muted">暂无当前成果</p>'}</div>`).join('')}</div>`:'<p class="wjwk-muted">整理并保存剧情后，这里会汇总已有成果和进展。</p>'}</section>`;
  }
  showMmlcChain(power,chat,id){this.dialog('成果脉络',mmlcChainHTML(power,chat,id,{esc,btn}));}
  mmlcStatistics(power, blocked, mode, chat) {
    const tableScope=JSON.stringify([this.view?.chatKey,power.id]);if(tableScope!==this.mmlcTableScope){this.mmlcTableScope=tableScope;this.mmlcTableFilter={query:'',status:'',page:0};}
    const all = Object.values(power.archives || {}), valid = all.filter(r => archiveCurrent(r, chat));
    const canAI = !blocked && power.active && mode !== 'off', section = MMLC_MODULES.find(m => m.id === this.mmlcSection);
    const pending = this.view?.pendingArchiveReview?.powerId === power.id ? this.view.pendingArchiveReview : null;
    const modules=mmlcDashboard(power,chat), module=modules.find(m=>m.id===section?.id),currentView=this.mmlcView||(!section||['arts','projects'].includes(section.id)?'brief':'table');
    const rows=section?valid.filter(r=>mmlcModule(r)===section.id):valid;
    const card=r=>`<p><strong>${esc(r.name)}</strong> · ${btn('open-archive','查看档案','wjwk-link',blocked).replace('data-action="open-archive"',`data-action="open-archive" data-id="${esc(r.id)}"`)}</p>`;
    const actions=btn(all.length?'review-archives':'player-initial','整理剧情','wjwk-primary',!canAI)+btn('archive-read-range','读取范围','wjwk-secondary',blocked)+(section?btn('creation-open',esc(module.operation.label),'wjwk-secondary',!canAI).replace('data-action="creation-open"',`data-action="creation-open" data-section="${section.id}"`):btn('archive-library','完整档案库','wjwk-secondary',false))+(!all.length?btn('mmlc-initial','按初授状态建档','wjwk-secondary',blocked||!power.active):'')+btn('mmlc-rulebook','内置完整规则书','wjwk-link',blocked);
    const hero=`<section class="wjwk-mmlc-masthead"><header><div><small>漫漫长路 · ${power.active?'正文规则智能选取':'正文规则已暂停'}</small><h1>${esc(section?.title||'道场简报')}</h1></div><details><summary>简介</summary><p>${esc(section?.hint||'以所得之理成就性命，让已成之法用于万象。')}</p></details></header><div class="wjwk-mmlc-status">${this.savedStatStrip(rows)}${this.automaticArchiveControls(power,blocked,mode)}</div><div class="wjwk-design-actions wjwk-mmlc-actions">${actions}</div></section>`;
    return `${hero}<div class="wjwk-design-content"><div class="wjwk-design-primary">
    <div class="wjwk-mmlc-view-switch" role="group" aria-label="漫漫长路显示方式">${['table','brief'].map(id=>`<button type="button" data-action="mmlc-view" data-mode="${id}" aria-pressed="${currentView===id}" class="wjwk-secondary">${id==='table'?'表格':'简报'}</button>`).join('')}</div>
    ${currentView==='brief'?mmlcBriefHTML(power,chat,section?.id,{esc,btn,blocked:blocked||!power.active,canAI,state:this.view?.state||{}}):mmlcTableHTML(power,chat,section?.id,this.mmlcTableFilter,{esc,btn,blocked:blocked||!power.active,canAI})}
    <details class="wjwk-support-panel"><summary>本次整理与正文记忆</summary>${this.archiveUpdatePanel(power,chat,blocked,section?.id)}${this.memoryStatusPanel(power,blocked)}</details>
    <details class="wjwk-support-panel"><summary>拟定内容与安排</summary>${this.creationPanel(power,chat,blocked,mode)}${this.terminalPanel(power,chat,blocked,mode)}</details>
    <details class="wjwk-home-tools"><summary>近期变化与历史</summary>${btn('archive-tools','一句话纠错与阶段回顾','wjwk-link',!canAI)}${playerTimeline(power,chat).filter(r=>!section || mmlcModule(r)===section.id).map(r=>`<p><strong>${esc(r.name)}</strong> · ${esc(r.text || '状态已更新')}</p>`).join('') || '<p>确认保存后，变化会留在这里。</p>'}</details>
    <details class="wjwk-home-tools"><summary>补充与记忆</summary><form><textarea name="playerNote" rows="2" maxlength="4000" placeholder="补充遗漏的情况" ${!canAI?'disabled':''}></textarea>${btn('player-supplement','整理补充内容','wjwk-secondary',!canAI)}</form>${btn('open-memory','正文记忆','wjwk-link',blocked || !power.active)}${btn('player-auto',power.autoArchiveReview?'关闭正文后自动整理':'开启正文后自动整理（消耗API）','wjwk-link',!canAI)}${btn('toggle-power',power.active?'暂停统计':'恢复统计','wjwk-link',blocked)}${all.some(r=>!archiveCurrent(r,chat))?`<details><summary>来源待核对</summary>${all.filter(r=>!archiveCurrent(r,chat)).map(card).join('')}</details>`:''}${rows.some(r=>r.status==='ended')?`<details><summary>已结束的内容</summary>${rows.filter(r=>r.status==='ended').map(card).join('')}</details>`:''}</details></div>${designAside({power,pending,blocked,esc,btn,memory:this.view?.state?.archiveMemory})}</div>`;
  }
  legacyManagement(state, power, blocked, mode, roleView = null, chat = []) {
    if (!power) return empty('接入金手指后，已有成果会保存在这里。');
    const records = Object.values(power.managementRecords || {});
    const profile = managementProfile(power), kinds = profile.verified ? profile.workflows : isMotherNest(power) ? [] : ['cycle', 'simulation'];
    const workflows = renderWorkflows(power, chat || [], blocked || !power.active, kinds);
    const history = (state.transactions || []).filter(t => t.powerId === power.id || t.type === 'management' && !t.powerId).slice(-5).reverse();
    return `<div class="wjwk-legacy-tools">
    ${records.length ? `<section><h3>已有记录</h3>${records.map(r => `<article class="wjwk-asset"><strong>${esc(r.label)}</strong><p>${esc(r.value)}</p><small>${r.status === 'ended' ? '已结束' : '当前有效'}</small>${chat && r.source.type === 'story' && !managementRecordCurrent(r, chat) ? '<p class="wjwk-error">来源正文已变化，待核对。</p>' : ''}<details><summary>来源</summary><p>${esc(r.source.quote || r.source.note)}</p></details><button type="button" data-action="manual-management" data-id="${esc(r.id)}" ${blocked ? 'disabled' : ''}>编辑记录</button></article>`).join('')}</section>` : ''}
    <details class="wjwk-record-tools"><summary>补充记录与正文核对</summary><div class="wjwk-toolbar">${btn('view-rule', '查看完整规则', 'wjwk-link')}${btn('manual-management', '补录管理记录', 'wjwk-secondary', blocked || !power.active)}${btn('review-management', '核对新增正文记录', 'wjwk-secondary', blocked || mode === 'off' || !power.active)}</div><p class="wjwk-muted">此处保留旧版文字记录。</p></details>
    ${workflows ? `<details><summary>周期与模拟记录</summary>${workflows}</details>` : ''}
    ${roleView ? `<details><summary>角色变量</summary>${roleView.error ? `<p class="wjwk-error">${esc(roleView.error)}</p>` : roleView.roots.map(r => `<pre class="wjwk-full-rule">${esc(JSON.stringify(r.value, null, 2))}</pre>`).join('')}</details>` : ''}
    ${history.length ? `<details><summary>最近变化</summary>${history.map(t => `<article class="wjwk-receipt"><strong>${esc(t.label)}</strong><p>${esc((t.changes || []).join(' · '))}</p></article>`).join('')}</details>` : ''}</div>`;
  }
  archiveCard(record, chat, blocked, compact = false) {
    record=projectResourceStatus(this.view?.power,record);
    record={...record,fields:archiveDisplayFields(record)};
    const current = archiveCurrent(record, chat), labels = ARCHIVE_FIELDS[record.type];
    return `<article class="wjwk-archive-card"><header><strong>${esc(record.name)}</strong><span class="wjwk-chip">${current ? esc(archiveStatus(record)) : '待核对'}</span></header><dl>${Object.entries(record.fields).filter(([, value]) => value).slice(0, compact ? 3 : 10).map(([field, value]) => `<div><dt>${esc(labels[field] || field)}</dt><dd>${esc(compact ? String(value).slice(0, 180) : value)}</dd></div>`).join('')}${specificRows(record).slice(0,compact?2:6).map(f=>`<div><dt>${esc(f.label)}</dt><dd>${esc(String(f.value).slice(0,compact?180:4000))}</dd></div>`).join('')}${!Object.values(record.fields).some(Boolean)&&!specificRows(record).length?'<div><dd>详情待补充</dd></div>':''}</dl><footer class="wjwk-card-actions"><button type="button" data-action="open-archive" data-id="${esc(record.id)}" ${blocked ? 'disabled' : ''}>${compact ? '查看详情' : '查看与编辑'}</button><button type="button" data-action="open-memory" data-id="${esc(record.id)}" class="wjwk-link" ${blocked || !current ? 'disabled' : ''}>带入正文</button></footer></article>`;
  }
  statisticsDashboard(power,chat,blocked,dashboard){
    const button=r=>`<button type="button" class="wjwk-link" data-action="open-archive" data-id="${esc(r.id)}" ${blocked?'disabled':''}>${esc(r.name)} · ${archiveCurrent(r,chat)?esc(archiveStatus(r)):'待核对'} →</button>`;
    return `<section class="wjwk-statistics-dashboard" aria-label="${esc(dashboard.title)}"><h3>${esc(dashboard.title)}</h3><p class="wjwk-muted">${esc(dashboard.summary)}</p><div class="wjwk-statistics-dashboard-grid">${dashboard.sections.map(section=>{
      const visible=section.records.filter(r=>r.status!=='ended'),preview=visible.slice(0,2),remaining=visible.slice(2),ended=section.records.filter(r=>r.status==='ended'),c=section.counts;
      return `<article data-dashboard-section="${esc(section.id)}"><h4>${esc(section.label)}</h4><small>已建立 ${c.active} · 进行中 ${c.working} · 计划 ${c.planned}${c.stale?' · 待核对 '+c.stale:''}</small>${preview.map(r=>`<div class="wjwk-dashboard-object">${button(r)}<dl>${specificRows(r).slice(0,3).map(f=>`<div><dt>${esc(f.label)}</dt><dd>${esc(f.value.length>140?f.value.slice(0,140)+'…':f.value)}</dd></div>`).join('')}</dl></div>`).join('')||`<p class="wjwk-muted">${esc(section.description)}</p>`}${remaining.length?`<details><summary>其余 ${remaining.length} 项</summary>${remaining.map(button).join('')}</details>`:''}${ended.length?`<details><summary>已结束 ${ended.length} 项</summary>${ended.map(button).join('')}</details>`:''}</article>`;
    }).join('')}</div></section>`;
  }
  updateMmlcTable(){
    const view=this.view,power=view?.power,container=this.panel.querySelector('[data-mmlc-table-results]');if(!power||!isMmlc(power)||!container)return;
    const left=container.querySelector('.wjwk-mmlc-table-scroll')?.scrollLeft||0,active=document.activeElement,direction=active?.matches('[data-action="mmlc-table-page"]')?active.dataset.direction:null;
    const blocked=Boolean(view.busy||view.historyMismatch||view.state?.roleWrites?.some(w=>w.status==='pending'));
    container.innerHTML=mmlcTableResultsHTML(power,view.managementChat||[],this.mmlcSection,this.mmlcTableFilter,{esc,btn,blocked:blocked||!power.active,canAI:!blocked&&power.active&&view.settings.mode!=='off'});
    container.querySelector('.wjwk-mmlc-table-scroll').scrollLeft=left;
    if(direction)(container.querySelector(`[data-action="mmlc-table-page"][data-direction="${direction}"]:not(:disabled)`)||container.querySelector('.wjwk-mmlc-table-scroll')).focus({preventScroll:true});
  }
  specializedStatistics(power,chat,blocked){
    const dashboard=statisticsDashboard(power,chat),covered=new Set(dashboard?.sections.flatMap(s=>s.records.map(r=>r.id))||[]);
    return (dashboard?this.statisticsDashboard(power,chat,blocked,dashboard):'')+specializedGroups(power,chat).filter(g=>g.records.some(r=>!covered.has(r.id))).map(g=>`<section class="wjwk-archive-section" data-specific-group="${esc(g.id)}"><h3>${esc(g.label)}</h3><small>已建立 ${g.active} · 进行中 ${g.working} · 计划 ${g.planned}${g.stale?' · 待核对 '+g.stale:''}</small><div class="wjwk-archive-grid">${g.records.filter(r=>r.status!=='ended').map(r=>`<article class="wjwk-archive-card"><header><strong>${esc(r.name)}</strong><span>${archiveCurrent(r,chat)?esc(archiveStatus(r)):'来源待核对'}</span></header><dl>${specificRows(r).slice(0,4).map(f=>`<div><dt>${esc(f.label)}</dt><dd>${esc(f.value.length>180?f.value.slice(0,180)+'…':f.value)}</dd></div>`).join('')}</dl>${specificRows(r).length>4?`<details><summary>更多情况 · ${specificRows(r).length-4} 项</summary><dl>${specificRows(r).slice(4).map(f=>`<div><dt>${esc(f.label)}</dt><dd>${esc(f.value.length>180?f.value.slice(0,180)+'…':f.value)}</dd></div>`).join('')}</dl></details>`:''}<button type="button" data-action="open-archive" data-id="${esc(r.id)}" ${blocked?'disabled':''}>查看详情</button></article>`).join('')}</div>${g.records.some(r=>r.status==='ended')?`<details><summary>已结束 · ${g.records.filter(r=>r.status==='ended').length}</summary>${g.records.filter(r=>r.status==='ended').map(r=>`<button type="button" class="wjwk-link" data-action="open-archive" data-id="${esc(r.id)}">${esc(r.name)}</button>`).join('')}</details>`:''}</section>`).join('');
  }
  outboxButton(state,blocked){
    const count=(state.creations||[]).filter(o=>o.status==='queued').length+(state.terminalOrders||[]).filter(o=>o.status==='queued').length;
    return count?`<div class="wjwk-outbox-strip">${btn('outbox-open',`待发 ${count} · 查看`,'wjwk-outbox-button',blocked)}</div>`:'';
  }
  showOutbox(state,chat,bridge){
    const summary=outboxSummary(state,chat,{bridge});
    this.dialog('下一轮正文会收到什么',`<section data-outbox-dialog><p data-wjwk-help>下次在酒馆发送消息时自动带入这些方案。</p>${summary.blocked?`<p role="status">${esc(summary.blocked)}</p>`:''}${summary.rows.map(o=>`<article class="wjwk-receipt" data-outbox-item="${esc(o.id)}"><header><strong>${esc(o.title)}</strong><span class="wjwk-chip">${esc(o.status)}</span></header><small>${esc(o.power)} · ${o.kind==='creation'?'拟定方案':'终端安排'}</small><details><summary>查看发送内容</summary><pre class="wjwk-full-rule">${esc(o.content)}</pre><p>${esc(o.conditions)}</p></details>${o.cancellable?`<button type="button" class="wjwk-link" data-action="outbox-cancel" data-kind="${o.kind}" data-id="${esc(o.id)}">撤回这项</button>`:''}</article>`).join('')||empty('没有待发送的方案或安排。')}<div class="wjwk-outbox-actions">${btn('outbox-return','回到酒馆输入并发送','wjwk-primary')}<small>内容会附加到酒馆输入框，由你决定何时发送。</small></div></section>`);
  }
  creationPanel(power,chat,blocked,mode){
    const section=isMmlc(power)?this.mmlcSection:null;
    const rows=(this.view?.state?.creations||[]).filter(o=>o.powerId===power.id&&(!section||o.operationId===section)).slice().reverse();
    if(section&&!rows.length)return '';
    const card=o=>`<article><strong>${esc(o.title)}</strong><small> · ${o.status==='queued'?(creationCurrent(o,power,chat)?'下一轮正文承接':'依据已变化，请撤销后重新拟定'):o.status==='cancelled'?'已撤销':!terminalOrderCurrent(o,chat)?'对应正文已变化 · 待重新核对':o.progress?(creationProgressCurrent(o,chat)?CREATION_PROGRESS[o.progress.status]:'进展来源待核对'):'已交正文 · 等待实际进展'}</small>${o.progress?`<p>${esc(o.progress.summary)}</p>${(o.progress.archiveIds||[]).filter(id=>power.archives?.[id]).map(id=>`<button type="button" class="wjwk-link" data-action="open-archive" data-id="${esc(id)}">查看成果：${esc(power.archives[id].name)}</button>`).join('')}`:''}<details><summary>查看拟定内容</summary><pre class="wjwk-full-rule">${esc(o.content)}</pre><p>${esc(o.conditions)}</p>${o.resultHistory?.length?`<details><summary>进展记录 · ${o.resultHistory.length} 次</summary>${o.resultHistory.slice().reverse().map(p=>`<article><strong>${esc(CREATION_PROGRESS[p.status])}</strong><p>${esc(p.summary)}</p><small>正文第 ${p.anchor.index+1} 层${archiveCurrent({source:{anchor:p.anchor}},chat)?'':' · 来源已变化'}</small><blockquote>${esc(p.quote)}</blockquote></article>`).join('')}</details>`:''}</details>${o.status==='queued'?btn('creation-cancel','撤销','wjwk-link',blocked).replace('data-action="creation-cancel"',`data-action="creation-cancel" data-id="${esc(o.id)}"`):''}</article>`;
    return `<section class="wjwk-terminal-panel"><div class="wjwk-section-heading"><h3>${isMmlc(power)?'行动方案与进展':'想尝试新内容？'}</h3>${section?'':btn('creation-open','拟定方案','wjwk-secondary',blocked||!power.active||mode==='off').replace('data-action="creation-open"',`data-action="creation-open"${section?` data-section="${section}"`:''}`)}</div>${rows.length?rows.slice(0,2).map(card).join('')+ (rows.length>2?`<details><summary>更早的拟定 · ${rows.length-2} 项</summary>${rows.slice(2).map(card).join('')}</details>`:''):'<small>写下目标，生成符合当前词条的方案；采用后带入下一轮正文。</small>'}</section>`;
  }
  showCreation(power,operations,goal='',operationId='',focusContext=null){
    this.dialog(`${power.name} · 拟定方案`,`${focusContext?mmlcFocusHTML(focusContext,{esc}):''}<form data-creation-dialog>${operations.length>1?`<label>想拟定什么<select name="operationId"><option value="">按我的目标判断</option>${operations.map(o=>`<option value="${esc(o.id)}" ${o.id===operationId?'selected':''}>${esc(o.label)}</option>`).join('')}</select></label>`:operations.length?`<input type="hidden" name="operationId" value="${esc(operations[0].id)}">`:''}<label>你想做什么？<textarea name="goal" required maxlength="1500" rows="3" placeholder="说说目标、想法或希望解决的问题……">${esc(goal)}</textarea></label><p class="wjwk-muted">生成后可预览并继续调整，满意再采用。</p>${btn('creation-draft','生成方案','wjwk-primary')}</form>`);
  }
  showCreationPreview(draft,power,feedback=''){
    const o=draft.item;
    this.dialog(`${power.name} · ${o.title}`,`${focusContext?mmlcFocusHTML(focusContext,{esc}):''}<form data-creation-dialog><p class="wjwk-muted">拟定 → 按需调整 → 采用 → 下一轮正文</p><pre class="wjwk-full-rule">${esc(o.content)}</pre><p><strong>条件与限制</strong></p><p>${esc(o.conditions)}</p><details><summary>词条依据</summary><blockquote>${esc(o.ruleQuote)}</blockquote></details><p class="wjwk-muted">采用后将带入下一轮正文。</p>${btn('creation-adopt','采用，交给下一轮正文','wjwk-primary')}<input type="hidden" name="goal" value="${esc(o.goal)}"><input type="hidden" name="operationId" value="${esc(o.operationId)}"><details ${feedback?'open':''}><summary>想调整？告诉 AI 改哪里</summary><label>修改意见<textarea name="feedback" required maxlength="1500" rows="2" placeholder="例如：保留整体方案，减少投入，改用已有的人手……">${esc(feedback)}</textarea></label>${btn('creation-refine','按这条意见修改','wjwk-secondary')}<small>基于上一稿修改。</small></details></form>`);
  }
  terminalOrderCard(o,chat,blocked){
    const current=o.progress&&terminalProgressCurrent(o,chat),status=o.status==='queued'?(this.view.state.roleWrites.some(w=>w.id===o.id&&w.status==='pending')?'变量待同步':'待正文承接'):o.status==='cancelled'?'已撤销':!terminalOrderCurrent(o,chat)?'对应正文已变化':o.progress?(current?TERMINAL_PROGRESS[o.progress.status]:'结果待核对'):'已交正文 · 待结果';
    return `<article data-terminal-order="${esc(o.id)}"><strong>${esc(o.title)}</strong><span>${esc(status)}</span><p>${esc(o.subjects.map(r=>r.name).join('、'))} → ${esc(o.target)}</p>${o.progress?`<p class="${current?'':'wjwk-muted'}">${esc(o.progress.summary)}${current?'':'（原记录，尚未重新核对）'}</p>`:''}<details><summary>安排与历史${o.resultHistory?.length?' · '+o.resultHistory.length+' 次进展':''}</summary><p>${esc(o.task)}</p>${(o.resultHistory||[]).slice().reverse().map(p=>`<div class="wjwk-terminal-history"><strong>${esc(TERMINAL_PROGRESS[p.status])}</strong> · ${esc(p.summary)}<small>第 ${p.anchor.index+1} 层／回复 ${p.anchor.swipeId+1}</small><blockquote>${esc(p.quote)}</blockquote></div>`).join('')}</details>${terminalMemoryCurrent(o,chat)?btn('terminal-memory',this.view.state.archiveMemory?.selections?.[terminalMemoryIdentity(o)]?.mode==='pinned'?'固定带入中':this.view.state.archiveMemory?.selections?.[terminalMemoryIdentity(o)]?'下一轮已选':'带入正文','wjwk-link',blocked).replace('data-action="terminal-memory"',`data-action="terminal-memory" data-id="${esc(o.id)}"`):''}${o.status==='queued'&&!this.view.state.roleWrites.some(w=>w.id===o.id)?btn('terminal-cancel','撤销安排','wjwk-link',blocked).replace('data-action="terminal-cancel"',`data-action="terminal-cancel" data-id="${esc(o.id)}"`):''}</article>`;
  }
  terminalPanel(power,chat,blocked,mode){
    const inModule=kind=>!isMmlc(power)||!this.mmlcSection||({deploy:'land',assign:'sect',transfer:'items',fleet:'fleet'})[kind]===this.mmlcSection;
    const available=Object.entries(TERMINAL_KINDS).filter(([kind])=>terminalSubjects(power,chat,kind).length&&inModule(kind)),orders=(this.view?.state?.terminalOrders||[]).filter(o=>o.powerId===power.id&&inModule(o.kind)).slice().reverse();
    if(!available.length&&!orders.length)return '';
    const completed=orders.filter(o=>o.progress?.status==='completed'&&terminalProgressCurrent(o,chat)).length,active=orders.filter(o=>o.status==='queued'||o.status==='presented'&&terminalOrderCurrent(o,chat)&&(!o.progress||terminalProgressCurrent(o,chat)&&['working','blocked'].includes(o.progress.status))).length;
    return `<section class="wjwk-terminal-panel"><h3>安排事务${orders.length?`<small>待办 ${active} · 已完成 ${completed}</small>`:''}</h3><div class="wjwk-terminal-actions">${available.map(([kind,label])=>btn('terminal-open',label,'wjwk-secondary',blocked||mode==='off').replace('data-action="terminal-open"',`data-action="terminal-open" data-kind="${kind}"`)).join('')}${orders.some(o=>o.status==='presented')?btn('terminal-review','更新进展','wjwk-link',blocked||mode==='off'):''}</div><small>确认安排后带入下一轮正文，后续整理会追踪实际进展。</small>${orders.slice(0,6).map(o=>this.terminalOrderCard(o,chat,blocked)).join('')}${orders.length>6?`<details><summary>更早的安排 · ${orders.length-6} 项</summary>${orders.slice(6).map(o=>this.terminalOrderCard(o,chat,blocked)).join('')}</details>`:''}</section>`;
  }
  terminalSubjectVisibility(kind){for(const label of this.modal.querySelectorAll('[data-terminal-subject]')){const show=label.dataset.kinds.split(',').includes(kind);label.hidden=!show;label.querySelector('input').disabled=!show;}}
  showTerminal(power,chat,request){
    const all=Object.values(power.archives||{}).filter(r=>Object.keys(TERMINAL_KINDS).some(k=>terminalSubjects(power,chat,k).some(s=>s.id===r.id)));
    this.dialog(`${power.name} · 安排事务`,`<form data-terminal-dialog><label>安排什么<select name="kind" data-terminal-kind>${Object.entries(TERMINAL_KINDS).map(([kind,label])=>`<option value="${kind}" ${kind===request.kind?'selected':''} ${!terminalSubjects(power,chat,kind).length?'disabled':''}>${label}</option>`).join('')}</select></label><p>选择参与对象，留空时从当前列表推荐。</p><div class="wjwk-terminal-subjects">${all.map(r=>`<label class="wjwk-checkbox" data-terminal-subject data-kinds="${Object.keys(TERMINAL_KINDS).filter(k=>terminalSubjects(power,chat,k).some(s=>s.id===r.id)).join(',')}"><input type="checkbox" name="subject" value="${esc(r.id)}" ${request.subjectIds.includes(r.id)?'checked':''}><span><strong>${esc(r.name)}</strong><small>${esc(Object.values(r.fields).filter(Boolean).join(' · ').slice(0,180))}</small></span></label>`).join('')}</div><details><summary>我有具体想法（可选）</summary><textarea name="goal" maxlength="1000" rows="2" placeholder="例如：让工蜂负责北坡巡视；把玉佩交给内门弟子。留空让AI推荐。"></textarea></details>${btn('terminal-draft','AI 帮我拟好安排','wjwk-primary',!all.length)}</form>`);this.terminalSubjectVisibility(request.kind);
  }
  showTerminalPreview(draft,power){const o=draft.order;
    this.dialog(`${power.name} · 确认安排`,`<form data-terminal-dialog><h3>${esc(o.title)}</h3><p><strong>${esc(o.subjects.map(r=>r.name).join('、'))}</strong> → ${esc(o.target)}</p><p>${esc(o.task)}</p><p class="wjwk-muted">确认后保存并带入下一轮正文。</p>${draft.rolePlan?`<label class="wjwk-checkbox"><input type="checkbox" name="syncVariables" value="yes" checked>同时同步角色中的安排字段</label><dl>${draft.rolePlan.changes.map(c=>`<div><dt>${esc(c.path)}</dt><dd>${esc(c.before)} → ${esc(c.after)}</dd></div>`).join('')}</dl>`:`<small>${draft.variableWarning?'变量预览未通过：'+esc(draft.variableWarning)+'。本次仅保存安排并带入正文。':'未匹配到可写角色变量，本次仅保存安排并带入正文。'}</small>`}<details><summary>规则依据</summary><blockquote>${esc(o.ruleQuote)}</blockquote></details>${btn('terminal-confirm','确认安排，交给下一轮正文','wjwk-primary')}</form>`);
  }
  archiveRangeVisibility(mode) {
    for(const field of this.modal.querySelectorAll('[data-archive-range-fields]')){field.hidden=field.dataset.archiveRangeFields!==mode;field.disabled=field.hidden;}
  }
  automaticArchiveControls(power, blocked, mode) {
    const config=normalizeArchiveAuto(power.archiveAuto), latest=Math.max(-1,...(power.archiveReviewed||[]).map(a=>a.index));
    const status=this.view?.pendingArchiveReview?.powerId===power.id?'等待你确认':this.view?.archiveAutoStatus?.[power.id] || (power.autoArchiveSave||power.autoArchiveReview?'等待新正文':Object.values(worldSchedules(power)).some(s=>s.config.enabled)?'按剧情时间等待触发':'未开启');
    const enabled=power.autoArchiveSave||power.autoArchiveReview||Object.values(worldSchedules(power)).some(s=>s.config.enabled);
    return `<div class="wjwk-auto-controls"><header><strong>自动更新</strong><small role="status">${esc(status)}${latest>=0?' · 已核对至第 '+(latest+1)+' 层':''}${config.combine?' · 已合并':''}</small></header><div class="wjwk-auto-actions">${btn('player-auto-save',enabled?'关闭自动更新':'开启自动更新',enabled?'wjwk-secondary':'wjwk-primary',blocked||!power.active||(!enabled&&mode==='off'))}${btn('archive-range','更新设置','wjwk-secondary',blocked)}${power.archiveUndo?btn('archive-undo','撤销上次','wjwk-link',blocked):''}</div></div>`;
  }
  showTaishiRelation(power){
    const all=Object.values(power.archives||{}),worlds=all.filter(r=>r.specific?.recordId==='world'&&r.status!=='ended'),people=all.filter(r=>['companion','organization'].includes(r.specific?.recordId));
    const options=rows=>'<option value="">请选择</option>'+rows.map(r=>`<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('');
    this.dialog('指定人物与势力关系',`<form data-taishi-relation><p data-wjwk-help>手动指定人物或势力之间的关系。</p><label>所属世界<select name="world_id" required>${options(worlds)}</select></label><label>关系主体<select name="subject_id" required>${options(people)}</select></label><label>关系对象<select name="target_id" required>${options(people)}</select></label><label>方向<select name="direction"><option>单向</option><option>双向</option></select></label><label>当前关系状态<input name="state" required maxlength="1000" placeholder="例如：合作、戒备、外交中立"></label><label>变化原因<textarea name="cause" required maxlength="2000"></textarea></label><label>来源事件说明<textarea name="evidence" required maxlength="2000" placeholder="填写已发生事件，或注明是玩家设定"></textarea></label><label>关联已有事件（可选）<select name="event_id">${options(all.filter(r=>r.specific?.recordId==='event'))}</select></label><label class="wjwk-checkbox"><input name="protectRelations" type="checkbox" checked>保护此关系，禁止AI覆盖</label><small>同向且双方相同时会更新原记录。</small>${btn('taishi-relation-save','保存关系','wjwk-primary')}</form>`);
  }
  showArchiveBatch(power,length){
    const p=power.archiveBatch,r=p?.range||power.archiveReadRange||{mode:'recent',recent:24,from:1,to:null},done=p&&p.cursor===p.parts.length;
    const next=p?.parts[p.cursor];
    this.dialog(`${power.name} · 手动分批整理`,`<section data-archive-batch>${p?`<h3>${done?'全部批次已保存':`已保存 ${p.cursor}/${p.parts.length} 批`}</h3>${next?`<p>下一批：第 ${next[0].index+1}—${next.at(-1).index+1} 层 · ${next.reduce((n,s)=>n+s.length-s.offset,0)} 字符${next.some(s=>s.offset)?'（长楼层续段）':''}</p><div class="wjwk-toolbar">${btn('archive-batch-run','整理下一批并预览','wjwk-primary')}${btn('archive-batch-continuous','连续整理并保存（消耗API）','wjwk-secondary')}</div>`:''}${btn('archive-batch-clear','结束此批次计划','wjwk-link')}<p class="wjwk-muted">连续整理遇失败或待确认项时暂停，刷新后可继续。</p>`:''}<details ${!p?'open':''}><summary>${p?'重新划分范围':'选择读取范围与每批大小'}</summary><form><p>共 ${length} 层（含用户消息，仅整理角色正文）。重新划分不会删除已有档案。</p><label>读取方式<select name="mode" data-archive-range-mode><option value="recent" ${r.mode==='recent'?'selected':''}>最近N层</option><option value="range" ${r.mode==='range'?'selected':''}>指定起止层</option></select></label><fieldset data-archive-range-fields="recent"><label>最近多少层<input name="recent" type="number" min="1" max="10000" value="${r.recent}" required></label></fieldset><fieldset data-archive-range-fields="range"><label>开始楼层<input name="from" type="number" min="1" max="1000000" value="${r.from||1}" required></label><label>结束楼层（留空至当前最新）<input name="to" type="number" min="1" max="1000000" value="${r.to??''}"></label></fieldset><label>每批最多角色正文数<input name="floors" type="number" min="1" max="12" required value="${p?.floors||3}"></label><label>每批正文字符上限<input name="characters" type="number" min="4000" max="40000" required value="${p?.characters||18000}"></label><small>超长楼层会自动分段，请为规则与已有档案预留上下文空间。</small>${btn('archive-batch-create','划分批次','wjwk-primary')}</form></details></section>`);this.archiveRangeVisibility(r.mode);
  }
  showArchiveRange(power, length, manualOnly=false) {
    const r=power.archiveReadRange||{mode:'recent',recent:24,from:1,to:null},auto=normalizeArchiveAuto(power.archiveAuto);
    const rangeFields=`<p>当前共 ${length} 层（含用户消息，仅读取角色正文）。</p><label>读取方式<select name="mode" data-archive-range-mode><option value="recent" ${r.mode==='recent'?'selected':''}>最近N层，随正文增长</option><option value="range" ${r.mode==='range'?'selected':''}>指定起止楼层</option></select></label><fieldset data-archive-range-fields="recent"><label>最近多少层<input type="number" name="recent" min="1" max="10000" required value="${r.recent}"></label></fieldset><fieldset data-archive-range-fields="range"><label>开始楼层<input type="number" name="from" min="1" max="1000000" required value="${r.from}"></label><label>结束楼层（留空跟随最新正文）<input type="number" name="to" min="1" max="1000000" value="${r.to??''}"></label></fieldset><div class="wjwk-toolbar">${btn('archive-batch',power.archiveBatch&&power.archiveBatch.cursor<power.archiveBatch.parts.length?'继续分批整理':'长历史分批整理','wjwk-link')}</div>`;
    const autoFields=manualOnly?'':`<h3>自动更新</h3><p data-wjwk-help>开启后，回复完成会自动整理并保存。</p><label>每几条角色回复更新一次<input type="number" name="every" min="1" max="12" required value="${auto.every}"></label><label>参考多少条前文<input type="number" name="context" min="0" max="80" required value="${auto.context}"></label><small>参考前文仅用于理解上下文，不重复记档。</small>${isTaishi(power)?'':`<label class="wjwk-checkbox"><input type="checkbox" name="combine" ${auto.combine?'checked':''}>与其他词条合并更新</label><small>更新间隔相同、待整理正文一致且开启自动保存的词条可共用请求。</small>`}`;
    const tagFilter=r.tagFilter, tagMode=tagFilter?.mode||'all';
    const tags=`<section class="wjwk-form-section"><h3>正文标签</h3><p class="wjwk-muted">一对标签像一个盒子：&lt;summary&gt;内容&lt;/summary&gt;。填 summary 就能跳过这一块；如果剧情都在 &lt;story&gt; 里，就选「只读指定标签」并填 story。不知道填什么，选「按原样读取」。</p><label>标签读取方式<select name="tagMode">${[['all','按原样读取'],['skip','跳过指定标签'],['only','只读指定标签']].map(([value,label])=>'<option value="'+value+'"'+(value===tagMode?' selected':'')+'>'+label+'</option>').join('')}</select></label><label>标签名<input name="tagNames" value="${esc(tagFilter?.tags.join(', ')||'')}" placeholder="例如 summary, ooc" maxlength="2000" autocomplete="off"></label><small>多个标签用逗号隔开。对当前词条的手动和自动整理生效，分批整理在划分时采用此设置。武库状态与结算会保留。</small><div class="wjwk-toolbar">${btn('archive-tag-preview','预览读取内容','wjwk-secondary')}</div><div data-archive-tag-preview aria-live="polite"></div></section>`;
    const merging=`<section class="wjwk-form-section"><h3>多楼层合并请求</h3><label>每次合并几条角色回复<input type="number" min="1" max="12" name="mergeCount" required value="${r.mergeCount??3}"></label><label>合并正文字符上限<input type="number" min="4000" max="40000" name="mergeChars" required value="${r.mergeChars??18000}"></label><p>手动整理和自动更新共用。填 1 就逐条整理。比如每 6 条更新、每次合并 3 条，通常发 2 次请求。长回复单独发送，历史补录按每批内的回复合并。太始天多模型手动协作和待结算任务沿用独立流程。</p></section>`;
    const fields=manualOnly?rangeFields:`${autoFields}<details><summary>手动整理的读取范围</summary>${rangeFields}</details>`;
    this.dialog(`${power.name} · ${manualOnly?'整理成果读取范围':'更新设置'}`,`<form>${merging}${fields}${tags}${btn('save-archive-range',manualOnly?'保存读取范围':'保存更新设置','wjwk-primary')}</form>`);
    this.archiveRangeVisibility(r.mode);
  }
  showArchiveTagPreview(samples) {
    const panel=this.modal.querySelector('[data-archive-tag-preview]');
    if(!panel)return;
    panel.innerHTML=samples.length
      ? '<p class="wjwk-muted">所选范围内最近 '+samples.length+' 条角色回复 · 预览不会调用 API</p>'+samples.map(row=>
        '<details open><summary>第 '+row.floor+' 层 · '+row.before+' → '+row.after+' 字符</summary>'+
        (row.after?'<pre class="wjwk-full-rule">'+esc(row.excerpt)+'</pre>'+(row.after>row.excerpt.length?'<small>仅显示前 3000 字符。</small>':''):'<p>这层没有符合设置的内容。</p>')+'</details>').join('')
      : '<p>所选范围没有可预览的角色回复。</p>';
  }
  showArchiveTools(power) {
    this.dialog(`${power.name} · 纠错与补充`, `<div data-archive-tool-dialog><form><h3>哪里不对？说一句即可纠错</h3><textarea name="note" required minlength="6" maxlength="1500" rows="3" placeholder="例如：这两个是同一个对象，保留当前名字；或者：这个项目只是计划，还没有完成。"></textarea>${btn('archive-correct-draft','AI 拟好纠错，先看预览','wjwk-primary')}</form><details><summary>口述补充遗漏内容</summary><form><textarea name="playerNote" rows="2" maxlength="4000" placeholder="说说已经发生的变化，或准备做的计划……"></textarea>${btn('player-supplement','整理补充内容','wjwk-secondary')}</form></details><details><summary>生成阶段成长回顾</summary><p data-wjwk-help>按当前读取范围汇总已保存的成长记录。</p>${btn('archive-recap','生成阶段回顾','wjwk-secondary')}</details></div>`);
  }
  showArchiveMergePicker(power,keepId='',removeId='') {
    const options=selected=>Object.values(power.archives||{}).map(r=>`<option value="${esc(r.id)}" ${r.id===selected?'selected':''}>${esc(r.name)} · ${esc(r.specific?.label||ARCHIVE_TYPES[r.type])} · ${esc(ARCHIVE_STATUS[r.status])} · ${esc(r.id.slice(-8))}</option>`).join('');
    this.dialog(`${power.name} · 合并重复档案`,`<form data-archive-tool-dialog><p>选择同一对象的两份记录，核对要保留的内容。</p><label>保留名称与编号<select name="keepId" required><option value="">请选择</option>${options(keepId)}</select></label><label>并入的另一份档案<select name="removeId" required><option value="">请选择</option>${options(removeId)}</select></label><p>合并后保留两份历史，可撤销。</p>${btn('archive-merge-compare','核对两份档案','wjwk-primary')}</form>`);
  }
  showArchiveMergeComparison(pair,power) {
    const facts=r=>`<h3>${esc(r.name)} · ${esc(r.id.slice(-8))}</h3><p>${esc(ARCHIVE_STATUS[r.status])}</p><dl>${[['fields',ARCHIVE_FIELDS[r.type]],['specific',r.specific?.labels||{}]].flatMap(([section,labels])=>Object.entries(labels).filter(([k])=> (section==='fields'?r.fields:r.specific.fields)?.[k]).map(([k,label])=>`<div><dt>${esc(label)}</dt><dd>${esc((section==='fields'?r.fields:r.specific.fields)[k])}</dd></div>`)).join('')}</dl><details><summary>来源依据</summary><blockquote>${esc(r.source?.quote||r.source?.note||'未记录引文')}</blockquote></details>`;
    this.dialog(`${power.name} · 核对合并内容`,`<form data-archive-tool-dialog><p>将「${esc(pair.remove.name)}」并入「${esc(pair.keep.name)}」。空白字段自动补入另一份已有内容。</p><div class="wjwk-merge-pair"><article>${facts(pair.keep)}</article><article>${facts(pair.remove)}</article></div>${pair.conflicts.map((c,i)=>`<label>${esc(c.label)} · 内容不同<select name="merge-choice:${i}" required><option value="">请选择保留哪一份</option><option value="left">保留第一份档案内容</option><option value="right">保留第二份档案内容</option></select></label><p>第一份：${esc(c.section==='status'?ARCHIVE_STATUS[c.left]:c.left)}</p><p>第二份：${esc(c.section==='status'?ARCHIVE_STATUS[c.right]:c.right)}</p>`).join('')||'<p>没有字段冲突，请确认它们指向同一个对象。</p>'}${btn('archive-merge-preview','生成合并预览','wjwk-primary')}</form>`);
  }
  showArchiveCorrection(draft,power) {
    const {updates,merges,message}=draft.proposal;
    this.dialog(`${power.name} · 确认纠错`, `<div data-archive-tool-dialog><p>${esc(draft.note)}</p><p class="wjwk-muted">仅修改档案，不影响正文、余额与角色变量。</p>${updates.map(u=>`<article class="wjwk-receipt"><h3>${esc(u.before.name)}${u.name!==u.before.name?' → '+esc(u.name):''}</h3>${this.archiveDiff({before:u.before,patch:u.fields,specific:u.specific,type:u.before.type,status:u.status})}</article>`).join('')}${merges.map(m=>`<article class="wjwk-receipt"><h3>合并：${esc(m.duplicate.name)} → ${esc(m.before.name)}</h3><p>保留编号 ${esc(m.keepId.slice(-8))} · 并入编号 ${esc(m.removeId.slice(-8))}</p><p data-wjwk-help>保留两个对象的历史和来源，今后统计为同一个对象。</p>${this.archiveDiff({before:m.before,patch:m.fields,specific:m.specific,type:m.before.type,status:m.status})}<h4>合并后保留的内容</h4><dl>${[[m.fields,ARCHIVE_FIELDS[m.before.type]],[m.specific?.fields||{},m.specific?.labels||{}]].flatMap(([fields,labels])=>Object.entries(fields).filter(([,v])=>v).map(([k,v])=>`<div><dt>${esc(labels[k]||k)}</dt><dd>${esc(v)}</dd></div>`)).join('')}</dl><details><summary>被合并对象的原情况</summary><dl>${Object.entries(m.duplicate.fields).filter(([,v])=>v).map(([k,v])=>`<div><dt>${esc(ARCHIVE_FIELDS[m.before.type][k])}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></details></article>`).join('')}${message?`<p>${esc(message)}</p>`:''}${updates.length+merges.length?btn('archive-correct-apply','确认保存（可撤销）','wjwk-primary'):empty('没有可保存的修改，可关闭后补充更明确的说明。')}</div>`);
  }
  showArchiveUndo(j,power) {
    const rows=j.entries.filter(e=>e.kind==='archives');
    this.dialog(`${power.name} · 撤销${j.label}`, `<div data-archive-tool-dialog><p>恢复 ${esc(new Date(j.at).toLocaleString())} 这次操作之前的记录。</p>${rows.map(e=>`<article class="wjwk-receipt"><h3>${esc(power.archives[e.id]?.name||e.before?.name||e.id)}</h3><p>${e.before?power.archives[e.id]?'恢复之前的内容与历史':'恢复被合并或移除的原档案':'移除本次新建档案'}</p>${e.before?`<h4>撤销后恢复的内容</h4>${this.archiveSnapshot(e.before)}`:''}</article>`).join('')}<p data-wjwk-help>恢复本次整理前的档案与进度，不影响正文与余额。</p>${btn('archive-undo-confirm','确认撤销这一次','wjwk-primary')}</div>`);
  }
  archiveSnapshot(r){
    return `<div data-archive-snapshot><p>${esc(ARCHIVE_STATUS[r.status]||r.status)}</p><dl>${[[r.fields||{},ARCHIVE_FIELDS[r.type]||{}],[r.specific?.fields||{},r.specific?.labels||{}]].flatMap(([fields,labels])=>Object.entries(fields).filter(([,v])=>v).map(([k,v])=>`<div><dt>${esc(labels[k]||k)}</dt><dd>${esc(v)}</dd></div>`)).join('')||'<p>尚无详细字段</p>'}</dl></div>`;
  }

  showArchiveRecap(power,evidence,points) {
    this.dialog(`${power.name} · 阶段回顾`, `<div data-archive-tool-dialog><p class="wjwk-muted">第 ${evidence.from}—${evidence.to} 层共 ${evidence.items.length} 条发展记录。</p>${points.map(p=>`<article class="wjwk-receipt"><p>${esc(p.text)}</p><details><summary>查看出处</summary>${p.refs.map(e=>`<p><strong>${esc(e.name)}</strong> · ${esc(ARCHIVE_STATUS[e.status])} · 第 ${e.floor} 层${e.sourceType==='manual'?'附近的玩家确认记录':''}</p><blockquote>${esc(e.quote)}</blockquote>${e.changes.map(c=>`<p>${esc(c.label)}：${esc(c.before||'未登记')} → ${esc(c.value||'清空')}</p>`).join('')}`).join('')}</details></article>`).join('')||empty('本范围没有适合总结的变化。')}</div>`);
  }
  syncSummary(power, pending) {
    const summary = archiveSyncSummary(power, pending);
    if (!summary.tables.length && !summary.accepted && !summary.failed) return '';
    const main = summary.main.created || summary.main.updated
      ? `主状态栏：${summary.main.created ? `新建 ${summary.main.created}` : ''}${summary.main.created && summary.main.updated ? ' · ' : ''}${summary.main.updated ? `更新 ${summary.main.updated}` : ''}`
      : builtinStatusbar(power) ? '主状态栏：本批未更新' : '主状态栏：本词条无独立状态栏';
    const counts = `子表：新建 ${summary.tableCreated} · 更新 ${summary.tableUpdated}${summary.other.created||summary.other.updated?` · 其他档案：新建 ${summary.other.created} / 更新 ${summary.other.updated}`:""}${summary.baseCreated ? ` · 其中基础记录 ${summary.baseCreated}` : ''}`;
    const rows = summary.tables.map(table => `<li><strong>${esc(table.label)}</strong><span>${table.created || table.updated ? `新建 ${table.created} · 更新 ${table.updated}` : table.unchanged ? `已核对，${table.unchanged} 项内容无变化` : table.failed ? '返回内容未通过校验' : '未返回可核对内容'}${table.failed?` · ${table.failed} 项待处理`:''}${table.pending ? ` · 待补全 ${table.pending}` : ''}</span></li>`).join('');
    const pendingButton = summary.pending ? btn('archive-library', `查看待补全 ${summary.pending} 条${summary.retiredPending?'（含旧档 '+summary.retiredPending+' 条）':''}`, 'wjwk-link', false, 'data-pending="1"') : '';
    return `<section class="wjwk-sync-summary" aria-label="本次同步摘要"><header><h3>本次同步摘要</h3><small>本批更新 · 待确认保存</small></header><p><span>${esc(main)}</span><span>${esc(counts)}</span></p><p>可接受 ${summary.accepted} 项 · 其中内容无变化 ${summary.unchanged} 项 · 待处理 ${summary.failed} 项${summary.ignored?` · 已跳过旧快照或其他词条 ${summary.ignored} 项`:""}</p><p class="wjwk-muted">未列出的栏目可能本轮未涉及，可结合正文核对。</p>${rows ? summary.tables.length > 4 ? `<details><summary>启用子表 ${summary.tables.length} 类 · 展开查看</summary><ul>${rows}</ul></details>` : `<ul>${rows}</ul>` : ''}${summary.pending && !summary.changed ? `<p class="wjwk-muted">没有新候选；已有 ${summary.pending} 条基础记录可以补明细。</p>` : ''}${pendingButton}</section>`;
  }
  showArchiveReview(pending, power, chat) {
    this.archiveReviewView = { pending, power, chat };
    if(isTaishi(power)&&this.taishiDialogsSuspended?.(power.id))return;
    const summaryHTML = this.syncSummary(power, pending);
    const wrappedSummary = summaryHTML ? `<details class="wjwk-help" ${pending.issues?.length || !pending.changes.length ? 'open' : ''}><summary>查看本次同步摘要</summary>${summaryHTML}</details>` : '';
    this.dialog(`${power.name} · 档案变化`, `<form>${wrappedSummary}${pending.message?`<p role="status">${esc(pending.message)}</p>`:''}${pending.manualBatch?`<p role="status">手动分批整理 · 第 ${pending.manualBatch.cursor+1} 批，全部确认后推进批次进度。</p>`:''}${pending.data?.workflowState?this.taishiWorkflowReview(pending):''}${pending.taishiBuild?`<p role="status">世界书第 ${pending.taishiBuild.next+1}/${pending.taishiBuild.total} 批，确认后进入下一批。</p>`:''}${pending.taishiEvolution?'<p role="status">所选世界的发展草案，确认后采用并推进历时。</p>':''}${pending.taishiDraft?'<p role="status">建档草案：选择要采用的设定，确认后保存。</p>':''}${pending.issues?.length?`<section role="status"><p>${pending.issues.length} 项未通过校验，有效更新仍可先接受。</p>${!pending.taishiEvolution&&!pending.taishiDraft&&!pending.taishiTimeEvent&&!pending.taishiScheduleEvent&&(pending.data?.rawFailures?.length||pending.issues.some(i=>(i.kind==='成果'||i.diagnostic?.stage==='reference_validation')&&Number.isSafeInteger(i.index)&&pending.data?.changes?.[i.index]))?btn('repair-archive-ai','修复未通过项（消耗 API）','wjwk-primary'):''}<details><summary>查看未通过的条目（${pending.issues.length}）</summary>${pending.issues.map((i,index)=>`<p>${esc(i.name)}：${esc(i.reason)}</p>${i.archiveTargets?.options?.length?`<label>选择要更新的原档案<select data-ambiguous-target="${index}"><option value="">请选择目标</option>${i.archiveTargets.options.map(o=>`<option value="${esc(o.id)}">${esc(o.name)} · ${esc(ARCHIVE_STATUS[o.status]||o.status)}${o.summary?' · '+esc(o.summary):''} · 编号 ${esc(String(o.id).slice(-8))}</option>`).join('')}</select></label><button type="button" data-action="choose-archive-target" data-index="${index}">用所选目标重新核对</button>`:''}${i.repairable?repairIssueFormHTML(i,index,esc):''}${i.conflicts?.length?`<details><summary>选择冲突字段</summary>${i.conflicts.map((c,j)=>`<label>${esc(c.label)}<select name="conflict:${index}:${j}"><option value="">请选择保留内容</option><option value="left">保留内容一</option><option value="right">保留内容二</option><option value="custom">手动填写</option></select></label><p>内容一：${esc(c.left)}</p><p>内容二：${esc(c.right)}</p><label>手动修正内容<textarea name="conflict-text:${index}:${j}" maxlength="4000"></textarea></label>`).join('')}${btn('repair-archive-conflict','校验修正并返回预览','wjwk-secondary',false,`data-index="${index}"`)}</details>`:''}`).join('')}</details>${pending.setupReferences&&pending.issues.some(i=>i.diagnostic?.stage==='reference_validation'||/原文$/.test(i.kind))?btn('retry-archive-references','重新关联本批同名词条','wjwk-secondary'):''}</section>`:''}${pending.guide ? `<section><h3>这个金手指能做什么</h3><p>${esc(pending.guide.summary)}</p>${pending.guide.abilities.map(a => `<p><strong>${esc(a.name)}</strong> · ${esc(a.description)}</p>`).join('')}</section>` : ''}${pending.setupReferences?'<p role="status">世界书设定底稿：选择要采用的内容，确认后保存。</p>':''}${pending.changes.length>REVIEW_SEGMENT_SIZE?`<p role="status">共 ${pending.changes.length} 项，分为 ${Math.ceil(pending.changes.length/REVIEW_SEGMENT_SIZE)} 段核对。</p>`:''}${pending.changes.map((c, i) => `${pending.changes.length>REVIEW_SEGMENT_SIZE&&i%REVIEW_SEGMENT_SIZE===0?`<details class="wjwk-local-segment" ${i===0?'open':''}><summary>第 ${Math.floor(i/REVIEW_SEGMENT_SIZE)+1} 段 · ${Math.min(REVIEW_SEGMENT_SIZE,pending.changes.length-i)} 项</summary>`:''}<article class="wjwk-receipt"><label class="wjwk-checkbox"><input type="checkbox" name="archive-change" value="${i}" checked><strong>${esc(c.name)} · ${esc(isMmlc(power) ? MMLC_MODULES.find(m => m.id === c.module)?.title || '待分类' : c.specific?.label||ARCHIVE_TYPES[c.type])}</strong></label>${c.recovery ? '<p class="wjwk-muted">原来源已变化，确认后将按当前正文更新并保留历史。</p>' : ''}<div data-archive-diff="${i}">${this.archiveDiff(c)}</div>${canEditArchiveCandidate(pending,power,c)?archiveCandidateEditorHTML(c,i,esc):''}<details><summary>归属与原文依据</summary><label>保存到<select name="target:${i}" data-archive-target="${i}">${c.recovery ? '' : '<option value="">新建对象</option>'}${Object.values(power.archives || {}).filter(r => r.type === c.type && (archiveCurrent(r, chat) || c.recovery && r.id === c.id)).map(r => `<option value="${esc(r.id)}" ${r.id === c.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label><p>${c.source.type === 'story' ? `第${c.source.anchor.index + 1}条消息／回复${c.source.anchor.swipeId + 1}` : '玩家补充'}</p><blockquote>${esc(c.source.quote)}</blockquote><p>${esc(c.source.ruleQuote)}</p></details></article>${pending.changes.length>REVIEW_SEGMENT_SIZE&&((i+1)%REVIEW_SEGMENT_SIZE===0||i===pending.changes.length-1)?'</details>':''}`).join('') || empty(pending.readOnly?'本次没有可接受更新。':'本批没有新的档案变化，确认后标记为已核对。')}${(pending.terminalResults||[]).length?`<h3>安排进展</h3>${pending.terminalResults.map((c,i)=>`<article class="wjwk-receipt"><label class="wjwk-checkbox"><input type="checkbox" name="terminal-result" value="${i}" checked><strong>${esc(c.title)} · ${esc(TERMINAL_PROGRESS[c.progress.status])}</strong></label><p>${esc(c.progress.summary)}</p><details><summary>正文证据 · 第 ${c.progress.anchor.index+1} 层</summary><blockquote>${esc(c.progress.quote)}</blockquote></details></article>`).join('')}`:''}${(pending.creationResults||[]).length?`<h3>拟定内容的实际进展</h3>${pending.creationResults.map((c,i)=>`<article class="wjwk-receipt"><label class="wjwk-checkbox"><input type="checkbox" name="creation-result" value="${i}" checked><strong>${esc(c.title)} · ${esc(CREATION_PROGRESS[c.progress.status])}</strong></label><p>${esc(c.progress.summary)}</p><details><summary>正文依据 · 第 ${c.progress.anchor.index+1} 层</summary><blockquote>${esc(c.progress.quote)}</blockquote></details></article>`).join('')}`:''}${pending.floorReviews?.length?`<details><summary>逐层核对详情（${pending.floorReviews.filter(r=>r.status==='reviewed').length}/${pending.floorReviews.length} 层）</summary>${pending.floorReviews.map(r=>`<p>第 ${r.floor} 层 · ${r.accepted} 项 · ${r.status==='reviewed'?'已核对':'待重查'}${r.reason?` · ${esc(r.reason)}`:''}</p>`).join('')}</details>`:''}<div class="wjwk-toolbar">${pending.readOnly?'':btn('apply-archive-review', pending.changes.length || pending.terminalResults?.length || pending.creationResults?.length ? '接受这些更新' : pending.guide ? '保存玩法说明' : '确认本批无变化', 'wjwk-primary')}${pending.data?.workflowState?'':btn('taishi-workflow-discard','放弃本轮候选','wjwk-link')}</div></form>`);
  }
  archiveDiff(c) {
    const specific=c.specific?{...c.specific,fields:{...c.specific.fields}}:null;
    for(const link of c.pendingLinks||[])if(link.workflow&&link.field&&specific)specific.fields[link.field]=link.name+'（待一并保存）';
    const before = c.before, after = c.recovery ? { ...c.patch } : { ...before?.fields, ...c.patch };
    const rows = Object.keys(after).filter(k => !before || before.fields[k] !== after[k]);
    const conflict = before && (rows.some(k => before.fields[k]) || before.status !== c.status);
    return `${(c.pendingLinks||[]).map(link=>`<p>${link.workflow?'关联变化':'关联组织'}：${esc(link.name)}（须一并接受）</p>`).join('')}${conflict ? '<p class="wjwk-muted">已有情况将按下方差异更新；未提及的内容保留。</p>' : ''}<p>${before ? `更新：${esc(before.name)}` : '新建对象'} · ${before ? esc(archiveStatus(before)) + ' → ' : ''}${esc(archiveStatus(c))}</p><dl>${rows.map(k => `<div><dt>${esc(ARCHIVE_FIELDS[c.type][k])}</dt><dd>${esc(before?.fields[k] || '未登记')} → ${esc(after[k] || '清空')}</dd></div>`).join('')}</dl>${specificDiff(before?.specific,specific).length?`<dl>${specificDiff(before?.specific,specific).map(f=>f.id==='source_profile'?`<div><dt>${esc(f.label)}</dt><dd><details><summary>原文片段变更 · 展开核对</summary><pre class="wjwk-full-rule">${esc(f.value)}</pre></details></dd></div>`:`<div><dt>${esc(f.label)}</dt><dd>${esc(f.before||'未登记')} → ${esc(f.value||'清空')}</dd></div>`).join('')}</dl>`:''}${before && !c.recovery ? '<small>未列出的字段保留。</small>' : ''}<details><summary>保存后完整内容</summary>${this.archiveSnapshot({type:c.type,status:c.status,fields:after,specific})}</details>`;
  }
  updateArchiveDiff(index, target) {
    const v = this.archiveReviewView, row = this.modal.querySelector(`[data-archive-diff="${index}"]`);
    if (row && v) { try { row.innerHTML = this.archiveDiff(archiveChangeTarget(v.pending.changes[index], v.power, target || null, v.chat)); } catch (e) { row.textContent = e.message; } }
  }
  showMemory(power, config, plan, chat, state = this.view?.state, focusOrderId = null, diagnostic = null) {
    const orders=(state?.terminalOrders||[]).filter(o=>o.powerId===power.id&&o.status==='presented');
    const options=(id)=>[['','自动选择'],['exclude','从不发送'],['next','仅发送一次'],['pinned','每次都发送']].map(([mode,label])=>`<option value="${mode}" ${(config.selections[id]?.mode||'')===mode?'selected':''}>${label}</option>`).join('');
    const archiveRows=Object.values(power.archives||{}).map(r=>`<label>${esc(r.name)}${archiveCurrent(r,chat)?'':' · 来源待核对（暂不发送）'}<select name="memory:${esc(r.id)}">${options(archiveIdentity(power,r))}</select></label>`).join('');
    const orderRow=o=>`<label>${esc(o.title)} · ${esc(o.progress?TERMINAL_PROGRESS[o.progress.status]:'待结果')}${terminalMemoryCurrent(o,chat)?'':' · 来源待核对（暂不发送）'}<select name="terminal-memory:${esc(o.id)}">${options(terminalMemoryIdentity(o))}</select></label>`;
    const focused=orders.find(o=>o.id===focusOrderId),explanation='<small>将安排的最新进展带入正文，供后续剧情接续。已完成或失败的安排默认停止发送。</small>';
    const choices=focused?`<h3>安排与进展</h3>${orderRow(focused)}${explanation}<details><summary>其他成果与安排</summary>${archiveRows}${orders.filter(o=>o.id!==focused.id).map(orderRow).join('')}</details>`:`${archiveRows||(!orders.length?empty('还没有已保存档案。先用“整理当前情况”整理已有剧情。'):'')}${orders.length?`<h3>安排与进展</h3>${orders.map(orderRow).join('')}${explanation}`:''}`;
    const channels=taishiMemorySettings(config);
    const channelControls=isTaishi(power)?`<section class="wjwk-memory-setting"><h3>太始天独立发送分区</h3>${Object.entries(channels).map(([id,c])=>`<label class="wjwk-checkbox"><input type="checkbox" name="taishi:${id}:auto" ${c.auto?'checked':''}>自动发送${TAISHI_MEMORY_CHANNELS[id].label}</label><label>${TAISHI_MEMORY_CHANNELS[id].label}字符预算<input type="number" name="taishi:${id}:budget" min="750" max="12000" required value="${c.budget}"></label>`).join('')}<small>世界与人物分别选择，各区最多16项。按提及对象带入相关档案；人物可连带所属世界概况，手动选择优先。</small></section>`:'';
    const modes={auto:'自动选择',next:'仅发送一次',pinned:'每次都发送'};
    const preview=plan.included.length?`<ul class="wjwk-memory-items">${plan.included.map(item=>`<li><span>${esc(item.name)}</span><small>${esc(item.channel==='world'?'世界 · ':item.channel==='people'?'人物 · ':'')}${esc(modes[item.mode]||item.mode)}</small></li>`).join('')}</ul>`:`<p class="wjwk-muted">${config.auto?'暂时没有可发送的档案。先整理并保存剧情成果；已有档案未出现时，展开下方原因查看。':'自动发送未开启，且本次没有有效的手动指定项。'}</p>`;
    this.dialog(`${power.name} · 正文记忆`, `<form data-memory-settings>
      ${channelControls}<section class="wjwk-memory-setting"><label class="wjwk-checkbox"><input type="checkbox" name="auto" ${config.auto ? 'checked' : ''}>自动把相关档案带入下一轮正文</label><small>仅对当前聊天生效，不额外调用 API。</small></section>
      <h3>下次预计带入 · ${plan.included.length} 项</h3>${preview}
      ${focusOrderId?choices:`<details><summary>指定置顶 / 排除条目</summary>${choices}</details>`}
      <div class="wjwk-toolbar">${btn('save-memory','保存设置','wjwk-primary')}${btn('preview-memory','刷新预览','wjwk-secondary')}</div>
      <details><summary>高级设置与发送诊断</summary>
        <label>正文记忆字符上限<input type="number" name="budget" min="750" max="12000" required value="${config.budget}"></label>
        <details><summary>查看拼接后的完整文字（${plan.packet.length} / ${plan.budget} 字）</summary><pre class="wjwk-full-rule">${esc(plan.packet || '本次没有可发送的内容。')}</pre></details>
        ${plan.omitted.length?`<details><summary>未带入条目（${plan.omitted.length}）</summary><ul>${plan.omitted.map(r=>`<li>${esc(r.name)}：${esc(r.reason)}</li>`).join('')}</ul></details>`:''}
        <details><summary>最近发送记录</summary>${this.memoryReport(diagnostic,this.view?.bridge!==false)}</details>
        ${state?.archiveMemory?.last?`<details><summary>上次发送原文</summary><pre class="wjwk-full-rule">${esc(state.archiveMemory.last.packet)}</pre></details>`:''}
      </details>
    </form>`);
  }
  setSchedulePreview(message){const node=this.modal.querySelector('[data-schedule-preview]');if(node)node.textContent=message;}
  showMmlcInitial(records){
    this.dialog('漫漫长路 · 初授建档',`<form data-mmlc-initial><p>适用于「凡人初授道基」的空档案。已有修为或自定义开局请直接整理剧情。</p><div class="wjwk-mmlc-initial-list">${records.map(r=>`<p><strong>${esc(r.name)}</strong><span>${esc(Object.values(r.details).join('；'))}</span></p>`).join('')}</div><label class="wjwk-checkbox"><input type="checkbox" name="confirm" required>我确认当前采用以上初授状态</label><small>直接建立初授基础档案。</small>${btn('mmlc-initial-save','确认建立基础档案','wjwk-primary')}</form>`);
  }
  showMmlcRulebook(){
    this.dialog('漫漫长路 · 内置完整规则书',`<section data-mmlc-rulebook><p>内置 ${esc(MMLC_RULEBOOK.snapshotDate)} 版规则书，共 ${MMLC_RULEBOOK.entries.length} 篇（${MMLC_RULEBOOK.entries.filter(e=>e.enabled).length} 篇启用）。查看原文不调用AI。</p><nav class="wjwk-brief-index" aria-label="规则书目录">${MMLC_RULEBOOK.entries.map(e=>`<button type="button" class="wjwk-link" data-action="mmlc-rule-chapter" data-id="${e.uid}">${esc(e.title)}</button>`).join('')}</nav>${MMLC_RULEBOOK.entries.map(e=>`<details data-mmlc-chapter="${e.uid}"><summary>${esc(e.title)}${e.enabled?'':' · 原文件停用'}</summary><pre class="wjwk-full-rule">${esc(e.content)}</pre></details>`).join('')}<small>启用模块后，正文会自动带入核心规则与相关章节（最多 4200 字）；拟定方案时按目标选取相关章节（最多 16000 字）。</small></section>`);
  }
  openMmlcRuleChapter(id){const row=this.modal.querySelector(`[data-mmlc-chapter="${Number(id)}"]`);if(row){row.open=true;row.scrollIntoView({block:'start'});}}
  showRule(power) {
    const original=!isMmlc(power)&&primaryInjectionSource(power);
    const currentText=power.injectionPrimaryRules??original;
    const editor=original?`<form><label>金手指正文（${currentText.length} 字 · 可直接查看与手动修改）<textarea name="injectionRule" rows="18" maxlength="${Math.max(200000,original.length)}" required>${esc(currentText)}</textarea></label><p class="wjwk-muted">保存后从下次剧情生效，可随时还原为原文。</p><div class="wjwk-toolbar">${btn('save-injection-rule','保存修改','wjwk-primary',false,`data-id="${esc(power.id)}"`)}${power.injectionPrimaryRules?btn('reset-injection-rule','还原原文','wjwk-secondary',false,`data-id="${esc(power.id)}"`):''}</div></form>`:'';
    const hasExtra=Boolean(original&&power.rules&&power.rules.trim()!==original.trim());
    this.dialog(`${power.name} · 正文与规则`,editor?`${editor}${hasExtra?`<details><summary>查看完整接入正文（含附加规则）</summary><pre class="wjwk-full-rule">${esc(power.rules)}</pre></details>`:''}`:`<pre class="wjwk-full-rule">${esc(power.rules)}</pre>`,{size:'wide'});
  }
  showAdapter(power,library={schemaVersion:1,revision:0,configs:[]}) {
    const binding=power.adapterBinding,candidates=matchingAdapters(power,library).filter(c=>!binding||c.id===binding.config.id);
    this.dialog(`${power.name} · 词条适配配置`,`<p data-wjwk-help>导入一次即可在同账户的新聊天中自动匹配词条。</p><p class="wjwk-muted">适配包提供专属操作与统计字段，接入后自动生效。</p>${binding?`<p><strong>${esc(binding.config.name)} · ${esc(binding.config.version)}</strong></p><p>${adapterBindingCurrent(power)?'已关联，可在拟定方案中使用':'词条规则已变化，原适配须重新核对'}</p>`:'<p>当前未配置专属适配，使用通用功能。</p>'}${binding&&adapterBindingCurrent(power)&&!library.configs.some(c=>c.id===binding.config.id)?btn('adapter-share','供其他聊天复用','wjwk-secondary'):''}<p>账户适配库：${new Set(library.configs.map(c=>c.id)).size} 种适配。${candidates.length>1&&!binding?'有多个匹配方案，可在下方选择。':''}</p>${candidates.length?`<details><summary>可用适配${binding?'与更新':''}</summary>${candidates.map(c=>`<p><strong>${esc(c.name)} · ${esc(c.version)}</strong> <button type="button" data-action="adapter-library-use" data-id="${esc(c.id)}">查看${binding?.config.id===c.id?'与核对更新':''}</button></p>`).join('')}</details>`:''}<label>导入适配文件<input type="file" accept=".json,application/json" data-adapter-file></label><details><summary>作者接入信息</summary><p>原文指纹：<code>${primaryHash(power)}</code></p><p data-wjwk-help>按原文指纹自动匹配，不依赖文件名或显示名称。</p></details>`);
  }
  showAdapterPreview(power, preview) {
    const c=preview.config;
    this.dialog(`${power.name} · 适配预览`,`<p><strong>${esc(c.name)} · ${esc(c.version)}</strong></p><p>${esc(c.description)}</p><small>ID：${esc(c.id)} · ${({new:'首次接入',update:'更新原适配',recheck:'重新核对规则',unchanged:'已登记此版本'})[preview.mode]}</small><h3>适用操作</h3>${c.operations.map(o=>`<article><strong>${esc(o.label)} · ${esc(ADAPTER_OPERATIONS[o.kind])}</strong><p>${esc(o.instruction)}</p><details><summary>词条依据</summary><blockquote>${esc(o.ruleQuote)}</blockquote></details></article>`).join('')}<h3>长期统计结构</h3>${c.records.map(r=>`<article><strong>${esc(r.label)}</strong><p>${esc(r.description)}</p><ul>${r.fields.map(f=>`<li>${esc(f.label)}：${esc(f.description)}</li>`).join('')}</ul></article>`).join('')}<p class="wjwk-muted">保存后将关联当前词条，不影响其他已有聊天。</p>${btn('adapter-confirm',preview.mode==='unchanged'?'保存到适配库':'保存并关联','wjwk-primary')}`);
  }
  archiveJourneyRows(rows) {
    return rows.map(row=>{
      const source=row.source||{}, anchors=[source.anchor,...(source.anchors||[])].filter(Boolean);
      const floors=[...new Set(anchors.map(a=>a.index+1))];
      const status=row.previousStatus&&row.previousStatus!==row.status ? `${archiveStatus({type:row.type,status:row.previousStatus})} → ${archiveStatus(row)}` : archiveStatus(row);
      const moduleName=id=>MMLC_MODULES.find(m=>m.id===id)?.title||id||'未分类';
      return `<li><strong>${row.first?'首次登记':'更新'} · ${esc(row.name)}</strong><small>${esc(new Date(row.at).toLocaleString())} · ${esc(status)}</small>${!row.current?'<p class="wjwk-error">历史来源待核对，不作为当前事实</p>':''}${row.previousName&&row.previousName!==row.name?`<p>名称：${esc(row.previousName)} → ${esc(row.name)}</p>`:''}${row.previousModule!==undefined&&row.previousModule!==row.module?`<p>模块：${esc(moduleName(row.previousModule))} → ${esc(moduleName(row.module))}</p>`:''}<dl>${row.changes.map(f=>`<div><dt>${esc(f.label)}</dt><dd>${row.first?esc(f.value):`${esc(f.before||'未登记')} → ${esc(f.value||'已清空')}`}</dd></div>`).join('')}</dl><details><summary>${source.type==='story'?'正文依据':'玩家确认的补充'}${floors.length?' · 第'+floors.join('、')+'层':''}</summary><p>${esc(source.note)}</p>${source.quote?`<blockquote>${esc(source.quote)}</blockquote>`:''}</details></li>`;
    }).join('');
  }
  renderArchiveJourney(limit = 5) {
    const node=this.modal.querySelector('[data-archive-journey]'); if(!node||!this.journey)return;
    this.journeyLimit=limit;
    const {entries,rechecks}=this.journey, shown=entries.slice(0,limit);
    const open=node.querySelector?.('[data-journey-details]')?.open||false;
    node.innerHTML=`<details data-journey-details ${open?'open':''}><summary>发展记录 · ${entries.length} 次登记</summary><small>按保存时间倒序排列${rechecks?'（另有 '+rechecks+' 次来源核对）':''}。</small><ol>${this.archiveJourneyRows(shown)}</ol>${entries.length>limit?btn('archive-history-more',`查看更早记录（剩余${entries.length-limit}条）`,'wjwk-link'):''}</details>`;
  }
  showArchive(power, record = null, chat = [], state = this.view?.state || {}) {
    record=projectResourceStatus(power,record);
    const type = record?.type || archivePanel(power).defaultType;
    const editSpecific=(isTaishi(power)||tableForRecord(power,record))&&record?.specific?creationConfig(power)?.records.find(r=>r.id===record.specific.recordId)?.fields.filter(f=>f.id!=='time_state').map(f=>({id:f.id,label:f.label,value:record.specific.fields[f.id]||''}))||specificRows(record):specificRows(record);
    const form = `<form><label>类型<select name="type" data-archive-type ${record ? 'disabled' : ''}>${Object.entries(ARCHIVE_TYPES).map(([id, label]) => `<option value="${id}" ${type === id ? 'selected' : ''}>${label}</option>`).join('')}</select>${record ? `<input type="hidden" name="type" value="${type}">` : ''}</label><label>名称<input name="name" required maxlength="200" value="${esc(record?.name || '')}"></label><label>状态<select name="status">${Object.entries(ARCHIVE_STATUS).map(([id, label]) => `<option value="${id}" ${(record?.status || 'active') === id ? 'selected' : ''}>${label}</option>`).join('')}</select></label><div data-archive-fields></div>${record?.specific?editSpecific.filter(f=>f.id!=='source_profile').map(f=>archiveResource(power,record.specific.recordId,f.id)?`<p>${esc(f.label)}：${esc(f.value)}（只读，请从余额入口修改）</p>`:taishiFieldControl(power,record,f,esc,chat)).join(''):''}${isTaishi(power)&&record?.specific&&['companion','relation'].includes(record.specific.recordId)?`<label class="wjwk-checkbox"><input type="checkbox" name="protectRelations" ${power.taishiLocks?.[record.id]===undefined||power.taishiLocks[record.id].length?'checked':''}>保护这里填写的关系，禁止AI覆盖</label><small>勾选后 AI 整理不会覆盖此处的社交与关系字段。</small>`:''}<p class="wjwk-muted">未知字段留空即可。</p><label>核对依据<input name="note" maxlength="600" value="${esc(record?.source.note || '')}" placeholder="例如：已核对当前剧情中的育种成果"></label>${btn('save-archive', record ? '保存更新' : '保存档案', 'wjwk-primary')}</form>`;
    const current=record&&archiveContextCurrent(record,chat);
    const floors=record?[...new Set([record.source.anchor,...(record.source.anchors||[])].filter(Boolean).map(a=>a.index+1))]:[];
    const brief=record&&isTaishi(power)?taishiBrief(record,[...Object.entries(record.fields).filter(([,v])=>v).map(([id,value])=>({id,label:ARCHIVE_FIELDS[type][id]||id,value})),...specificRows(record)],esc):null;
    const overview=record?`<section class="wjwk-object-current" data-archive-current>${brief?'':`<h3>${esc(record.name)}</h3>`}<span class="wjwk-chip">${current?esc(archiveStatus(record)):'来源待核对'}</span>${!current?'<p class="wjwk-error">原来源已变化，暂不计入当前成果或正文记忆。</p>':''}${brief||`<dl>${Object.entries(archiveDisplayFields(record)).filter(([k,v])=>v&&!(k==='description'&&specificRows(record).length&&specificRows(record).every(f=>String(v).includes(f.value)))).map(([k,v])=>`<div><dt>${esc(ARCHIVE_FIELDS[type][k]||k)}</dt><dd>${esc(v)}</dd></div>`).join('')}${specificRows(record).map(f=>`<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl>`}<details><summary>当前核对依据${floors.length?' · 第'+floors.join('、')+'层':''}</summary><p>${esc(record.source.note)}</p>${record.source.quote?`<blockquote>${esc(record.source.quote)}</blockquote>`:''}</details></section><section class="wjwk-object-journey" data-archive-journey></section>`:'';
    const targets=record?Object.values(state?.powers||{}).filter(p=>p.active&&p.id!==power.id):[];
    const suggested=record?foreignArchiveOwner(record,power,state):null;
    const ownership=targets.length?`<details data-archive-ownership><summary>更正所属金手指</summary><form><p class="wjwk-muted">将此档案移至正确的金手指下；若目标已有同名档案则合并历史。</p><label>移动到<select name="targetPowerId" required><option value="">请选择</option>${targets.map(p=>`<option value="${esc(p.id)}" ${suggested?.id===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>${btn('move-archive','确认更正归属','wjwk-primary')}</form></details>`:'';
    const prior=record?.previousSpecific?`<details><summary>原分类统计（保留内容）</summary>${specificRows({specific:record.previousSpecific}).map(f=>`<p>${esc(f.label)}：${esc(f.value)}</p>`).join('')}</details>`:'';
    const backToLibrary=record&&this.libraryReturn?.powerId===power.id&&this.libraryReturn.chatKey===this.view?.chatKey?btn('archive-library-back','← 返回档案列表','wjwk-secondary'):'';
    this.dialog(isTaishi(power)&&record?({world:'世界简报',region:'地域简报',inhabitants:'文明简报',companion:'人物简报',organization:'势力简报',available:'成果简报',growth:'界主所得',event:'事件简报',development:'发展简报',relation:'关系简报',manifestation:'降界简报'}[record.specific?.recordId]||'档案简报'):`${power.name} · ${record?'对象详情':'添加档案'}`,backToLibrary+overview+(record&&isTaishi(power)?worldLinksHTML(power,record,chat,esc):'')+(record&&!isTaishi(power)?'<details data-ledger-boundary><summary>档案与余额结算</summary><p data-wjwk-help>余额与扣款请在「行动」和「记录」页查看，整理档案不会扣费。</p></details>':'')+(record&&isTaishi(power)&&record.specific?.recordId==='companion'?`<details><summary>补充人物设定</summary><p data-wjwk-help>可从世界书选择相关词条补充人物设定，保留已有行动与进展。</p>${btn('taishi-setup','从世界书补充设定','wjwk-secondary')}</details>`:'')+(record&&isMmlc(power)&&current?`<section class="wjwk-mmlc-relations"><h3>关联成果</h3>${mmlcLinked(power,chat,record.id).map(r=>`<button type="button" data-action="open-archive" data-id="${esc(r.id)}" class="wjwk-link">${esc(r.name)} · ${esc(ARCHIVE_STATUS[r.status])}</button>`).join('')||'<p class="wjwk-muted">暂无关联成果。</p>'}</section>`:'')+(record?`${btn('archive-edit-open','手动修改内容','wjwk-secondary')}<details data-archive-edit><summary>编辑表单</summary>${form}</details>`:form)+prior+ownership);
    this.archiveFields(type, record?archiveDisplayFields(record):undefined);
    this.journey=record?archiveJourney(record,chat):null;
    if(record)this.renderArchiveJourney();
  }
  archiveFields(type, fields = {}) {
    const active = this.modal.querySelector('[name="status"] option[value="active"]');
    if (active) active.textContent = archiveStatus({ type, status: 'active' });
    const node = this.modal.querySelector('[data-archive-fields]');
    if (node) node.innerHTML = Object.entries(ARCHIVE_FIELDS[type] || {}).map(([key, label]) => `<label>${esc(label)}<textarea name="field:${key}" maxlength="4000" rows="2">${esc(fields[key] || '')}</textarea></label>`).join('');
  }
  showManualStory(action, chat, minimum) {
    this.manualStoryChat = chat;
    const sources = chat.flatMap((m, index) => index >= minimum && !m.is_user && !m.is_system && workflowText(m.mes ?? m.content ?? '') ? [{ index, m }] : []);
    this.dialog('手动确认正文承接', `<form><p>${esc(action.label)} · ${esc(action.intent)}</p><label>已有模型回复<select name="sourceIndex" data-manual-story-source>${sources.map(({ index, m }) => `<option value="${index}">第${index + 1}条消息 · 回复${(m.swipe_id ?? 0) + 1}</option>`).join('')}</select></label><details><summary>查看所选正文</summary><pre class="wjwk-full-rule" data-manual-story-body></pre></details><label>承接证据<textarea name="quote" required minlength="6" maxlength="6000" rows="5" placeholder="从所选正文逐字摘录实际承接这笔行动的段落"></textarea></label><p class="wjwk-muted">仅记录行动与该段正文的对应关系，不修改正文与账目。</p>${sources.length ? btn('save-manual-story', '确认此段正文已承接', 'wjwk-primary') : empty('尚无可选择的模型回复，请先完成正文。')}</form>`);
    this.manualStoryExcerpt(sources[0]?.index);
  }
  manualStoryExcerpt(index) {
    const node = this.modal.querySelector('[data-manual-story-body]');
    if (node) node.textContent = workflowText(this.manualStoryChat?.[Number(index)]?.mes ?? this.manualStoryChat?.[Number(index)]?.content ?? '');
  }
  showWorkflow(power, draft, chat) { this.dialog('剧情周期与模拟档案 · 玩家核对', workflowForm(power, draft, chat)); }
  showManagementReview(pending, state) {
    this.dialog('正文管理变化 · 请逐项核对', `<form><p>${esc(pending.message)}</p><p class="wjwk-muted">仅登记长期事实，不结算收益。确认后本批标记为已核对。</p>${pending.changes.length>REVIEW_SEGMENT_SIZE?`<p role="status">共 ${pending.changes.length} 项，分为 ${Math.ceil(pending.changes.length/REVIEW_SEGMENT_SIZE)} 段核对，确认时保存全部勾选项。</p>`:''}${pending.changes.map((c, i) => `${pending.changes.length>REVIEW_SEGMENT_SIZE&&i%REVIEW_SEGMENT_SIZE===0?`<details class="wjwk-local-segment" ${i===0?'open':''}><summary>第 ${Math.floor(i/REVIEW_SEGMENT_SIZE)+1} 段 · ${Math.min(REVIEW_SEGMENT_SIZE,pending.changes.length-i)} 项</summary>`:''}<article class="wjwk-receipt"><label class="wjwk-checkbox"><input type="checkbox" name="management-change" value="${i}" checked><span><strong>${esc(state.powers[c.powerId].name)} · ${esc(c.label)}</strong><small>${esc(MANAGEMENT_CATEGORIES[c.category])} · ${c.status === 'ended' ? '已结束' : '当前有效'}</small></span></label><p>原状态：${esc(c.before?.value || '未知')}</p><p>新状态：${esc(c.value)}</p><details><summary>第${c.source.index + 1}条正文证据与词条依据</summary><blockquote>${esc(c.source.quote)}</blockquote><p>${esc(c.source.ruleQuote)}</p></details></article>`).join('') || empty('没有新的变化，确认后标记为已核对。')}${btn('apply-management', '确认所选变化并完成本批核对', 'wjwk-primary')}</form>`);
  }
  showManagementRecord(power, record, template = null) {
    this.dialog(`${power.name} · ${record ? '校准' : '补录'}管理记录`, `<form><p class="wjwk-muted">仅保存管理记录，不影响余额与角色变量。</p><label>类型<select name="category" ${record ? 'disabled' : ''}>${Object.entries(MANAGEMENT_CATEGORIES).map(([id, label]) => `<option value="${id}" ${(record?.category || template?.category) === id ? 'selected' : ''}>${label}</option>`).join('')}</select>${record ? `<input type="hidden" name="category" value="${esc(record.category)}">` : ''}</label><label>事项名称<input name="label" required maxlength="200" value="${esc(record?.label || template?.label || '')}"></label>${template ? `<p class="wjwk-muted">模板仅预填名称与类型，请按实际情况填写内容。依据：${esc(template.ruleQuote || '通用记录')}</p>` : ''}<label>当前完整状态<textarea name="value" required maxlength="8000" rows="4">${esc(record?.value || '')}</textarea></label><label>状态<select name="status"><option value="active">当前有效</option><option value="ended" ${record?.status === 'ended' ? 'selected' : ''}>已结束</option></select></label><label>校准依据<input name="note" maxlength="600" placeholder="例如：核对当前正文中的领域安排"></label>${btn('save-management', '确认保存管理记录', 'wjwk-primary')}</form>`);
  }
  detail(power, op, blocked, roleLinked = false, mode = 'off') {
    const affordable = canAfford(power, op);
    const changes = op.rolePlan?.changes || [], fmt = v => typeof v === 'string' ? v : JSON.stringify(v);
    const checks = op.rolePlan?.roleChecks || [];
    const evidence = checks.map(c => `<section class="wjwk-rule-evidence"><strong>${esc(c.ruleName)}</strong><p>${esc(c.paths.join('；'))}</p><p class="wjwk-rule-quote">${esc(c.quote)}</p><p>${esc(c.reason)}</p></section>`).join('') || `<p>${esc(op.rolePlan?.roleRuleQuote || '绑定余额由插件按确认投入计算')}</p>`;
    const roleHTML = roleLinked ? op.rolePlan ? `<div class="wjwk-detail-label">角色变量将这样变化</div><ul class="wjwk-role-changes">${changes.map(c => `<li><strong>${esc(c.path)}</strong><span>${c.added ? '新增' : esc(fmt(c.before))} → ${esc(fmt(c.after))}</span></li>`).join('')}</ul><details><summary>逐项角色规则依据</summary>${evidence}</details><p class="wjwk-muted">请核对以上将写回的角色字段。</p>` : `<p class="wjwk-resource-hint">该操作需要先映射到角色字段。</p>${btn('prepare-role', '生成角色写回预览', 'wjwk-primary', blocked || mode === 'off' || !affordable.ok)}${mode === 'off' ? '<p class="wjwk-muted">连接异步模型后可按角色规则生成字段映射。</p>' : ''}` : '';
    return `<h3>${esc(op.label)}</h3><div class="wjwk-detail-label">要付出</div><ul>${op.costs.map(c => `<li>${esc(resText(power, c))}</li>`).join('') || '<li>无资源消耗</li>'}</ul><div class="wjwk-detail-label">你会得到</div><ul>${op.effects.map(e => `<li>${esc(effectText(e))}${e.permanent ? '<span class="wjwk-permanent">永久所得</span>' : ''}</li>`).join('')}</ul>${op.requirements.length ? `<div class="wjwk-detail-label">需要满足</div><ul>${op.requirements.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}<details><summary>词条依据</summary><p class="wjwk-rule-quote">${esc(op.ruleQuote)}</p></details>${roleHTML}${op.intent ? `<div class="wjwk-detail-label">你的目标</div><p>${esc(op.intent)}</p>` : ''}<label>正文呈现偏好（可留空）<textarea data-story-note rows="2" maxlength="2000" placeholder="例如：在院中试演新掌法，着重写身体感受。" ${blocked ? 'disabled' : ''}>${esc(this.storyNote || '')}</textarea></label>${btn('execute', '确认并展开剧情', 'wjwk-execute', blocked || !affordable.ok || (roleLinked && !op.rolePlan))}${btn('execute-later', '随下一轮正文承接', 'wjwk-secondary', blocked || !affordable.ok || (roleLinked && !op.rolePlan))}<p class="wjwk-muted">${esc(affordable.ok ? roleLinked ? '投入与成果将记账，并写回预览中的角色字段。' : '投入与成果会写入当前聊天账本。' : affordable.reason)}</p>`;
  }
  assets(power,blocked=false) {
    if (!power) return empty('尚未接入词条');
    const rows=Object.values(power.assets),visible=rows.filter(a=>!a.removed&&amount(a.quantity)>0n),hidden=rows.filter(a=>a.removed||amount(a.quantity)===0n);
    const card=a=>`<article class="wjwk-asset" data-asset-id="${esc(a.id)}"><div><strong>${esc(a.name)}</strong><span>× ${esc(a.quantity)}</span></div><small>${esc(a.kind)}${a.permanent?' · 永久':''}${a.removed?' · 已移除':''}</small><p>${esc(a.description.slice(0,150))}${a.description.length>150?'…':''}</p>${a.description.length>150?`<details><summary>完整效果</summary><p>${esc(a.description)}</p></details>`:''}${!a.removed&&amount(a.quantity)>0n?btn('asset-goal','用它做点什么','wjwk-secondary',blocked,`data-id="${esc(a.id)}"`):''}<button type="button" class="wjwk-link" data-action="${a.removed?'asset-restore':'asset-remove'}" data-id="${esc(a.id)}" ${blocked?'disabled':''}>${a.removed?'放回背包':'从背包移除（可恢复）'}</button></article>`;
    const abilities=visible.filter(a=>a.permanent||/能力|功法|技艺|技能|强化|血脉|体质/.test(a.kind)),materials=visible.filter(a=>!abilities.includes(a));
    const group=(title,rows)=>rows.length?`<section class="wjwk-inventory-group"><header class="wjwk-section-heading"><h2>${title}</h2><span>${rows.length} 项</span></header><div class="wjwk-inventory-grid">${rows.map(card).join('')}</div></section>`:'';
    const intro=`<section class="wjwk-subview-head" aria-label="背包说明"><div class="wjwk-subview-title"><span class="wjwk-eyebrow">背包 · 随身所得</span><h1>已经到手的能力与物品</h1><p>展示已到手的能力、物品与消耗品；长期经历与关系请见「现在」页的长期档案。</p></div><button type="button" class="wjwk-secondary" data-action="open-tab" data-target="management">← 回现在</button></section>`;
    const summary = visible.length || hidden.length ? `<div class="wjwk-inventory-summary"><span><strong>${visible.length}</strong> 项在背包</span><span><strong>${abilities.length}</strong> 项能力</span><span><strong>${materials.length}</strong> 项物品</span>${hidden.length?`<span class="wjwk-muted">${hidden.length} 项已用完或移除</span>`:''}</div>` : '';
    return `${intro}${summary}${group('能力与永久所得',abilities)}${group('物品与消耗品',materials)}${!visible.length?`<div class="wjwk-empty wjwk-empty-action"><p>背包还是空的。行动确认所得或手动补录的能力、物品会出现在这里；剧情整理的长期成果可在「现在」页查看。</p><button type="button" class="wjwk-secondary" data-action="open-tab" data-target="operations">去行动</button></div>`:''}${hidden.length?`<details data-removed-assets><summary>已用完或已移除 · ${hidden.length}</summary><div class="wjwk-inventory-grid">${hidden.map(card).join('')}</div></details>`:''}<details class="wjwk-help"><summary>背包与长期档案的区别</summary><p>背包存放随身能力与物品；长期档案记录对象在剧情中的持续变化。</p></details>${Object.values(power.fields).length?`<details><summary>其他已确认状态</summary>${Object.values(power.fields).map(f=>`<article class="wjwk-asset"><strong>${esc(f.label)}</strong><p>${esc(f.value)}</p></article>`).join('')}</details>`:''}`;
  }
  inventoryPeek(power) {
    const rows = Object.values(power?.assets || {});
    const visible = rows.filter(a => !a.removed && amount(a.quantity) > 0n);
    const hidden = rows.filter(a => a.removed || amount(a.quantity) <= 0n);
    const abilities = visible.filter(a => a.permanent || /能力|功法|技艺|技能|强化|血脉|体质/.test(a.kind));
    const materials = visible.filter(a => !abilities.includes(a));
    const sample = visible.slice(0, 3);
    const body = visible.length
      ? `<div class="wjwk-peek-counts"><span><strong>${visible.length}</strong> 项在背包</span><span><strong>${abilities.length}</strong> 项能力</span><span><strong>${materials.length}</strong> 项物品</span>${hidden.length?`<span class="wjwk-muted">${hidden.length} 项已用完或移除</span>`:''}</div><div class="wjwk-peek-items">${sample.map(a => `<span class="wjwk-peek-item"><strong>${esc(a.name)}</strong><small>× ${esc(a.quantity)}</small></span>`).join('')}${visible.length > sample.length ? `<span class="wjwk-peek-item is-more">还有 ${visible.length - sample.length} 项</span>` : ''}</div>`
      : `<p class="wjwk-peek-empty">${hidden.length ? `背包里只有 ${hidden.length} 项已用完或移除的登记。` : '背包还是空的。行动确认所得或手动补录的能力、物品会记在这里；剧情整理的成果请看下方长期档案。'}</p><div class="wjwk-peek-actions"><button type="button" class="wjwk-secondary" data-action="open-tab" data-target="operations">去行动</button></div>`;
    const peekLink = visible.length || hidden.length ? `<button type="button" class="wjwk-link" data-action="open-tab" data-target="assets">打开背包 →</button>` : '';
    return `<section class="wjwk-inventory-peek" aria-label="随身所得"><header class="wjwk-section-heading"><div><h2>随身所得</h2><small>已经到手的能力、物品与消耗品</small></div>${peekLink}</header>${body}</section>`;
  }
  actionEntrances(state, power, candidates, blocked, mode) {
    const favorites = (state?.favoriteActions || []).filter(a => a.powerId === power?.id);
    return `<div class="wjwk-inspiration"><div class="wjwk-inspiration-row">${btn('scene-open', `${icon('search')}看看行动方向`, 'wjwk-secondary', blocked || !power?.active || mode === 'off')}${btn('save-favorite', '收藏当前目标', 'wjwk-link', blocked || !power?.active || !this.goal.trim())}</div>${favorites.length ? `<div class="wjwk-favorites"><span>常用目标</span>${favorites.map(a => `<span class="wjwk-favorite"><button type="button" data-action="use-favorite" data-id="${esc(a.id)}" class="wjwk-link" ${blocked ? 'disabled' : ''}>${esc(a.label)}</button><button type="button" data-action="delete-favorite" data-id="${esc(a.id)}" class="wjwk-link" ${blocked ? 'disabled' : ''} aria-label="删除常用目标：${esc(a.label)}">×</button></span>`).join('')}</div>` : ''}</div>`;
  }
  showSceneSuggestions(power, candidates = null) {
    const a = candidates?.actions || [], coverage = candidates?.coverage;
    this.dialog(`${power.name} · 场景建议`, `<form data-scene-dialog><label>这次想解决什么？<input name="focus" data-scene-focus maxlength="1000" value="${esc(this.sceneFocus || '')}" placeholder="可留空，例如：应对粮食短缺，优先利用已有种群"></label>${btn('scene-actions', candidates ? '重新生成建议' : '生成建议', 'wjwk-primary', this.view?.busy || this.view?.settings.mode === 'off')}<p class="wjwk-muted">结合当前剧情与档案生成建议，点选后写入酒馆输入框。</p>${candidates?.roleUnavailable ? `<p class="wjwk-muted">${esc(candidates.roleUnavailable)}</p>` : ''}${coverage && (coverage.omittedCount || coverage.excludedStaleCount) ? `<p class="wjwk-muted">此次提供${coverage.items.length}项档案；${coverage.omittedCount}项因上下文预算未提供，${coverage.excludedStaleCount}项来源待核对。</p>` : ''}${a.length ? `<div class="wjwk-scene-actions">${a.map((s, i) => `<article class="wjwk-scene-card"><header><span class="wjwk-chip">${esc(SCENE_KINDS[s.kind])}</span><h3>${esc(s.label)}</h3></header><label class="wjwk-checkbox"><input type="checkbox" name="keep-scene" value="${i}" ${(candidates.keptIndices||[]).includes(i)?'checked':''}>保留这条路线</label><p>${esc(s.goal)}</p><p class="wjwk-scene-reason">${esc(s.benefit)}</p>${s.uncertainty ? `<p class="wjwk-muted">关键未知：${esc(s.uncertainty)}</p>` : ''}${s.provisional.length ? `<p class="wjwk-muted">${esc(s.provisional.join('、'))}尚未正式完成或已结束。</p>` : ''}<details><summary>依据${s.archiveNames.length ? ' · ' + esc(s.archiveNames.join('、')) : ''}</summary><p>第${s.sourceIndex + 1}条消息${s.sourceIsIntent ? '（待落实的玩家意向）' : ''}</p><blockquote>${esc(s.sceneQuote)}</blockquote><p>${esc(s.ruleQuote)}</p></details><button type="button" class="wjwk-primary" data-action="select-scene" data-index="${i}">写入正文输入框</button></article>`).join('')}</div>${btn('scene-regenerate-others','保留勾选路线，重生成其他方向','wjwk-secondary',this.view?.busy||this.view?.settings.mode==='off')}` : candidates ? empty(candidates.message || '当前证据不足，请补充这次的目标或正文信息。') : ''}</form>`);
  }
  setSceneBusy(busy) {
    const form = this.modal.querySelector('[data-scene-dialog]');
    if (form) for (const input of form.querySelectorAll('button,input,select')) input.disabled = busy;
  }

  narratives(state, busy, mode, manualBusy = busy) {
    const chat = this.view?.managementChat;
    const actions = (state?.narrativeActions || []).filter(a => ['waiting', 'generating', 'presented'].includes(a.status) || a.status === 'confirmed' && chat && !storyEvidenceCurrent(a, chat));
    if (!actions.length) return '';
    const pendingWrite = state.roleWrites?.some(w => w.status === 'pending');
    return actions.slice(-8).map(a => {
      const stale = a.result && chat && !storyEvidenceCurrent(a, chat);
      const presented = a.status === 'presented' && !stale, actionButton = (name, label, cls = 'wjwk-secondary', disabled = busy) => `<button type="button" data-action="${name}" data-id="${esc(a.id)}" class="${cls}" ${disabled ? 'disabled' : ''}>${label}</button>`;
      const review = a.review ? `<details><summary>模型辅助核对：${a.review.covered ? '已有逐项证据，仍需玩家核对' : '存在缺失项'}</summary>${a.review.checks.map(c => `<p><strong>${esc(c.item)} · ${c.ok ? '有证据' : '未覆盖'}</strong> ${esc(c.reason)}</p>${c.quotes.map(q => `<blockquote>${esc(q)}</blockquote>`).join('')}`).join('')}</details>` : '';
      return `<section class="wjwk-story-action"><div><strong>${esc(a.label)}</strong><span class="wjwk-chip">${stale ? '正文依据已变化 · 待重新核对' : presented ? '正文已生成 · 待核对' : busy && a.status === 'generating' ? '正在展开' : '已结算 · 待承接'}</span></div>${a.intent && a.intent !== a.label ? `<p>${esc(a.intent)}</p>` : ''}${a.error ? `<p class="wjwk-muted">${esc(a.error)}</p>` : ''}${presented ? `<details><summary>查看对应正文 · 第${a.result.index + 1}条消息</summary><p class="wjwk-story-excerpt">${esc(a.result.excerpt)}</p></details>${review}<div class="wjwk-toolbar">${actionButton('confirm-story', '正文已承接', 'wjwk-primary', manualBusy)}${actionButton('review-story', '检查正文覆盖', 'wjwk-secondary', busy || mode === 'off')}${actionButton('retry-story', '缺少呈现 · 待补写')}</div>` : `<p class="wjwk-muted">下一轮正文将自动承接，重试不重复扣费。</p><div class="wjwk-toolbar">${a.status === 'confirmed' ? '' : actionButton('unfold-story', '展开待承接行动', 'wjwk-primary', busy || pendingWrite)}${actionButton('confirm-story', '手动确认正文已承接', 'wjwk-secondary', manualBusy)}${actionButton('stop-story', '停止自动承接', 'wjwk-link')}</div>`}</section>`;
    }).join('');
  }
  receipts(state) {
    const byId = new Map((state?.transactions || []).map(t => [t.id, t])), latest = new Map();
    for (const w of state?.roleWrites || []) if (w.status === 'applied' && byId.has(w.id)) latest.set(byId.get(w.id).powerId, w.id);
    const fmt = v => typeof v === 'string' ? v : JSON.stringify(v);
    const total = (state?.transactions || []).length;
    const rows = (state?.transactions || []).slice(-50).reverse().map(t => {
      const settlement=receiptStatus(state,t);
      const write = state.roleWrites?.find(w => w.id === t.id), needsReceipt = write?.status === 'applied' && latest.get(t.powerId) === t.id && (write.receiptStatus !== 'written' || write.receiptFormat !== 'status');
      const story = state.narrativeActions?.find(a => a.id === t.id);
      const narrative = story ? `<p class="wjwk-muted">正文：${{ waiting: '待承接', generating: '正在承接／中断后可重试', presented: '已生成，待核对', confirmed: '玩家已确认承接', stopped: '已停止自动承接' }[story.status]}</p><details><summary>行动意图与正文记录</summary><p>${esc(story.intent)}</p><p>${esc(story.result?.excerpt || '尚无对应正文')}</p></details>` : '';
      const variables = write?.changes?.length ? `<details><summary>角色变量完整变化</summary><ul>${write.changes.map(c => `<li><strong>${esc(c.path)}</strong><p>${c.added ? '新增' : esc(fmt(c.before))} → ${esc(fmt(c.after))}</p></li>`).join('')}</ul></details>` : '';
      return `<article class="wjwk-receipt"><header><div><strong>${esc(t.label)}</strong><small>${esc(new Date(t.at).toLocaleString('zh-CN'))}</small></div><div class="wjwk-settlement-stages">${settlement.stages.map(label=>`<span class="wjwk-chip">${esc(label)}</span>`).join('')}</div></header>${settlement.pendingRole?btn('retry-role-write','继续角色同步（不重复扣付）','wjwk-secondary',Boolean(this.view?.busy),`data-id="${esc(t.id)}"`):''}${t.roleWrite ? `<p class="${t.roleWrite === 'applied' ? 'wjwk-muted' : 'wjwk-error'}">${{ applied: '角色已写回并读回核对', pending: '角色写回待完成；武库已记账', abandoned: '角色写回已停止；武库账目保留' }[t.roleWrite]}</p>` : ''}${needsReceipt ? `<p class="wjwk-muted">${esc(write.receiptError || '可将最近一笔整理为状态栏简报，并收起旧版独立回执。')}</p><button type="button" data-action="append-role-receipt" data-id="${esc(t.id)}" class="wjwk-secondary">整理状态栏简报（不再扣费）</button>` : write?.receiptStatus === 'written' ? '<p class="wjwk-muted">状态栏简报已保存</p>' : write?.receiptStatus === 'archived' ? '<p class="wjwk-muted">旧消息简报已收起，完整变化保留在下方</p>' : ''}<ul class="wjwk-receipt-changes">${(t.changes || []).slice(0,2).map(c => `<li>${esc(c.slice(0,160))}${c.length>160?'…':''}</li>`).join('')}</ul><details><summary>完整变化与花费</summary>${t.costs?.length?`<p>花费：${t.costs.map(c=>esc(resText(state.powers?.[t.powerId]||{resources:{},assets:{}},c))).join(' + ')}</p>`:''}<ul>${(t.changes||[]).map(c=>`<li>${esc(c)}</li>`).join('')}</ul></details>${variables}${narrative}${t.evidence?.length ? `<details><summary>剧情证据</summary>${t.evidence.map(e => `<p>${esc(e)}</p>`).join('')}</details>` : ''}</article>`;
    }).join('');
    return `<section class="wjwk-history"><header class="wjwk-history-head"><div><span class="wjwk-eyebrow">记录 · 结算与承接</span><h2>每次扣付、获得与承接</h2><p>按时间倒序排列，打开条目可看完整变化。待完成的角色同步和正文承接，可打开条目继续处理。</p></div><span class="wjwk-chip">${Math.min(50, total)} / ${total} 条</span></header>${rows || empty('完成一次行动或整理后，这里会留下记录。')}</section>`;
  }
  dialog(title, body, { size = '', className = '', footer = '' } = {}) {
    if (this.modal.hidden) {
      this.focusBeforeDialog = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      this.bodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    this.modal.hidden = false;
    this.modal.innerHTML = `<section class="wjwk-dialog ${size ? `wjwk-dialog-${size}` : ''} ${className}" role="dialog" aria-modal="true" aria-labelledby="wjwk-dialog-title" tabindex="-1"><header><div class="wjwk-dialog-title"><span class="wjwk-eyebrow">万界武库</span><h2 id="wjwk-dialog-title">${esc(title)}</h2></div>${btn('dialog-close', icon('close'), 'wjwk-icon-button wjwk-dialog-close').replace('<button ', '<button title="关闭" aria-label="关闭" ')}</header><div class="wjwk-dialog-body">${body}</div><p class="wjwk-notice" role="status">${esc(this.notice?.message || '')}</p>${footer ? `<footer class="wjwk-dialog-footer">${footer}</footer>` : ''}</section>`;
    compactHelp(this.modal);
    const dialog = this.modal.querySelector('.wjwk-dialog');
    const first = [...this.modal.querySelectorAll('.wjwk-dialog-body input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]),.wjwk-dialog-body textarea')].find(node => node.offsetParent !== null);
    (first || dialog)?.focus({ preventScroll: true });
  }
  closeDialog() {
    if (this.modal.hidden) return;
    this.modal.hidden = true; this.modal.innerHTML = ''; this.journey = null;
    document.body.style.overflow = this.bodyOverflow || '';
    const focus = this.focusBeforeDialog; this.focusBeforeDialog = null;
    if (focus?.isConnected) focus.focus({ preventScroll: true });
  }
  showSettings(settings, { keyPresent = false, currentModel = '', profiles = [] } = {}) {
    this.modelIds = [];
    this.settingsTab = 'basic';
    const tabs = `<nav class="wjwk-dialog-tabs" role="tablist" aria-label="设置分组"><button type="button" role="tab" data-action="settings-tab" data-tab="basic">① 基础连接</button><button type="button" role="tab" data-action="settings-tab" data-tab="routing">② 任务分工与备用</button><button type="button" role="tab" data-action="settings-tab" data-tab="presets">③ 预设与参考</button></nav>`;
    const basicPanel = `<section data-settings-panel="basic" role="tabpanel"><form><section class="wjwk-api-profiles"><label>已保存的连接方案<select name="connectionProfile" data-api-profile><option value="">当前未命名连接</option>${profiles.map(p=>`<option value="${esc(p.id)}" ${p.id===settings.activeConnectionProfile?'selected':''}>${esc(p.name)} · ${p.mode==='custom'?esc(p.model):p.mode==='st'?'酒馆连接':'已关闭'}</option>`).join('')}</select></label><div class="wjwk-toolbar">${btn('new-api-profile','＋ 新建方案','wjwk-secondary')}${btn('delete-api-profile','删除所选方案','wjwk-link',!settings.activeConnectionProfile)}</div><input type="hidden" name="profileKeyPolicy" value="current"><label>方案名称<input name="profileName" maxlength="60" value="${esc(profiles.find(p=>p.id===settings.activeConnectionProfile)?.name || '')}" placeholder="例如：日常整理 / 深度推演"></label></section><label>1. 连接方式<select name="mode"><option value="off" ${settings.mode === 'off' ? 'selected' : ''}>暂不启用异步模型</option><option value="st" ${settings.mode === 'st' ? 'selected' : ''}>沿用酒馆当前连接</option><option value="custom" ${settings.mode === 'custom' ? 'selected' : ''}>独立 API 连接</option></select></label><p class="wjwk-muted" data-st-info>已沿用酒馆的连接和预设${currentModel ? `，当前模型：${esc(currentModel)}` : ''}。</p><div data-custom-settings><label>2. API 地址<input name="baseUrl" value="${esc(settings.baseUrl)}" placeholder="https://你的接口/v1" autocomplete="off"></label><label>API Key<input name="apiKey" type="password" placeholder="${keyPresent ? '已保存，留空沿用' : '粘贴你的 Key'}" autocomplete="new-password"></label><label class="wjwk-checkbox"><input type="checkbox" name="clearKey">清除已保存的 Key</label><div class="wjwk-model-tools">${btn('fetch-models', '3. 获取模型列表', 'wjwk-primary')}<span data-model-status class="wjwk-muted" role="status">填好地址和 Key 后点击。</span></div><label>搜索模型<input data-model-search placeholder="筛选模型名，如 deepseek / gemini" autocomplete="off"></label><label>从列表选择<select data-model-list><option value="">先获取列表，也可下方手动填写</option></select></label><label>当前使用的模型<input name="model" value="${esc(settings.model)}" placeholder="获取后自动填入，或手动输入" autocomplete="off"></label></div><details data-custom-parameters><summary>高级模型参数（可跳过）</summary><div class="wjwk-form-grid"><label>整理输出格式<select name="archiveOutputMode">${[['auto','自动'],['off','仅提示词'],['json','JSON 模式'],['schema','JSON Schema 模式']].map(([id,label])=>`<option value="${id}" ${(settings.archiveOutputMode||'auto')===id?'selected':''}>${label}</option>`).join('')}</select></label><label>模型思考模式<select name="thinkingMode"><option value="auto" ${!settings.thinkingMode||settings.thinkingMode==='auto'?'selected':''}>自动（整理关闭）</option><option value="off" ${settings.thinkingMode==='off'?'selected':''}>关闭</option><option value="on" ${settings.thinkingMode==='on'?'selected':''}>开启</option></select></label><label>查询超时（秒）<input name="timeoutSeconds" type="number" min="10" max="${REQUEST_TIMEOUT_LIMIT}" value="${settings.timeoutSeconds}"></label><label>输出上限<input name="maxTokens" type="number" min="256" max="${OUTPUT_TOKEN_LIMIT}" value="${settings.maxTokens}"></label><label>温度<input name="temperature" type="number" min="0" max="2" step="0.01" value="${settings.temperature}"></label><label>近期剧情条数<input name="contextMessages" type="number" min="1" max="100" value="${settings.contextMessages}"></label></div><label>附加请求参数（JSON 对象，仅独立 API）<textarea name="customParameters" rows="5" spellcheck="false" placeholder="{&quot;thinking&quot;:{&quot;type&quot;:&quot;disabled&quot;}}">${esc(settings.customParameters||'')}</textarea></label><label class="wjwk-checkbox"><input name="autoSync" type="checkbox" ${settings.autoSync ? 'checked' : ''}>主叙事结束后自动核算新增剧情收益</label></details><div class="wjwk-toolbar">${btn('save-api-profile','保存方案并使用','wjwk-primary')}${btn('save-settings', '仅保存当前连接', 'wjwk-secondary')}</div></form></section>`;
    const routingPanel = `<section data-settings-panel="routing" data-task-routing role="tabpanel" hidden><p data-wjwk-help>可为不同任务指定独立连接方案，留空则用当前连接。网络超时、限流或服务端报错时按顺序切换备用连接。</p><form>${Object.entries(AI_TASKS).map(([id,label])=>`<label>${label}<select name="route:${id}"><option value="">沿用当前连接</option>${profiles.filter(p=>p.mode!=='off').map(p=>`<option value="${esc(p.id)}" ${settings.taskRoutes?.[id]===p.id?'selected':''}>${esc(p.name)} · ${esc(p.model||'酒馆连接')}</option>`).join('')}</select></label><details><summary>备用 API（按顺序，可不填）</summary>${[1,2].map(n=>`<label>备用 ${n}<select name="fallback${n}:${id}"><option value="">不使用</option>${profiles.filter(p=>p.mode!=='off').map(p=>`<option value="${esc(p.id)}" ${settings.taskFallbacks?.[id]?.[n-1]===p.id?'selected':''}>${esc(p.name)} · ${esc(p.model||'酒馆连接')}</option>`).join('')}</select></label>`).join('')}</details>`).join('')}${btn('save-task-routes','保存主连接与备用','wjwk-primary')}</form></section>`;
    const presetsPanel = `<section data-settings-panel="presets" role="tabpanel" hidden><section class="wjwk-card"><h3>自定义提示词预设</h3><p>导入自己的 JSON 预设，挑选提示块，按整理、拟定等任务启用。</p>${btn('prompt-presets','管理／导入预设','wjwk-secondary')}</section><section class="wjwk-card"><h3>插件 AI 参考世界书</h3><p>为本聊天的整理、拟定等请求附加所选设定。</p>${btn('ai-ref-open','选择世界书条目','wjwk-secondary',!this.view?.state)}</section><section class="wjwk-card"><h3>运行与诊断</h3><p>查看最近任务耗时、输入字数与保存记录。</p>${btn('runtime-log-open','查看运行日志','wjwk-secondary')}</section></section>`;
    this.dialog('AI连接与方案', `${tabs}${basicPanel}${routingPanel}${presetsPanel}`, { className: 'wjwk-settings-dialog', footer: `${btn('save-api-profile','保存并使用','wjwk-primary',false,'data-proxy="save-api-profile"').replace('data-action="save-api-profile"','data-action="settings-proxy"')}${btn('save-settings','仅保存当前连接','wjwk-secondary',false,'data-proxy="save-settings"').replace('data-action="save-settings"','data-action="settings-proxy"')}` });
    this.connectionVisibility(settings.mode);
    this.settingsVisibility();
  }
  applyTheme(settings=this.settings?.() || this.view?.settings) { if(this.root)this.root.dataset.theme=themeId(settings?.theme); }
  showThemes() {
    const selected=themeId(this.settings()?.theme);
    this.dialog('界面主题',`<p class="wjwk-muted">主题控制明暗与纸色，模块各有自己的视觉风格；当前酒馆账户的聊天共用。</p><div class="wjwk-theme-grid">${Object.entries(THEMES).map(([id,label])=>`<button type="button" data-action="set-theme" data-theme="${id}" aria-pressed="${selected===id}">${esc(label)}</button>`).join('')}</div>`);
  }
  newConnectionProfile() {
    const f=this.modal.querySelector('form');if(!f)return;
    f.elements.connectionProfile.value='';f.elements.profileName.value='';f.elements.profileKeyPolicy.value='new';
    for(const [name,value] of Object.entries(GENERATION_DEFAULTS))f.elements[name].value=String(value);
    f.elements.mode.value='custom';for(const name of ['baseUrl','model','apiKey'])f.elements[name].value='';
    f.elements.apiKey.placeholder='新Key；免鉴权接口可留空';f.elements.clearKey.checked=false;
    this.modelIds=[];this.filterModels('');this.connectionVisibility('custom');
    this.modal.querySelector('[data-action="delete-api-profile"]').disabled=true;
    f.elements.profileName.focus();
  }
  connectionVisibility(mode) { const custom = this.modal.querySelector('[data-custom-settings]'), st = this.modal.querySelector('[data-st-info]'); if (custom) custom.hidden = mode !== 'custom'; if (st) st.hidden = mode !== 'st'; }
  setModelLoading(loading, message = '') { const button = this.modal.querySelector('[data-action="fetch-models"]'); if (button) { button.disabled = loading; button.textContent = loading ? '正在获取模型…' : '获取／刷新模型列表'; } const status = this.modal.querySelector('[data-model-status]'); if (status) status.textContent = message; }
  setModels(ids, selected) { this.modelIds = ids; const input = this.modal.querySelector('[name="model"]'); if (input) input.value = selected; this.filterModels(this.modal.querySelector('[data-model-search]')?.value || ''); }
  filterModels(query) { const select = this.modal.querySelector('[data-model-list]'); if (!select) return; const current = this.modal.querySelector('[name="model"]')?.value || ''; const matches = (this.modelIds || []).filter(id => id.toLowerCase().includes(query.trim().toLowerCase())); select.innerHTML = `<option value="">${matches.length ? `找到 ${matches.length} 个模型，点选切换` : '没有匹配项，可修改搜索或手动填写'}</option>` + (!matches.includes(current) && current ? `<option value="${esc(current)}" selected>${esc(current)}（当前使用）</option>` : '') + matches.map(id => `<option value="${esc(id)}" ${id === current ? 'selected' : ''}>${esc(id)}</option>`).join(''); }
  showManage(catalog, names = [], role = {}) {
    this.catalog = catalog; this.frameworkDrafts = new Map();this.injectionDrafts=new Map();this.previewEntryId=null;
    const groups=this.groupedCatalog=catalogGroups(catalog);
    this.manageTab ||= 'entry';
    const info = builtinWorldbookInfo(), readBooks = importedCatalogBooks(catalog), linked = Boolean(role.state?.roleLink);
    const summary = `<div class="wjwk-dialog-summary"><span><strong>${groups.mainCount}</strong> 条主词条</span><span><strong>${groups.supplementCount}</strong> 条附加规则</span><span><strong>${readBooks.length}</strong> 本已读取世界书</span><span class="wjwk-muted">${linked ? '角色变量已接入' : '角色变量未接入（可选）'}</span></div>`;
    const tabs = `<nav class="wjwk-dialog-tabs" role="tablist" aria-label="接入步骤"><button type="button" role="tab" data-action="manage-tab" data-tab="entry">① 选择金手指</button><button type="button" role="tab" data-action="manage-tab" data-tab="role">② 角色变量${linked ? ' · 已接入' : '（可选）'}</button></nav>`;
    const readBooksPanel = readBooks.length ? `<details class="wjwk-inline-details" data-read-books><summary>已读取的世界书 · ${readBooks.length} 本</summary><p class="wjwk-muted">仅从插件列表中移除，不影响酒馆原世界书和已有档案。</p>${readBooks.map(book => `<div class="wjwk-read-book-row"><span>${esc(book.name)} · ${book.count} 条</span><button type="button" class="wjwk-link" data-action="remove-read-book" data-book="${esc(book.name)}">移除</button></div>`).join('')}</details>` : '';
    const sourcePanel = `<section class="wjwk-form-section wjwk-source-section"><header class="wjwk-form-section-head"><div><h3>选择来源</h3><p>从已内置或已读取的世界书中选一个条目，也可以导入 JSON。</p></div></header><div class="wjwk-source-grid"><form class="wjwk-source-row"><label>酒馆世界书<select name="book">${names.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('') || '<option value="">暂无可读取的世界书</option>'}</select></label>${btn('read-book', '读取', 'wjwk-secondary', !names.length)}</form><label class="wjwk-file-button">导入世界书 JSON<input type="file" accept=".json,application/json" data-book-file></label></div><p class="wjwk-muted">内置武库 ${info.version} 版 · ${info.entries} 条规则。读取或导入后，在下方选择实际使用的词条。</p>${readBooksPanel}<details class="wjwk-inline-details"><summary>内置统计模块</summary><div class="wjwk-inline-actions">${btn('add-mmlc', '接入漫漫长路统计', 'wjwk-secondary')}${btn('space-taishi', '进入太始天', 'wjwk-secondary')}</div><p class="wjwk-muted">漫漫长路记录修行、造物、道场与研究成果；太始天管理个人诸界与眷属行动。</p></details></section>`;
    const supplementLibrary=`<details class="wjwk-inline-details"><summary>附加库 · ${groups.supplementCount} 条</summary>${groups.supplements.length?groups.supplements.map(group=>`<details class="wjwk-inline-details"><summary>${esc(group.label)} · ${group.entries.length} 条</summary><div class="wjwk-companions">${group.entries.map(e=>`<label class="wjwk-checkbox"><input type="checkbox" name="companion" value="${esc(e.id)}">${esc(e.name)}</label>`).join('')}</div></details>`).join(''):empty('没有可选附加规则。')}</details>`;
    const entryForm=groups.main.length?`<form class="wjwk-entry-form"><div class="wjwk-form-grid"><label>功能大类<select data-entry-category><option value="">全部大类（${groups.mainCount}）</option>${groups.main.map(group=>`<option value="${group.id}">${esc(group.label)}（${group.count}）</option>`).join('')}</select></label><label>细分类<select data-entry-subcategory></select></label><label>查找词条<input type="search" data-entry-search placeholder="输入名称或来源" autocomplete="off"></label><label>主词条<select name="primary" data-primary required></select></label></div><p class="wjwk-muted" data-entry-match-count role="status"></p><p data-resource-hint class="wjwk-resource-hint"></p><details class="wjwk-inline-details"><summary>高级自定义（记录框架、编辑正文）</summary><section data-register-frameworks></section><details class="wjwk-inline-details"><summary>编辑注入正文</summary><label>发送给正文模型的主词条<textarea name="injectionRule" data-entry-injection rows="10" maxlength="200000" required></textarea></label><small>保存后从下一次剧情生效。</small></details></details>${supplementLibrary}<div class="wjwk-dialog-actions">${btn('register','接入并确认余额','wjwk-primary')}</div></form>`:`${empty('没有可接入的金手指正文。')}${supplementLibrary}`;
    const entryPanel = `<section class="wjwk-manage-panel" data-manage-panel="entry" role="tabpanel"><div class="wjwk-form-section"><header class="wjwk-form-section-head"><div><h3>选择要接入的词条</h3><p>选择玩家当前实际使用的词条；接入后自动进入余额确认。</p></div></header>${entryForm}</div>${sourcePanel}</section>`;
    const rolePanel = `<section class="wjwk-manage-panel" data-manage-panel="role" role="tabpanel"><div class="wjwk-form-section"><header class="wjwk-form-section-head"><div><h3>角色变量 · MVU</h3><p>可选。接入后可以把余额与行动结果写回角色变量；不接入也能正常管理档案。</p></div></header>${this.rolePanel(role, names)}</div></section>`;
    this.dialog('接入金手指与角色', `${summary}${tabs}<div class="wjwk-manage-body">${entryPanel}${rolePanel}</div>`, { size: 'wide' });
    this.manageVisibility();
    if(this.groupedCatalog.main.length)this.filterEntries('');
    this.updateRoleSelection(this.modal.querySelector('[data-role-form]'));
  }
  updateRoleSelection(form) {
    if (!form) return;
    const checked = [...form.querySelectorAll('[name="role-rule"]:checked')], valid = checked.some(input => input.dataset.roleKind === 'update');
    const status = form.querySelector('[data-role-selected-count]'), save = form.querySelector('[data-action="role-save"]');
    if (status) { status.textContent = `已选择 ${checked.length} 条规则${valid ? '，包含变量更新规则。' : '；请勾选至少一条变量更新规则。'}`; status.classList.toggle('wjwk-error', !valid); }
    if (save) save.disabled = !valid;
  }
  rolePanel({ state, draft, error } = {}, names = []) {
    const linked = Boolean(state?.roleLink), powers = Object.values(state?.powers || {});
    let body = `<p class="wjwk-muted">自动读取当前聊天的 MVU 变量及绑定世界书中的更新规则。</p>${btn('role-read', draft ? '重新读取当前角色' : '读取当前角色变量与规则', 'wjwk-primary')}${linked ? btn('role-detach', '解除接入并停止待写回', 'wjwk-secondary') : ''}${error ? `<p class="wjwk-error">${esc(error)}</p>` : ''}`;
    if (draft) {
      const scopeText = draft.capture.option.type === 'message' ? `第 ${draft.capture.option.message_id + 1} 条消息 · 回复 ${draft.capture.swipeId + 1}` : '聊天变量';
      const roots = draft.fields.filter(f => draft.roots.includes(f.path) || (f.path.split('/').length <= 4 && (['object', 'array'].includes(f.type) || f.path.split('/').length === 2))).slice(0, 100);
      const numeric = draft.fields.filter(f => f.numeric), selected = new Set(draft.selectedRules || []), value = v => JSON.stringify(v);
      body += `<div class="wjwk-resource-hint">${esc(draft.characterName)} · ${esc(scopeText)}<br>读取于 ${esc(new Date(draft.readAt).toLocaleTimeString())} · ${draft.fields.length} 个已显示字段</div>${draft.warnings.map(w => `<p class="wjwk-error">${esc(w)}</p>`).join('')}<form data-role-form><h4>1. 核对角色规则</h4><p data-role-selected-count class="wjwk-resource-hint" role="status">请勾选需要生效的变量更新规则。</p><p class="wjwk-muted">至少勾选一条变量更新规则（原书停用条目默认不选）。</p>${draft.rules.map(r => `<article class="wjwk-rule-choice"><label class="wjwk-checkbox"><input type="checkbox" name="role-rule" data-role-kind="${esc(r.kind)}" value="${esc(r.id)}" ${selected.has(r.id) ? 'checked' : ''}><span><strong>${esc(r.name)}</strong><small>${isBuiltinBook(r.book) ? '' : esc(r.book)}${r.enabledInBook ? '' : '（原书停用，仍可手动勾选）'}</small></span></label><details><summary>查看完整规则正文</summary><pre class="wjwk-full-rule">${esc(r.content)}</pre></details></article>`).join('') || '<p class="wjwk-error">没有识别到规则；可在下方补充读取角色实际使用的世界书。</p>'}<h4>2. 选择允许写回的区域</h4><p class="wjwk-muted">勾选允许金手指修改的变量区域（通常选主角区域即可）。</p><div class="wjwk-root-options">${roots.map(f => `<label class="wjwk-checkbox"><input type="checkbox" name="role-root" value="${esc(f.path)}" ${draft.roots.includes(f.path) ? 'checked' : ''}>${esc(f.label)} <small>${esc(f.type)}</small></label>`).join('')}</div><h4>3. 绑定资源余额</h4><p class="wjwk-muted">核对绑定的变量字段，无对应字段则由武库自行记录。</p>${powers.map(p => `<div class="wjwk-balance-group"><strong>${esc(p.name)}</strong>${Object.values(p.resources).map(r => { const current = draft.bindings[`${p.id}:${r.id}`]; return `<label>${esc(r.name)}<select name="role-balance:${esc(p.id)}:${esc(r.id)}"><option value="">由武库管理，不绑定角色字段</option>${numeric.map(f => `<option value="${esc(f.path)}" ${current === f.path ? 'selected' : ''}>${esc(f.label)} = ${esc(f.value)}</option>`).join('')}</select></label>`; }).join('') || '<p class="wjwk-muted">此词条无数值资源。</p>'}</div>`).join('') || '<p class="wjwk-muted">先在上方接入金手指，再重新读取角色，可自动建议余额绑定。</p>'}<details><summary>检查实际变量字段（只读）</summary><div class="wjwk-variable-tree">${draft.fields.map(f => `<div><strong>${esc(f.label)}</strong><small>${esc(f.type)} · ${esc(f.path)}</small><span>${esc(value(f.value).slice(0, 350))}${value(f.value).length > 350 ? '…（展示缩略）' : ''}</span></div>`).join('')}</div></details><details><summary>MVU 提供的运行时结构</summary><pre class="wjwk-full-rule">${esc(draft.schema ? JSON.stringify(draft.schema, null, 2) : '当前 MVU 未提供 schema。')}</pre></details><p class="wjwk-muted">保存后将同步绑定余额，并在生成方案时携带所选变量区域。</p>${btn('role-save', '保存角色接入与余额绑定', 'wjwk-primary')}</form><details><summary>没有找到规则？补充读取已有世界书</summary><form><select name="roleBook">${names.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select>${btn('role-extra-book', '补充读取此世界书', 'wjwk-secondary', !names.length)}</form></details>`;
    } else if (linked) body += `<p class="wjwk-resource-hint">当前聊天已保存角色接入：${state.roleLink.rules.length} 条规则，${Object.keys(state.roleLink.bindings).length} 项绑定。读取后可检查并修改。</p>`;
    return `<div class="wjwk-role-panel">${body}</div>`;
  }
  entryOption(entry) { return `<option value="${esc(entry.id)}">${esc(entry.name)}${entry.book && !isBuiltinBook(entry.book) ? ' · '+esc(entry.book) : ''}</option>`; }
  filterEntries(query) {
    const select=this.modal.querySelector('[data-primary]');
    if(!select)return;
    const category=this.modal.querySelector('[data-entry-category]'),subcategory=this.modal.querySelector('[data-entry-subcategory]');
    const previous=select.value,sub=subcategory.value,roots=this.groupedCatalog.main.filter(root=>!category.value||root.id===category.value);
    const groups=roots.flatMap(root=>root.groups);
    subcategory.innerHTML='<option value="">全部细分类</option>'+groups.map(group=>`<option value="${group.id}">${esc(group.label)}（${group.entries.length}）</option>`).join('');
    subcategory.value=groups.some(group=>group.id===sub)?sub:'';
    const q=query.trim().toLowerCase();
    const matches=groups.filter(group=>!subcategory.value||group.id===subcategory.value).map(group=>({...group,entries:group.entries.filter(e=>e.name.toLowerCase().includes(q)||e.book.toLowerCase().includes(q))})).filter(group=>group.entries.length);
    select.innerHTML=matches.map(group=>`<optgroup label="${esc(group.label)}">${group.entries.map(e=>this.entryOption(e)).join('')}</optgroup>`).join('')||'<option value="">没有匹配的词条</option>';
    const entries=matches.flatMap(group=>group.entries);
    this.modal.querySelector('[data-entry-match-count]').textContent=`显示 ${entries.length} / ${this.groupedCatalog.mainCount} 条主词条`;
    select.value=entries.some(e=>e.id===previous)?previous:entries[0]?.id||'';
    this.modal.querySelector('[data-action="register"]').disabled=!entries.length;
    this.previewRule(select.value);
  }
  previewRule(id) {
    if(this.previewEntryId===id)return;
    this.previewEntryId=id;
    const entry=this.catalog?.find(e=>e.id===id),field=this.modal.querySelector('[data-entry-injection]');
    if(field){
      const existing=entry&&Object.values(this.view?.state?.powers||{}).find(p=>p.id===entry.id||(p.primaryRules??p.rules)===entry.content);
      field.value=entry?(this.injectionDrafts.get(id)??existing?.injectionPrimaryRules??entry.content):'';
      field.disabled=!entry;
    }
    const hint=this.modal.querySelector('[data-resource-hint]'),resources=entry?inferResources(entry):[];
    if(hint)hint.textContent=!entry?'':resources.length?`已识别资源：${resources.map(r=>r.name).join('、')}。接入后核对当前余额。`:'此词条无固定数值资源，可直接接入。';
    this.previewFrameworkChoices(entry);
  }
  showBaseline(power, findings = {}, link = null) {
    const resources = Object.values(power.resources), found = resources.filter(r => findings[r.id]);
    this.dialog(`${power.name} · 手动余额与已有事实`, `<form><p data-balance-summary>${resources.length ? `已识别 ${resources.length} 项资源，聊天中找到 ${found.length} 项余额候选。直接填写当前余额并保存即可。` : '此词条没有固定数值资源，可直接开始使用。'}</p>${resources.map(r => this.balanceRow(r, findings[r.id], `balance:${r.id}`, link?.bindings[`${power.id}:${r.id}`])).join('')}<div class="wjwk-toolbar">${btn('extract-balances', '重新扫描聊天余额', 'wjwk-secondary')}${resources.some(r => r.balance === null) ? btn('zero-balances', '空白余额设为 0', 'wjwk-secondary') : ''}</div><p class="wjwk-muted">直接填写当前余额即可，留空保持未确认。</p><details><summary>已有能力与物品（按需要补录）</summary><label>名称<input name="assetName" maxlength="200" placeholder="例如：基础呼吸法"></label><label>类别<input name="assetKind" maxlength="100" placeholder="能力 / 物资 / 起始事实"></label><label>数量<input name="assetQuantity" value="1" inputmode="decimal"></label><label>完整规格与当前掌握程度<textarea name="assetDescription" maxlength="8000" rows="3"></textarea></label><label class="wjwk-checkbox"><input type="checkbox" name="assetPermanent">永久持有的成果</label></details><label>修正说明（可不填）<input name="reason" maxlength="600" placeholder="例如：补记正文收入后的余额，或纠正遗漏扣款"></label><details><summary>高级：资源补充与预支规则</summary>${resources.map(r => `<label>${esc(r.name)}允许的最低余额<input name="floor:${esc(r.id)}" ${link?.bindings[`${power.id}:${r.id}`] ? 'readonly' : ''} value="${esc(r.floor ?? '0')}" inputmode="decimal"></label>`).join('')}<label>新增正文定义的资源名<input name="resourceName" maxlength="200" placeholder="没有自动识别到的实际货币或次数"></label><label>新增资源余额<input name="resourceBalance" inputmode="decimal" placeholder="留空为未知"></label></details>${btn('save-baseline', resources.length ? '保存手动修正' : '保存并返回操作台', 'wjwk-primary')}</form>`);
  }
  balanceRow(resource, finding, inputName, boundPath = null) {
    const value = resource.balance ?? finding?.balance ?? '';
    return `<article class="wjwk-balance-row"><label>${esc(resource.name)}<input name="${esc(inputName)}" value="${esc(value)}" inputmode="decimal" placeholder="直接填入当前余额" data-balance-unknown="${resource.balance === null}" ${boundPath ? 'readonly aria-readonly="true"' : ''}></label><p class="wjwk-muted">${boundPath ? `已绑定角色字段 ${esc(boundPath)}，此处只读；点“刷新角色余额”更新。` : resource.balance !== null ? `当前账本：${esc(resource.balance)}${finding ? `；聊天候选：${esc(finding.balance)}（可手动采用）` : ''}` : finding ? `来源：${esc(finding.source)} · 原文：${esc(finding.evidence || finding.balance)}` : '聊天中未找到明确数值，请填写实际余额。'}</p>${finding&&!boundPath?btn('adopt-balance-candidate',`采用聊天候选 ${finding.balance}`,'wjwk-secondary',false,`data-input="${esc(inputName)}" data-value="${esc(finding.balance)}"`):''}</article>`;
  }
  fillZeroBalances(form) { for (const field of form.querySelectorAll('[data-balance-unknown="true"]')) if (!field.value.trim()) field.value = '0'; const reason = form.querySelector('[name="reason"]'); if (reason && !reason.value) reason.value = '玩家明确将空白的未确认余额设为0'; }
  applyBalanceFindings(power, findings, form) {
    for (const r of Object.values(power.resources)) {
      const finding = findings[r.id], field = [...form.querySelectorAll('input')].find(input => input.name === `balance:${r.id}`);
      if (field && finding && !field.readOnly && !field.value.trim()) field.value = finding.balance;
      const source = field?.closest('.wjwk-balance-row')?.querySelector('p');
      if(field&&finding&&!field.readOnly){const row=field.closest('.wjwk-balance-row');let adopt=row.querySelector('[data-action="adopt-balance-candidate"]');if(!adopt){row.insertAdjacentHTML('beforeend',btn('adopt-balance-candidate',`采用聊天候选 ${finding.balance}`,'wjwk-secondary',false,`data-input="${esc(field.name)}" data-value="${esc(finding.balance)}"`));}else{adopt.dataset.value=finding.balance;adopt.textContent=`采用聊天候选 ${finding.balance}`;}}
      if (source && finding && !field.readOnly) source.textContent = `聊天候选 ${finding.balance} · ${finding.source} · 原文：${finding.evidence || finding.balance}`;
    }
    const summary=form.querySelector('[data-balance-summary]');if(summary){const resources=Object.values(power.resources);summary.textContent=`已识别 ${resources.length} 项资源，聊天中找到 ${resources.filter(r=>findings[r.id]).length} 项余额候选，保存后生效。`;}
  }
  openArchiveEditor() { const editor=this.modal.querySelector('[data-archive-edit]'); if(editor){editor.open=true;editor.scrollIntoView({block:'nearest'});editor.querySelector('input,textarea')?.focus();} }
  showBalances(powers, findings, link = null) { this.dialog('全部已接入词条 · 当前余额', `<form><p class="wjwk-muted">核对当前聊天的全部资源余额。</p>${powers.map(p => `<section class="wjwk-balance-group"><h3>${esc(p.name)}</h3>${Object.values(p.resources).map(r => this.balanceRow(r, findings[p.id]?.[r.id], `balance:${p.id}:${r.id}`, link?.bindings[`${p.id}:${r.id}`])).join('') || '<p class="wjwk-muted">无固定数值资源。</p>'}</section>`).join('')}${btn('save-balances', '确认并保存这些余额', 'wjwk-primary')}</form>`); }
  showSync(events, state, message, receipts=[]) {
    const balances=receipts.map(r=>`<p>万界网购 · 第 ${r.index+1} 层兑换点：${esc(state.powers[r.powerId].resources[r.resourceId].balance??'未确认')} → ${esc(r.after)}</p>`).join('');
    this.dialog('新增剧情 · 核算预览', `<p>${esc(message || '请核对新增事实、投入与收益。')}</p>${balances}${events.map(op => `<article class="wjwk-receipt"><strong>${esc(state.powers[op.powerId].name)} · ${esc(op.label)}</strong><ul>${op.costs.map(c => `<li>投入：${esc(resText(state.powers[op.powerId], c))}</li>`).join('')}${op.effects.map(e => `<li>${esc(effectText(e))}</li>`).join('')}</ul><details><summary>新增叙事证据</summary>${op.evidence.map(e => `<p>${esc(e)}</p>`).join('')}</details></article>`).join('') || (receipts.length?'':empty('没有可结算的新增事实。确认后仅更新核算进度。'))}${btn('apply-sync', '确认此次核算', 'wjwk-primary')}`);
  }
  showBackupStorage(stats) {
    const detail = stats
      ? '<p>当前账号共 '+stats.count+' 份备份，档案内容约 '+(stats.bytes / 1048576).toFixed(2)+' MiB。</p>'+
        (stats.removed ? '<p>已清理 '+stats.removed+' 份本机副本。</p>' : '')+
        '<p>可清理 '+stats.eligible+' 份其他聊天的副本。只清理酒馆已确认保存的档案，当前聊天和未确认的备份会保留。</p>'+
        btn('backup-clean','清理已确认的副本','wjwk-warning',!stats.eligible)
      : '<p>浏览器未提供 IndexedDB，武库会尝试使用原来的本机存储。</p>';
    this.dialog('本机备份空间',(stats?.fallback?'<p>最近一次访问备份库失败，请查看保存日志。</p>':'')+detail+'<p>这里只统计武库在 IndexedDB 里的备份。换设备或清理浏览器前，建议先导出完整聊天备份。</p>'+btn('export-all','完整聊天备份','wjwk-secondary'));
  }
  showBackup() { this.dialog('恢复聊天档案', `<p data-wjwk-help>模块备份仅替换对应模块；完整备份会替换本聊天全部插件档案，不影响聊天正文与世界书。</p>${btn('export', '先导出现有档案', 'wjwk-secondary')}<label class="wjwk-file-button">选择模块或完整备份 JSON<input type="file" accept=".json,application/json" data-backup-file></label>`); }
  showDeletePower(power) {
    this.dialog('删除已接入词条', `<p>删除当前聊天中的「${esc(power.name)}」？</p><p>将移除此词条在本聊天的余额、背包与长期档案（不影响正文、世界书与其他聊天）。</p><p>如需找回，请先导出备份。</p>${btn('export', '先导出档案备份', 'wjwk-secondary')}${btn('dialog-close', '取消', 'wjwk-secondary')}${btn('confirm-delete-power', '确认删除此词条', 'wjwk-warning')}`, { className: 'wjwk-danger-dialog' });
  }
  showRestorePreview(data,module=null) { this.dialog('确认恢复档案', `<p>恢复范围：${module?esc(MODULE_NAMES[module])+'（保留其他模块）':'完整聊天（替换全部模块）'}，共 ${Object.keys(data.powers).length} 个词条、${data.transactions.length} 条记录。恢复后角色 MVU 绑定需重新接入核对。</p>${btn('confirm-restore', module?'只恢复'+MODULE_NAMES[module]:'替换全部模块档案', 'wjwk-warning')}`, { className: 'wjwk-danger-dialog' }); }
  setupDrag() {
    const fab = this.root.querySelector('.wjwk-fab'); let start = null;
    const place = pos => { if (!pos) return; const x = Math.max(8, Math.min(innerWidth - fab.offsetWidth - 8, pos.x)), y = Math.max(8, Math.min(innerHeight - fab.offsetHeight - 8, pos.y)); fab.style.left = `${x}px`; fab.style.top = `${y}px`; fab.style.right = 'auto'; fab.style.bottom = 'auto'; };
    this.positionFrame = requestAnimationFrame(() => place(this.settings().position));
    const options = { signal: this.eventController.signal };
    fab.addEventListener('pointerdown', event => { if (event.button !== 0) return; const r = fab.getBoundingClientRect(); start = { x: event.clientX, y: event.clientY, left: r.left, top: r.top }; this.dragged = false; fab.setPointerCapture(event.pointerId); }, options);
    fab.addEventListener('pointermove', event => { if (!start) return; const dx = event.clientX - start.x, dy = event.clientY - start.y; if (Math.hypot(dx, dy) > 6) this.dragged = true; if (this.dragged) place({ x: start.left + dx, y: start.top + dy }); }, options);
    const end = () => { if (start && this.dragged) { const r = fab.getBoundingClientRect(); this.action('save-position', { x: r.left, y: r.top }); } start = null; };
    fab.addEventListener('pointerup', end, options); fab.addEventListener('pointercancel', end, options);
    addEventListener('resize', () => { if (fab.style.left) { const r = fab.getBoundingClientRect(); place({ x: r.left, y: r.top }); } }, options);
  }
}

Object.assign(WorkbenchUI.prototype,taishiUIMethods({esc,btn,empty}),taishiLayoutUIMethods({esc,btn}),taishiStructureUI({esc,btn}),referenceUIMethods);

Object.assign(WorkbenchUI.prototype,runtimeLogUIMethods);

Object.assign(WorkbenchUI.prototype,taishiControlUI({esc,btn}),uiEnhancementMethods({esc,btn,empty}));
