import {estimateSubject} from './segment.js';
import {addPhoto, listPhotos, readFile, readMask, removePhoto, saveMask, savePhoto, setPhotoRemoval} from './history.js';
import {downloadBlob} from './download.js';
import {openShare} from './share.js';
import {applyDocument, getLang, setLang, t} from './i18n.js';

const icons = {
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  logo: '<path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/><path d="m14 13 5-5" stroke-width="3"/>',
  share: '<path d="M12 16V3m-4 4 4-4 4 4M5 11H3v10h18V11h-2"/>',
  guide: '<path d="M12 5v15M3 4h5c2 0 4 1 4 3 0-2 2-3 4-3h5v14h-5c-2 0-4 1-4 2 0-1-2-2-4-2H3z"/>',
  history: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14m8-14v14M3 10h5m8 0h5M3 14h5m8 0h5"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  folder: '<path d="M3 19V5h6l2 2h10v12z"/>',
  eye: '<path d="M2 12c4-7 16-7 20 0-4 7-16 7-20 0Z"/><circle cx="12" cy="12" r="2.5"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  brush: '<path d="m11 15 9-9a2.1 2.1 0 0 0-3-3l-9 9m3 3c0 4-4 6-8 5 2-1 1-3 2-5 1-2 4-3 6 0Z"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',
  person: '<circle cx="12" cy="8" r="3"/><path d="M6 19c0-4 2-6 6-6s6 2 6 6M3 9V3h6m6 0h6v6m0 6v6h-6M3 15v6h6"/>',
  style: '<path d="m12 3 2.1 5.7L20 11l-5.9 2.3L12 19l-2.1-5.7L4 11l5.9-2.3z"/><path d="M19 3v4M17 5h4"/>',
  export: '<path d="M12 3v12m-4-4 4 4 4-4M4 19h16"/>',
  compare: '<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M12 3v18"/>',
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}
function button(action, label, symbol, extra = '') {
  const symbolOnly = extra.includes('icon-only');
  return '<button type="button" class="btn ' + extra + '" data-action="' + action + '"' +
    (symbolOnly ? ' aria-label="' + label + '" title="' + label + '"' : '') + '>' +
    (symbol ? icon(symbol) : '') + (symbolOnly ? '' : label) + '</button>';
}
function historyButton() {
  return '<button type="button" class="btn" data-action="toggleHistory" aria-controls="photo-history" hidden>' +
    icon('history') + t('history') + ' <span data-history-count></span></button>';
}
function header() {
  return '<header class="app-head"><div class="brand"><div class="mark">' + icon('logo') + '</div><h1>' + t('brand') + '</h1></div>' +
    '<div class="head-actions"><button type="button" class="btn primary header-import" data-action="open" aria-label="' + t('importPhoto') + '">' +
    icon('folder') + '<span>' + t('importButton') + '</span></button>' +
    '<button type="button" class="btn" data-action="export" disabled>' + t('export') + '</button>' +
    '<button type="button" class="btn lang-toggle" data-action="lang" aria-label="' + t('langToggleLabel') + '">' + t('langToggle') + '</button>' +
    '<button type="button" class="btn icon-only more-button" popovertarget="editor-more" aria-controls="editor-more" aria-label="' + t('moreActions') + '">' + icon('more') + '</button></div>' +
    '<div id="editor-more" class="editor-more" popover role="group" aria-label="' + t('moreActions') + '">' +
    button('original', t('compareOriginal'), 'eye') + button('compare', t('compareSplit'), 'compare') +
    button('sideBySide', t('sideBySide'), 'compare') + historyButton() +
    button('tutorial', t('tutorial'), 'guide') + button('share', t('shareTool'), 'share') + '</div></header>';
}
function stepper(axis, label) {
  return '<div class="layout-row"><span class="control-label">' + label + '</span><div class="stepper" role="group" aria-label="' + t('countLabel', {label}) + '">' +
    '<button type="button" data-axis="' + axis + '" data-step="-1" aria-label="' + t('decreaseCount', {label}) + '">−</button>' +
    '<output data-count="' + axis + '" aria-live="polite"></output>' +
    '<button type="button" data-axis="' + axis + '" data-step="1" aria-label="' + t('increaseCount', {label}) + '">+</button></div></div>';
}
function field(key, label, min, max, step) {
  return '<div class="field"><div class="range-label"><label for="' + key + '">' + label +
    '</label><output data-value="' + key + '" for="' + key + '"></output></div>' +
    '<input data-range="' + key + '" id="' + key + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '"></div>';
}
const widthControl = () => field('width', t('lineWidth'), .3, 4, .1);
const insetControl = () => field('inset', t('frameInset'), 1, 18, .5);
const fileName = () => '<div class="filename">' + icon('folder') + '<span data-filename></span></div>';
function brushTools() {
  return button('add', t('keep'), null) + button('erase', t('erase'), null) +
    button('undo', t('undoStroke'), 'reset', 'icon-only') + button('finish', t('viewGrid'), null, 'primary');
}
function preview() {
  return '<section class="workstage" aria-label="' + t('photoPreview') + '"><div class="workspace-meta">' + fileName() +
    '<p class="subtle workspace-status" role="status" data-workspace-status></p></div>' +
    '<div class="main-image"><div class="image-wrap" data-photo-wrap hidden>' +
    '<canvas data-image="result" role="img" aria-label="' + t('photoPreview') + '" tabindex="-1"></canvas>' +
    '<span class="compare-tag before" data-compare-tag hidden>' + t('compareBefore') + '</span>' +
    '<span class="compare-tag after" data-compare-tag hidden>' + t('compareAfter') + '</span>' +
    '<span class="brush-cursor" data-brush-cursor aria-hidden="true"></span></div>' +
    '<div class="removal-recovery" hidden><span data-removal-message role="status"></span>' +
    button('restore', t('undo'), null) + '</div>' +
    '<p id="mask-keys" class="sr-only">' + t('maskKeys') + '</p>' +
    '<p class="sr-only" data-brush-position role="status"></p>' +
    '<p class="subtle" data-empty>' + t('emptyHint') + '</p></div>' +
    '<section id="photo-history" class="history" aria-label="' + t('editHistory') + '" data-history hidden>' +
    '<button type="button" class="btn history-arrow" data-history-step="-1" aria-label="' + t('prevHistory') + '" hidden>‹</button>' +
    '<div class="filmstrip" data-filmstrip></div>' +
    '<button type="button" class="btn history-arrow" data-history-step="1" aria-label="' + t('nextHistory') + '" hidden>›</button>' +
    '<button type="button" class="btn text" data-action="remove">' + t('removeFromHistory') + '</button></section></section>';
}
function footer() {
  return '<footer class="editor-footer subtle"><a href="https://github.com/holynova/photo-breakout">GitHub</a><span class="numbers">' + stage.dataset.version + '</span></footer>';
}
function subject() {
  return '<div class="subject-card"><span class="subject-icon">' + icon('person') + '</span>' +
    '<strong>' + t('subjectCutout') + '</strong><span class="subtle" role="status" data-mask-status></span></div>' +
    '<div class="style-section"><div class="section-head"><span class="control-label">' + t('subjectKind') + '</span></div>' +
    segmented('data-subject-mode', [['person', t('subjectPerson')], ['pet', t('subjectPet')], ['both', t('subjectBoth')]]) +
    '<p class="subtle">' + t('subjectModeHint') + '</p></div>';
}
function segmented(attribute, options) {
  return '<div class="segmented" role="group">' + options.map(([value, label]) =>
    '<button type="button" ' + attribute + '="' + value + '" aria-pressed="false">' + label + '</button>'
  ).join('') + '</div>';
}
function styleTools() {
  return '<div class="style-section"><div class="section-head"><span class="control-label">' + t('presets') + '</span></div>' +
    '<div class="preset-list" data-presets></div></div>' +
    '<div class="style-section"><div class="section-head"><span class="control-label">' + t('lineStyle') + '</span></div>' +
    '<div class="style-row"><label for="lineColor">' + t('lineColor') + '</label>' +
    '<input type="color" id="lineColor" data-color="lineColor" value="#ffffff" aria-label="' + t('lineColor') + '"></div>' +
    '<div class="tool-sliders single">' + field('lineOpacity', t('lineOpacity'), .2, 1, .05) + '</div>' +
    segmented('data-line-style', [['solid', t('lineSolid')], ['dashed', t('lineDashed')], ['double', t('lineDouble')]]) + '</div>' +
    '<div class="style-section"><div class="section-head"><span class="control-label">' + t('frameSection') + '</span></div>' +
    '<button type="button" class="toggle-chip" data-frame-toggle aria-pressed="true">' + t('frame') + '</button>' +
    '<div class="style-row"><label for="frameColor">' + t('frameColor') + '</label>' +
    '<input type="color" id="frameColor" data-color="frameColor" value="#ffffff" aria-label="' + t('frameColor') + '"></div>' +
    '<div class="tool-sliders single">' + field('frameBottom', t('frameBottom'), 0, 15, .5) + '</div></div>' +
    '<div class="style-section"><div class="section-head"><span class="control-label">' + t('subjectEffect') + '</span></div>' +
    segmented('data-subject-effect', [['none', t('effectNone')], ['shadow', t('effectShadow')], ['outline', t('effectOutline')], ['glow', t('effectGlow')]]) + '</div>' +
    '<div class="style-section"><div class="section-head"><span class="control-label">' + t('background') + '</span></div>' +
    segmented('data-background', [['original', t('backgroundOriginal')], ['blur', t('backgroundBlurOption')], ['solid', t('backgroundSolidOption')], ['transparent', t('backgroundTransparentOption')]]) +
    '<div class="style-row"><label for="backgroundColor">' + t('backgroundColor') + '</label>' +
    '<input type="color" id="backgroundColor" data-color="backgroundColor" value="#ffffff" aria-label="' + t('backgroundColor') + '"></div>' +
    '<div class="tool-sliders single">' + field('backgroundBlur', t('backgroundBlurStrength'), 0, 30, 1) + '</div>' +
    '<p class="subtle">' + t('backgroundHint') + '</p></div>' +
    '<div class="style-section"><div class="section-head"><span class="control-label">' + t('decoration') + '</span></div>' +
    '<div class="field"><label for="titleText">' + t('titleText') + '</label>' +
    '<input type="text" id="titleText" data-text="titleText" maxlength="40" placeholder="' + t('titlePlaceholder') + '" autocomplete="off"></div>' +
    '<div class="style-row"><label for="titleColor">' + t('titleColor') + '</label>' +
    '<input type="color" id="titleColor" data-color="titleColor" value="#ffffff" aria-label="' + t('titleColor') + '"></div>' +
    '<div class="title-position-row"><span class="control-label">' + t('titlePosition') + '</span>' +
    segmented('data-title-pos', [['top', t('titleTop')], ['bottom', t('titleBottom')]]) + '</div>' +
    '<div class="tool-sliders single">' + field('titleSize', t('titleSize'), 2, 16, .5) + '</div>' +
    '<p class="subtle">' + t('titleHint') + '</p></div>';
}
function exportTools() {
  const sizes = [1200, 1800, 2400].map(value => '<option value="' + value + '">' + value + ' px</option>').join('');
  const formats = [['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']].map(([value, label]) =>
    '<option value="' + value + '">' + label + '</option>').join('');
  const aspects = [['original', t('aspectOriginal')], ['1:1', '1:1'], ['3:4', '3:4'], ['4:5', '4:5'], ['9:16', '9:16'], ['4:3', '4:3'], ['16:9', '16:9']].map(([value, label]) =>
    '<option value="' + value + '">' + label + '</option>').join('');
  return '<div class="field"><label for="exportSize">' + t('exportSize') + '</label><select id="exportSize" data-export="exportSize">' + sizes + '</select></div>' +
    '<div class="field"><label for="exportFormat">' + t('exportFormat') + '</label><select id="exportFormat" data-export="exportFormat">' + formats + '</select></div>' +
    '<div class="field"><label for="exportAspect">' + t('exportAspect') + '</label><select id="exportAspect" data-export="exportAspect">' + aspects + '</select></div>' +
    '<p class="subtle">' + t('exportHint') + '</p>';
}
const tools = {grid: ['grid', 'grid'], style: ['styleTab', 'style'], mask: ['cutout', 'brush'], export: ['exportTab', 'export']};
function gridTools() {
  return '<div class="layout-controls">' + stepper('rows', t('rows')) + stepper('columns', t('columns')) + '</div>' +
    '<div class="tool-sliders">' + widthControl() + insetControl() + '</div>';
}
function editor() {
  return '<div class="app work">' + header() + '<main class="workbody">' + preview() +
    '<aside class="inspector" aria-label="' + t('inspector') + '">' +
    '<div class="tool-head"><div class="tool-switch" role="group" aria-label="' + t('editorTools') + '">' +
    Object.entries(tools).map(([key, [labelKey, symbol]]) =>
      '<button type="button" data-panel-button="' + key + '" aria-controls="tool-' + key + '">' + icon(symbol) + t(labelKey) + '</button>'
    ).join('') + '</div><div class="tool-actions">' + button('reset', t('resetGrid'), 'reset', 'icon-only') +
    button('collapse', t('collapseTools'), 'down', 'icon-only') + '</div></div>' +
    '<div class="tool-panels">' +
    '<div id="tool-grid" class="tool-panel" data-panel="grid">' + gridTools() + '</div>' +
    '<div id="tool-style" class="tool-panel" data-panel="style" inert>' + styleTools() + '</div>' +
    '<div id="tool-mask" class="tool-panel" data-panel="mask" inert>' + subject() +
    '<div class="mobile-brush" data-brush-tools inert>' + brushTools() + '</div>' +
    '<div class="mask-instruction" data-brush-tools inert><p class="subtle">' + t('maskInstruction') + '</p>' +
    button('focusMask', t('keyboardTouchUp'), null, 'text') + '</div></div>' +
    '<div id="tool-export" class="tool-panel" data-panel="export" inert>' + exportTools() + '</div></div>' +
    footer() + '</aside></main></div>';
}

const stage = document.getElementById('stage');
const phone = matchMedia('(max-width: 700px), (orientation: landscape) and (max-height: 480px) and (max-width: 960px)');
const defaults = {
  rows: 3, columns: 3, width: 1.4, inset: 6,
  lineColor: '#ffffff', lineOpacity: 1, lineStyle: 'solid', subjectEffect: 'none',
  frame: false, frameColor: '#ffffff', frameBottom: 0,
  background: 'original', backgroundBlur: 12, backgroundColor: '#ffffff',
  titleText: '', titleColor: '#ffffff', titlePos: 'bottom', titleSize: 5.5,
};
const exportDefaults = {exportSize: 1800, exportFormat: 'image/png', exportAspect: 'original'};
const exportKey = 'photo-breakout-export';
const presetKey = 'photo-breakout-presets';
const builtInPresets = [
  {id: 'classic', nameKey: 'presetClassic', settings: {...defaults}},
  {id: 'bars', nameKey: 'presetBars', settings: {...defaults, rows: 1, columns: 4, width: 3, inset: 6}},
  {id: 'two', nameKey: 'presetTwo', settings: {...defaults, rows: 2, columns: 2, width: 3.2, inset: 8}},
  {id: 'dense', nameKey: 'presetDense', settings: {...defaults, rows: 4, columns: 6, width: 1.8, inset: 4}},
  {id: 'black', nameKey: 'presetBlack', settings: {...defaults, lineColor: '#1b1b1b'}},
  {id: 'shadow', nameKey: 'presetShadow', settings: {...defaults, subjectEffect: 'shadow'}},
  {id: 'blur', nameKey: 'presetBlur', settings: {...defaults, background: 'blur', backgroundBlur: 12, subjectEffect: 'shadow'}},
  {id: 'sticker', nameKey: 'presetSticker', settings: {...defaults, background: 'transparent', rows: 1, columns: 1, frame: false}},
  {id: 'polaroid', nameKey: 'presetPolaroid', settings: {...defaults, frame: true, inset: 5, frameBottom: 12, width: 1.2, titleText: 'MEMORIES', titleColor: '#2b2b2b', titlePos: 'bottom', titleSize: 5.5}},
  {id: 'magazine', nameKey: 'presetMagazine', settings: {...defaults, width: 1.8, lineOpacity: .9, subjectEffect: 'shadow', titleText: 'MAGAZINE', titlePos: 'top', titleSize: 11}},
  {id: 'film', nameKey: 'presetFilm', settings: {...defaults, frame: true, frameColor: '#111111', inset: 7, width: 1.2, lineColor: '#f4f0e6'}},
  {id: 'thin', nameKey: 'presetThin', settings: {...defaults, frame: true, inset: 4, width: .5, lineOpacity: .9}},
];
function loadExportPrefs() {
  const prefs = {...exportDefaults};
  try {
    const saved = JSON.parse(localStorage.getItem(exportKey) || 'null');
    if (saved) {
      if ([1200, 1800, 2400].includes(saved.exportSize)) prefs.exportSize = saved.exportSize;
      if (['image/png', 'image/jpeg', 'image/webp'].includes(saved.exportFormat)) prefs.exportFormat = saved.exportFormat;
      if (['original', '1:1', '3:4', '4:5', '9:16', '4:3', '16:9'].includes(saved.exportAspect)) prefs.exportAspect = saved.exportAspect;
    }
  } catch { /* Use defaults when storage is blocked. */ }
  return prefs;
}
function saveExportPrefs() {
  try { localStorage.setItem(exportKey, JSON.stringify(exportPrefs)); } catch { /* The choice still applies for this visit. */ }
}
const exportPrefs = loadExportPrefs();
const state = {...defaults, original: false, brush: null, panel: 'grid', maskStatus: 'empty', filename: '', subjectMode: 'person', compare: false, split: .5};
const photo = document.createElement('canvas');
const mask = document.createElement('canvas');
const maskView = document.createElement('canvas');
const foreground = document.createElement('canvas');
const lines = document.createElement('canvas');
const effect = document.createElement('canvas');
const silhouette = document.createElement('canvas');
const background = document.createElement('canvas');
const result = document.createElement('canvas');
const scratch = {foreground, lines, effect, silhouette, background};
let sourceImage;
const undoStack = [];
const statusBar = document.getElementById('status');
const fileInput = document.getElementById('local-file');
const guide = document.getElementById('guide-dialog');
const guideImport = guide.querySelector('[data-guide-import]');
const compareDialog = document.getElementById('compare-dialog');
const compareOriginalCanvas = document.getElementById('compare-original-canvas');
const compareResultCanvas = document.getElementById('compare-result-canvas');
const maskStatusKeys = {empty: 'maskEmpty', preparing: 'maskPreparing', ready: 'maskReady', manual: 'maskManual'};
const entries = new Map();
const thumbnailUrls = new Map();
const pendingMasks = new Map();
const pendingSettings = new Map();
const pendingRemovals = new Map();
const removalWindow = 20000;
const brushPosition = {x: .5, y: .5};
const lastPhotoKey = 'photo-breakout-active-photo';
const tutorialSeenKey = 'photo-breakout-tutorial-seen';
let selectedID;
let showingSample = false;
let historyOpen = false;
let historyPage = 0;
const historyPageSize = 3;
let mobileToolsOpen = false;
let photoRevision = 0;
let detectRevision = 0;
let statusTimer;
let drawFrame;
let activePointer;
let comparePointer;
let splitPointer;
let importing = false;
let importProgress;
let removing = false;
let warnedStorage = false;

async function loadImage(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}
async function loadBlob(blob) {
  const url = URL.createObjectURL(blob);
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}
function setPhoto(image) {
  sourceImage = image;
  const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
  const w = Math.max(1, Math.round(image.naturalWidth * scale));
  const h = Math.max(1, Math.round(image.naturalHeight * scale));
  for (const canvas of [photo, foreground, lines, effect, silhouette, background, result]) {
    canvas.width = w;
    canvas.height = h;
  }
  const maskScale = Math.min(1, 1024 / Math.max(w, h));
  for (const canvas of [mask, maskView]) {
    canvas.width = Math.max(1, Math.round(w * maskScale));
    canvas.height = Math.max(1, Math.round(h * maskScale));
  }
  photo.getContext('2d').drawImage(image, 0, 0, w, h);
  photo.dataset.ready = 'true';
  undoStack.length = 0;
  brushPosition.x = brushPosition.y = .5;
  sync();
}
function showStatus(message, duration = 4200) {
  clearTimeout(statusTimer);
  statusBar.textContent = message;
  statusBar.hidden = false;
  if (duration) statusTimer = setTimeout(() => { statusBar.hidden = true; }, duration);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
}
function customPresets() {
  try {
    const list = JSON.parse(localStorage.getItem(presetKey) || '[]');
    return Array.isArray(list) ? list.filter(item => item && typeof item.id === 'string' && typeof item.name === 'string' && item.settings) : [];
  } catch {
    return [];
  }
}
function persistPresets(list) {
  try {
    localStorage.setItem(presetKey, JSON.stringify(list));
    return true;
  } catch {
    showStatus(t('presetSaveError'));
    return false;
  }
}
function renderPresets() {
  const list = stage.querySelector('[data-presets]');
  if (!list) return;
  const chips = builtInPresets.map(preset =>
    '<button type="button" class="preset-chip" data-preset="' + preset.id + '">' + escapeHTML(t(preset.nameKey)) + '</button>');
  for (const preset of customPresets()) {
    chips.push('<span class="preset"><button type="button" class="preset-chip" data-preset="' + escapeHTML(preset.id) + '">' +
      escapeHTML(preset.name) + '</button><button type="button" class="preset-del" data-delete-preset="' + escapeHTML(preset.id) +
      '" aria-label="' + escapeHTML(t('presetDelete', {name: preset.name})) + '">×</button></span>');
  }
  chips.push('<button type="button" class="preset-chip add" data-action="savePreset">+ ' + escapeHTML(t('savePreset')) + '</button>');
  list.innerHTML = chips.join('');
}
function applyPreset(id) {
  const preset = builtInPresets.find(item => item.id === id) ?? customPresets().find(item => item.id === id);
  if (!preset) return;
  for (const key of Object.keys(defaults)) {
    state[key] = Object.hasOwn(preset.settings, key) ? preset.settings[key] : defaults[key];
  }
  state.original = false;
  saveSettings();
  sync();
}
function saveCurrentPreset() {
  const name = prompt(t('presetNamePrompt'), t('presetDefaultName', {n: customPresets().length + 1}));
  if (!name?.trim()) return;
  const list = customPresets();
  const settings = Object.fromEntries(Object.keys(defaults).map(key => [key, state[key]]));
  list.push({id: crypto.randomUUID(), name: name.trim().slice(0, 24), settings});
  if (persistPresets(list)) {
    renderPresets();
    showStatus(t('presetSaved'));
  }
}
function deleteCustomPreset(id) {
  if (persistPresets(customPresets().filter(item => item.id !== id))) renderPresets();
}
function setMask(alphaImage) {
  const ctx = mask.getContext('2d');
  ctx.clearRect(0, 0, mask.width, mask.height);
  ctx.drawImage(alphaImage, 0, 0, mask.width, mask.height);
}
function clearMask() {
  mask.getContext('2d').clearRect(0, 0, mask.width, mask.height);
}
function rememberPhoto(id) {
  try {
    if (id) localStorage.setItem(lastPhotoKey, id);
    else localStorage.removeItem(lastPhotoKey);
  } catch { /* History still works in this visit. */ }
}
function warnStorage(saved) {
  if (saved || warnedStorage) return;
  warnedStorage = true;
  showStatus(t('storageWarning'));
}
function saveSettings() {
  const id = selectedID;
  const entry = entries.get(id);
  if (!entry || removing) return;
  const gridSettings = Object.fromEntries(Object.keys(defaults).map(key => [key, state[key]]));
  entry.settings = {...entry.settings, ...gridSettings, subjectMode: state.subjectMode};
  const snapshot = {...entry};
  const pending = Promise.resolve(pendingSettings.get(id)).then(() => savePhoto(snapshot));
  pendingSettings.set(id, pending);
  pending.then(saved => {
    if (pendingSettings.get(id) === pending) pendingSettings.delete(id);
    warnStorage(saved);
  });
}
function commitMask(shouldCapture = true) {
  const id = selectedID;
  if (!entries.has(id) || removing) return;
  const status = state.maskStatus;
  const snapshot = shouldCapture ? new Promise(resolve => mask.toBlob(resolve)) : Promise.resolve(null);
  const pending = Promise.all([pendingMasks.get(id), snapshot]).then(([,blob]) => saveMask(id, {status, blob}));
  pendingMasks.set(id, pending);
  pending.then(saved => {
    if (pendingMasks.get(id) === pending) pendingMasks.delete(id);
    warnStorage(saved);
  });
}
function finishStroke() {
  if (!activePointer) return;
  activePointer = undefined;
  commitMask();
}
function setPanel(panel) {
  endComparison();
  finishStroke();
  state.panel = panel;
  state.original = false;
  state.brush = panel === 'mask' && photo.dataset.ready && state.maskStatus !== 'preparing' ? 'add' : null;
}
async function openPhoto(id, {showTools = false} = {}) {
  const entry = entries.get(id);
  if (!entry) return;
  finishStroke();
  const revision = ++photoRevision;
  selectedID = id;
  showingSample = false;
  mobileToolsOpen = showTools;
  rememberPhoto(id);
  delete photo.dataset.ready;
  for (const key of Object.keys(defaults)) state[key] = entry.settings?.[key] ?? defaults[key];
  Object.assign(state, {filename: entry.name, maskStatus: 'preparing', subjectMode: entry.settings?.subjectMode ?? 'person'});
  setPanel('grid');
  sync();
  let image;
  let saved;
  try {
    [image, saved] = await Promise.all([
      readFile(id).then(loadBlob),
      Promise.resolve(pendingMasks.get(id)).then(() => readMask(id)).catch(() => undefined),
    ]);
  } catch {
    if (revision !== photoRevision) return;
    state.maskStatus = 'empty';
    sync();
    showStatus(t('readPhotoError'));
    return;
  }
  if (revision !== photoRevision) return;
  setPhoto(image);
  const decodedMask = saved?.blob ? await loadBlob(saved.blob).catch(() => undefined) : undefined;
  if (revision !== photoRevision) return;
  if (decodedMask || (saved?.status === 'manual' && !saved.blob)) {
    if (decodedMask) setMask(decodedMask);
    else clearMask();
    state.maskStatus = saved.status;
  } else {
    const matte = await estimateSubject(image, state.subjectMode).catch(() => null);
    if (revision !== photoRevision) return;
    if (matte) setMask(matte);
    else clearMask();
    state.maskStatus = matte ? 'ready' : 'manual';
    commitMask(Boolean(matte));
  }
  if (state.panel === 'mask') state.brush = 'add';
  sync();
}
async function openSample() {
  finishStroke();
  const revision = ++photoRevision;
  selectedID = undefined;
  showingSample = false;
  historyOpen = false;
  mobileToolsOpen = true;
  rememberPhoto();
  delete photo.dataset.ready;
  Object.assign(state, defaults, {filename: '', maskStatus: 'empty', subjectMode: 'person'});
  setPanel('grid');
  sync();

  try {
    const [image, matte] = await Promise.all([
      loadImage(new URL('../sample/snow.jpg', import.meta.url)),
      loadImage(new URL('../sample/snow-mask.png', import.meta.url)),
    ]);
    if (revision !== photoRevision) return;
    showingSample = true;
    state.filename = t('sampleName');
    state.maskStatus = 'ready';
    setPhoto(image);
    setMask(matte);
    if (state.panel === 'mask') state.brush = 'add';
    sync();
  } catch {
    if (revision === photoRevision) showStatus(t('sampleLoadError'));
  }
}
async function redetectSubject() {
  if (!photo.dataset.ready || !sourceImage || state.maskStatus === 'preparing') return;
  finishStroke();
  const photoRev = photoRevision;
  const detectionRev = ++detectRevision;
  state.maskStatus = 'preparing';
  state.original = false;
  sync();
  const matte = await estimateSubject(sourceImage, state.subjectMode).catch(() => null);
  if (photoRev !== photoRevision || detectionRev !== detectRevision) return;
  if (matte) setMask(matte);
  else clearMask();
  state.maskStatus = matte ? 'ready' : 'manual';
  commitMask(Boolean(matte));
  sync();
}
function thumbnailFor(image) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const size = Math.min(image.naturalWidth, image.naturalHeight);
  canvas.getContext('2d').drawImage(image, (image.naturalWidth-size)/2, (image.naturalHeight-size)/2, size, size, 0, 0, 128, 128);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .79));
}
function refreshHistory({showSelected = false} = {}) {
  const strip = stage.querySelector('[data-filmstrip]');
  const scroll = strip.scrollLeft;
  const ordered = [...entries.values()].sort((a,b) => b.createdAt - a.createdAt);
  const selectedIndex = showSelected ? ordered.findIndex(entry => entry.id === selectedID) : -1;
  if (selectedIndex >= 0 && phone.matches) historyPage = Math.floor(selectedIndex / historyPageSize);
  historyPage = Math.min(historyPage, Math.max(0, Math.ceil(ordered.length / historyPageSize) - 1));
  const offset = historyPage * historyPageSize;
  const visible = phone.matches ? ordered.slice(offset, offset + historyPageSize) : ordered;
  const items = visible.map(entry => {
    const item = document.createElement('button');
    item.type = 'button';
    item.dataset.photo = entry.id;
    item.title = entry.name;
    item.setAttribute('aria-label', t('openPhoto', {name: entry.name}));
    if (entry.thumbnail) {
      if (!thumbnailUrls.has(entry.id)) thumbnailUrls.set(entry.id, URL.createObjectURL(entry.thumbnail));
      const preview = new Image();
      preview.src = thumbnailUrls.get(entry.id);
      preview.alt = '';
      item.append(preview);
    }
    const label = document.createElement('span');
    label.textContent = entry.name;
    item.append(label);
    return item;
  });
  strip.replaceChildren(...items);
  strip.scrollLeft = scroll;
}
function latestRemoval() {
  return [...pendingRemovals.values()].at(-1);
}
function scheduleRemoval(entry) {
  const expire = () => {
    pendingRemovals.delete(entry.id);
    void removePhoto(entry.id, entry.removedAt);
    syncRecovery();
  };
  const remaining = entry.removedAt + removalWindow - Date.now();
  if (remaining <= 0) return expire();
  pendingRemovals.set(entry.id, {entry, timer: setTimeout(expire, remaining)});
}
function syncRecovery() {
  const recovery = stage.querySelector('.removal-recovery');
  const removal = latestRemoval();
  recovery.hidden = !removal;
  if (!removal) return;
  const label = recovery.querySelector('[data-removal-message]');
  const text = t('removedFromHistory', {name: removal.entry.name});
  if (label.textContent !== text) label.textContent = text;
  recovery.querySelector('[data-action=restore]').disabled = importing || removing;
}
async function deleteSelected() {
  if (importing || removing || !selectedID) return;
  finishStroke();
  const id = selectedID;
  const entry = entries.get(id);
  if (!entry) return;
  const returnFocus = document.activeElement?.dataset.action === 'remove';
  removing = true;
  ++photoRevision;
  sync();
  await Promise.all([pendingMasks.get(id), pendingSettings.get(id)]);
  const removedAt = Date.now();
  const removed = await setPhotoRemoval(id, undefined, removedAt);
  removing = false;
  if (!removed) {
    showStatus(t('removeError'));
    return openPhoto(id);
  }
  entries.delete(id);
  if (thumbnailUrls.has(id)) URL.revokeObjectURL(thumbnailUrls.get(id));
  thumbnailUrls.delete(id);
  scheduleRemoval({...entry, removedAt});
  refreshHistory();
  const next = stage.querySelector('[data-photo]')?.dataset.photo;
  if (next) void openPhoto(next);
  else void openSample();
  if (returnFocus) stage.querySelector('[data-action=restore]').focus({preventScroll: true});
}
async function restoreRemoved() {
  const removal = latestRemoval();
  if (!removal || importing || removing) return;
  const {entry, timer} = removal;
  const {removedAt, ...photo} = entry;
  if (Date.now() >= removedAt + removalWindow) return;
  finishStroke();
  clearTimeout(timer);
  removing = true;
  sync();
  const restored = await setPhotoRemoval(photo.id, removedAt, undefined);
  removing = false;
  pendingRemovals.delete(photo.id);
  if (!restored) {
    scheduleRemoval(entry);
    showStatus(t('restoreError'));
    return sync();
  }
  entries.set(photo.id, photo);
  void openPhoto(photo.id);
  refreshHistory({showSelected: true});
  sync();
  stage.querySelector('.more-button').focus({preventScroll: true});
  showStatus(t('restored'));
}
function sizeCanvas(canvas, width, height) {
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
}
function drawSubjectEffect(out, width, height, maskSource, settings, effectCanvas, silhouetteCanvas) {
  const ectx = effectCanvas.getContext('2d');
  const sctx = silhouetteCanvas.getContext('2d');
  ectx.clearRect(0, 0, width, height);
  sctx.clearRect(0, 0, width, height);
  sctx.globalCompositeOperation = 'source-over';
  sctx.fillStyle = settings.subjectEffect === 'shadow' ? '#000000' : settings.lineColor;
  sctx.fillRect(0, 0, width, height);
  sctx.globalCompositeOperation = 'destination-in';
  sctx.drawImage(maskSource, 0, 0, width, height);
  sctx.globalCompositeOperation = 'source-over';

  const unit = Math.min(width, height);
  ectx.save();
  if (settings.subjectEffect === 'shadow') {
    ectx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ectx.shadowBlur = Math.max(1, unit * .02);
    ectx.shadowOffsetX = 0;
    ectx.shadowOffsetY = Math.max(1, unit * .012);
    ectx.drawImage(silhouetteCanvas, 0, 0);
  } else if (settings.subjectEffect === 'glow') {
    ectx.shadowColor = settings.lineColor;
    ectx.shadowBlur = Math.max(1, unit * .035);
    ectx.shadowOffsetX = 0;
    ectx.shadowOffsetY = 0;
    ectx.drawImage(silhouetteCanvas, 0, 0);
  } else if (settings.subjectEffect === 'outline') {
    const radius = Math.max(1, unit * .0045);
    for (let index = 0; index < 12; index++) {
      const angle = index * Math.PI / 6;
      ectx.drawImage(silhouetteCanvas, Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
  }
  ectx.restore();
  // Keep only the area outside the subject so the effect never covers it.
  ectx.save();
  ectx.globalCompositeOperation = 'destination-out';
  ectx.drawImage(maskSource, 0, 0, width, height);
  ectx.restore();
  out.drawImage(effectCanvas, 0, 0);
}
function drawTitle(out, width, height, settings) {
  const text = (settings.titleText ?? '').trim();
  if (!text) return;
  const unit = Math.min(width, height);
  const pad = settings.frame ? unit * settings.inset / 100 : 0;
  const bottomPad = settings.frame ? pad + unit * (settings.frameBottom ?? 0) / 100 : 0;
  let size = Math.max(8, unit * (settings.titleSize ?? 5.5) / 100);
  const family = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif';
  out.save();
  out.font = '800 ' + size + 'px ' + family;
  out.textAlign = 'center';
  out.textBaseline = 'middle';
  const maxWidth = width * .86;
  const measured = out.measureText(text).width;
  if (measured > maxWidth) {
    size *= maxWidth / measured;
    out.font = '800 ' + size + 'px ' + family;
  }
  const y = settings.titlePos === 'top'
    ? Math.max(pad * .5, size * .9)
    : height - Math.max(bottomPad * .5, size * .9);
  out.shadowColor = 'rgba(0, 0, 0, .42)';
  out.shadowBlur = Math.max(2, size * .18);
  out.shadowOffsetY = Math.max(1, size * .05);
  const color = settings.titleColor || '#ffffff';
  const value = String(color).replace('#', '');
  const full = value.length === 3 ? value.split('').map(char => char + char).join('') : value;
  const red = parseInt(full.slice(0, 2), 16) || 0;
  const green = parseInt(full.slice(2, 4), 16) || 0;
  const blue = parseInt(full.slice(4, 6), 16) || 0;
  const light = red * .299 + green * .587 + blue * .114 > 160;
  out.lineJoin = 'round';
  out.strokeStyle = light ? 'rgba(0, 0, 0, .42)' : 'rgba(255, 255, 255, .85)';
  out.lineWidth = Math.max(1, size * .08);
  out.strokeText(text, width / 2, y, maxWidth);
  out.fillStyle = color;
  out.fillText(text, width / 2, y, maxWidth);
  out.restore();
}
function paintComposite(out, width, height, photoSource, maskSource, settings, layers) {
  const {foreground, lines, effect, silhouette, background} = layers;
  for (const canvas of [foreground, lines, effect, silhouette, background]) sizeCanvas(canvas, width, height);
  const unit = Math.min(width, height);
  const pad = settings.frame ? unit * settings.inset / 100 : 0;
  const bottomPad = settings.frame ? pad + unit * (settings.frameBottom ?? 0) / 100 : 0;
  const boxW = width - pad * 2;
  const boxH = height - pad - bottomPad;

  if (settings.background === 'blur') {
    const bg = background.getContext('2d');
    bg.save();
    bg.clearRect(0, 0, width, height);
    bg.fillStyle = settings.frameColor || '#ffffff';
    bg.fillRect(0, 0, width, height);
    const radius = Math.min(width, height) * settings.backgroundBlur / 1000;
    if (radius > 0 && 'filter' in bg) bg.filter = 'blur(' + radius + 'px)';
    bg.drawImage(photoSource, 0, 0, width, height);
    bg.restore();
  }

  if (settings.background === 'transparent') {
    out.clearRect(0, 0, width, height);
  } else {
    out.fillStyle = settings.frameColor || '#ffffff';
    out.fillRect(0, 0, width, height);
  }

  if (settings.background === 'original') {
    out.drawImage(photoSource, pad, pad, boxW, boxH, pad, pad, boxW, boxH);
  } else if (settings.background === 'blur') {
    out.drawImage(background, pad, pad, boxW, boxH, pad, pad, boxW, boxH);
  } else if (settings.background === 'solid') {
    out.fillStyle = settings.backgroundColor;
    out.fillRect(pad, pad, boxW, boxH);
  }

  const grid = lines.getContext('2d');
  grid.clearRect(0, 0, width, height);
  grid.save();
  grid.globalAlpha = settings.lineOpacity;
  grid.strokeStyle = settings.lineColor;
  const thick = Math.min(width, height) * settings.width / 100;
  const drawLine = (vertical, pos) => {
    if (settings.lineStyle === 'double') {
      const offset = Math.max(thick * .32, .6);
      const lineWidth = Math.max(thick * .34, .75);
      grid.lineCap = 'butt';
      grid.setLineDash([]);
      for (const sign of [-1, 1]) {
        grid.beginPath();
        const shift = offset * sign;
        if (vertical) {
          grid.moveTo(pos + shift, pad);
          grid.lineTo(pos + shift, pad + boxH);
        } else {
          grid.moveTo(pad, pos + shift);
          grid.lineTo(pad + boxW, pos + shift);
        }
        grid.lineWidth = lineWidth;
        grid.stroke();
      }
      return;
    }
    grid.beginPath();
    if (vertical) {
      grid.moveTo(pos, pad);
      grid.lineTo(pos, pad + boxH);
    } else {
      grid.moveTo(pad, pos);
      grid.lineTo(pad + boxW, pos);
    }
    grid.lineWidth = thick;
    grid.lineCap = settings.lineStyle === 'dashed' ? 'round' : 'butt';
    grid.setLineDash(settings.lineStyle === 'dashed' ? [thick * 2.4, thick * 2] : []);
    grid.stroke();
  };
  for (let step = 1; step < settings.columns; step++) drawLine(true, pad + boxW * step / settings.columns);
  for (let step = 1; step < settings.rows; step++) drawLine(false, pad + boxH * step / settings.rows);
  grid.restore();

  const front = foreground.getContext('2d');
  front.clearRect(0, 0, width, height);
  front.drawImage(photoSource, 0, 0, width, height);
  front.globalCompositeOperation = 'destination-in';
  front.drawImage(maskSource, 0, 0, width, height);
  front.globalCompositeOperation = 'source-over';

  out.drawImage(lines, 0, 0);
  out.drawImage(foreground, 0, 0);

  if (settings.subjectEffect !== 'none') {
    drawSubjectEffect(out, width, height, maskSource, settings, effect, silhouette);
  }
  drawTitle(out, width, height, settings);
}
function composite() {
  const out = result.getContext('2d');
  paintComposite(out, photo.width, photo.height, photo, mask, state, scratch);
}
function render() {
  if (!photo.dataset.ready) return;
  const showOriginal = state.original || comparePointer?.held || state.brush || state.maskStatus === 'preparing';
  const splitView = state.compare && !showOriginal;
  stage.querySelectorAll('[data-compare-tag]').forEach(node => { node.hidden = !splitView; });
  if (!showOriginal) composite();
  if (state.brush) {
    const visual = maskView.getContext('2d');
    visual.clearRect(0, 0, maskView.width, maskView.height);
    visual.drawImage(mask, 0, 0);
    visual.globalCompositeOperation = 'source-in';
    visual.fillStyle = 'rgba(119, 245, 157, .42)';
    visual.fillRect(0, 0, maskView.width, maskView.height);
    visual.globalCompositeOperation = 'source-over';
  }
  stage.querySelectorAll('[data-image]').forEach(canvas => {
    if (canvas.width !== photo.width || canvas.height !== photo.height) {
      canvas.width = photo.width;
      canvas.height = photo.height;
    }
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (splitView) {
      const split = Math.max(.02, Math.min(.98, state.split ?? .5));
      const x = Math.round(canvas.width * split);
      ctx.drawImage(photo, 0, 0, x, canvas.height, 0, 0, x, canvas.height);
      ctx.drawImage(result, x, 0, canvas.width - x, canvas.height, x, 0, canvas.width - x, canvas.height);
      ctx.fillStyle = 'rgba(12, 20, 14, .45)';
      ctx.fillRect(x - 1, 0, 4, canvas.height);
      ctx.fillStyle = 'rgba(255, 255, 255, .95)';
      ctx.fillRect(x, 0, 2, canvas.height);
    } else {
      ctx.drawImage(showOriginal ? photo : result, 0, 0);
    }
    if (state.brush) ctx.drawImage(maskView, 0, 0, canvas.width, canvas.height);
  });
}
function queueRender() {
  if (drawFrame) return;
  drawFrame = requestAnimationFrame(() => {
    drawFrame = undefined;
    render();
  });
}
function workspaceMessage(ready) {
  if (importing && importProgress) {
    const {current, total} = importProgress;
    return total > 1 ? t('readingPhotos', {current, total}) : t('readingPhoto');
  }
  if (state.maskStatus === 'preparing') return ready ? t('detecting') : t('readingPhoto');
  if (state.compare) return t('compareHint');
  if (state.original) return t('viewingOriginal');
  if (state.maskStatus === 'manual') return t('noSubject');
  if (state.brush && state.maskStatus === 'ready' && !showingSample) return t('subjectReady');
  return t('localNote');
}
function syncBrushPosition(announce = false) {
  const cursor = stage.querySelector('[data-brush-cursor]');
  cursor.style.left = brushPosition.x * 100 + '%';
  cursor.style.top = brushPosition.y * 100 + '%';
  if (announce) {
    const x = Math.round(brushPosition.x * 100);
    const y = Math.round(brushPosition.y * 100);
    stage.querySelector('[data-brush-position]').textContent = t('brushPosition', {x, y});
  }
}
function sync() {
  const app = stage.querySelector('.app');
  if (!app) return;
  const ready = Boolean(photo.dataset.ready);
  app.style.setProperty('--photo-ratio', ready ? photo.width / photo.height : 1);
  app.querySelector('.filename').hidden = !state.filename;
  app.querySelector('[data-photo-wrap]').hidden = !ready;
  app.querySelector('[data-empty]').hidden = ready || !!selectedID;
  const message = workspaceMessage(ready);
  const status = app.querySelector('[data-workspace-status]');
  if (status.textContent !== message) status.textContent = message;
  syncRecovery();
  app.querySelector('[data-history]').hidden = !historyOpen || entries.size === 0;
  app.querySelector('[data-history-count]').textContent = entries.size;
  app.querySelectorAll('[data-history-step]').forEach(node => {
    const next = historyPage + Number(node.dataset.historyStep);
    node.hidden = !phone.matches || entries.size <= historyPageSize;
    node.disabled = removing || next < 0 || next * historyPageSize >= entries.size;
  });
  const historyToggle = app.querySelector('[data-action=toggleHistory]');
  historyToggle.hidden = entries.size === 0;
  historyToggle.setAttribute('aria-expanded', historyOpen);
  historyToggle.disabled = removing;
  guideImport.disabled = removing || importing;
  app.querySelectorAll('[data-photo]').forEach(node => {
    node.disabled = removing;
    node.setAttribute('aria-pressed', node.dataset.photo === selectedID);
  });
  app.querySelectorAll('[data-filename]').forEach(node => node.textContent = state.filename);
  app.querySelectorAll('[data-mask-status]').forEach(node => node.textContent = t(maskStatusKeys[state.maskStatus]));
  const toolsVisible = !phone.matches || mobileToolsOpen;
  app.querySelector('.tool-panels').hidden = !toolsVisible;
  app.querySelectorAll('[data-panel-button]').forEach(node => {
    node.setAttribute('aria-pressed', toolsVisible && node.dataset.panelButton === state.panel);
  });
  app.querySelectorAll('[data-panel]').forEach(node => {
    node.inert = !toolsVisible || node.dataset.panel !== state.panel;
  });
  app.querySelectorAll('[data-count]').forEach(node => node.value = state[node.dataset.count] + t('countUnit'));
  app.querySelectorAll('[data-axis]').forEach(node => {
    const next = state[node.dataset.axis] + Number(node.dataset.step);
    node.disabled = !ready || removing || next < 1 || next > 12;
  });
  app.querySelectorAll('[data-range]').forEach(node => {
    const key = node.dataset.range;
    node.value = state[key];
    node.disabled = !ready || removing || (key === 'inset' && !state.frame) ||
      ((key === 'frameBottom' || key === 'inset') && !state.frame) ||
      (key === 'backgroundBlur' && state.background !== 'blur');
    node.style.setProperty('--fill', (node.valueAsNumber - Number(node.min)) * 100 / (Number(node.max) - Number(node.min)) + '%');
  });
  app.querySelectorAll('[data-text]').forEach(node => {
    const key = node.dataset.text;
    if (node.value !== state[key]) node.value = state[key] ?? '';
    node.disabled = !ready || removing;
  });
  app.querySelectorAll('[data-value]').forEach(node => {
    const key = node.dataset.value;
    const value = Number(state[key]);
    const text = key === 'lineOpacity' ? Math.round(value * 100) + '%' :
      key === 'backgroundBlur' ? String(Math.round(value)) : Number(value.toFixed(2)) + '%';
    node.value = text;
  });
  app.querySelectorAll('[data-color]').forEach(node => {
    const key = node.dataset.color;
    node.value = state[key];
    node.disabled = !ready || removing || (key === 'backgroundColor' && state.background !== 'solid') ||
      (key === 'frameColor' && !state.frame);
  });
  app.querySelectorAll('[data-line-style]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.lineStyle === state.lineStyle)));
  app.querySelectorAll('[data-subject-effect]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.subjectEffect === state.subjectEffect)));
  app.querySelectorAll('[data-frame-toggle]').forEach(node => node.setAttribute('aria-pressed', String(state.frame)));
  app.querySelectorAll('[data-background]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.background === state.background)));
  app.querySelectorAll('[data-title-pos]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.titlePos === state.titlePos)));
  app.querySelectorAll('[data-subject-mode]').forEach(node => {
    node.setAttribute('aria-pressed', String(node.dataset.subjectMode === state.subjectMode));
    node.disabled = !ready || removing || state.maskStatus === 'preparing';
  });
  app.querySelectorAll('[data-export]').forEach(node => {
    node.value = String(exportPrefs[node.dataset.export]);
    node.disabled = !ready || removing;
  });
  app.querySelector('[data-action=original]').setAttribute('aria-pressed', String(state.original));
  const compareAction = app.querySelector('[data-action=compare]');
  compareAction.setAttribute('aria-pressed', String(state.compare));
  app.querySelectorAll('[data-action=open]').forEach(node => node.disabled = importing || removing);
  app.querySelectorAll('[data-action=original], [data-action=compare], [data-action=sideBySide], [data-action=reset]').forEach(node => {
    node.disabled = !ready || removing || ((node.dataset.action === 'compare' || node.dataset.action === 'sideBySide') && state.maskStatus === 'preparing');
  });
  app.querySelector('[data-action=reset]').inert = !toolsVisible || state.panel !== 'grid';
  const collapse = app.querySelector('[data-action=collapse]');
  collapse.hidden = !phone.matches;
  collapse.inert = !mobileToolsOpen;
  app.querySelector('[data-action=remove]').disabled = importing || removing || !selectedID;
  const exportAction = app.querySelector('[data-action=export]');
  exportAction.disabled = !ready || importing || removing || state.maskStatus === 'preparing';
  exportAction.classList.toggle('primary', !showingSample);
  app.querySelectorAll('[data-action=add], [data-action=erase]').forEach(node => node.setAttribute('aria-pressed', state.brush === node.dataset.action));
  app.querySelectorAll('[data-action=undo]').forEach(node => node.disabled = removing || !undoStack.length);
  app.querySelectorAll('[data-brush-tools]').forEach(node => node.inert = !state.brush);
  const compareActive = state.compare && ready && !state.brush && !state.original && !comparePointer?.held &&
    state.maskStatus !== 'preparing';
  app.querySelectorAll('[data-image=result]').forEach(node => {
    const editing = Boolean(state.brush);
    node.dataset.edit = editing;
    node.dataset.compare = compareActive ? 'true' : 'false';
    node.tabIndex = editing ? 0 : -1;
    node.setAttribute('role', editing ? 'application' : 'img');
    node.setAttribute('aria-label', editing ? t('maskCanvas') : t('photoPreview'));
    if (editing) node.setAttribute('aria-describedby', 'mask-keys');
    else node.removeAttribute('aria-describedby');
    syncBrushPosition();
  });
  queueRender();
}
function cropCanvas(canvas, aspect) {
  if (!aspect || aspect === 'original') return canvas;
  const [ratioW, ratioH] = aspect.split(':').map(Number);
  if (!ratioW || !ratioH) return canvas;
  const target = ratioW / ratioH;
  const current = canvas.width / canvas.height;
  if (Math.abs(current - target) < .001) return canvas;
  let sx = 0;
  let sy = 0;
  let sw = canvas.width;
  let sh = canvas.height;
  if (current > target) {
    sw = Math.max(1, Math.round(canvas.height * target));
    sx = Math.round((canvas.width - sw) / 2);
  } else {
    sh = Math.max(1, Math.round(canvas.width / target));
    sy = Math.round((canvas.height - sh) / 2);
  }
  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  out.getContext('2d').drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
  return out;
}
function renderExportCanvas() {
  const source = sourceImage ?? photo;
  let naturalW = source.naturalWidth ?? photo.width;
  let naturalH = source.naturalHeight ?? photo.height;
  if (!naturalW || !naturalH) {
    naturalW = photo.width;
    naturalH = photo.height;
  }
  const scale = Math.min(1, exportPrefs.exportSize / Math.max(naturalW, naturalH));
  const width = Math.max(1, Math.round(naturalW * scale));
  const height = Math.max(1, Math.round(naturalH * scale));
  const photoLayer = document.createElement('canvas');
  photoLayer.width = width;
  photoLayer.height = height;
  photoLayer.getContext('2d').drawImage(source, 0, 0, width, height);
  const maskLayer = document.createElement('canvas');
  maskLayer.width = width;
  maskLayer.height = height;
  maskLayer.getContext('2d').drawImage(mask, 0, 0, width, height);
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  paintComposite(out.getContext('2d'), width, height, photoLayer, maskLayer, state, scratch);
  return cropCanvas(out, exportPrefs.exportAspect);
}
function exportImage() {
  if (!photo.dataset.ready) return;
  finishStroke();
  const format = exportPrefs.exportFormat;
  const ext = {'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp'}[format] ?? 'png';
  const name = state.filename.replace(/\.[^.]+$/, '') + t('exportSuffixBase') + '.' + ext;
  let canvas = renderExportCanvas();
  if (!canvas) return showStatus(t('exportError'));
  let flattened = false;
  if (format === 'image/jpeg' && state.background === 'transparent') {
    const flat = document.createElement('canvas');
    flat.width = canvas.width;
    flat.height = canvas.height;
    const flatContext = flat.getContext('2d');
    flatContext.fillStyle = '#ffffff';
    flatContext.fillRect(0, 0, flat.width, flat.height);
    flatContext.drawImage(canvas, 0, 0);
    canvas = flat;
    flattened = true;
  }
  canvas.toBlob(blob => {
    if (!blob) return showStatus(t('exportError'));
    downloadBlob(blob, name);
    showStatus(flattened ? t('exportDoneWhite', {format: ext.toUpperCase()}) : t('exportDone', {format: ext.toUpperCase()}));
  }, format, format === 'image/png' ? undefined : .92);
}
function openSideBySide() {
  if (!photo.dataset.ready) return;
  setPanel('grid');
  state.original = false;
  state.compare = false;
  composite();
  for (const [canvas, source] of [[compareOriginalCanvas, photo], [compareResultCanvas, result]]) {
    canvas.width = source.width;
    canvas.height = source.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, 0, 0);
  }
  sync();
  compareDialog.showModal();
}
const actions = {
  open: () => fileInput.click(),
  lang: () => {
    setLang(getLang() === 'zh' ? 'en' : 'zh');
    if (showingSample) state.filename = t('sampleName');
    stage.innerHTML = editor();
    renderPresets();
    setupMoreMenu();
    updateLayout();
    stage.querySelector('[data-action=lang]').focus({preventScroll: true});
  },
  tutorial: () => guide.showModal(),
  toggleHistory: () => {
    historyOpen = !historyOpen;
    if (historyOpen && phone.matches) refreshHistory({showSelected: true});
  },
  collapse: () => {
    stage.querySelector('[data-panel-button=' + state.panel + ']').focus({preventScroll: true});
    setPanel('grid');
    mobileToolsOpen = false;
  },
  share: openShare,
  savePreset: saveCurrentPreset,
  sideBySide: openSideBySide,
  remove: deleteSelected,
  restore: restoreRemoved,
  focusMask: () => {
    const canvas = stage.querySelector('[data-image]');
    canvas.focus({preventScroll: true, focusVisible: true});
    syncBrushPosition(true);
  },
  export: exportImage,
  compare: () => {
    setPanel('grid');
    state.original = false;
    state.compare = !state.compare;
  },
  original: () => {
    const original = !state.original;
    setPanel('grid');
    state.compare = false;
    state.original = original;
  },
  finish: () => {
    stage.querySelector('[data-panel-button=grid]').focus({preventScroll: true});
    setPanel('grid');
  },
  add: () => { finishStroke(); state.brush = 'add'; },
  erase: () => { finishStroke(); state.brush = 'erase'; },
  undo: () => {
    finishStroke();
    const snapshot = undoStack.pop();
    if (snapshot) {
      mask.getContext('2d').putImageData(snapshot, 0, 0);
      commitMask();
    }
  },
  reset: () => {
    setPanel('grid');
    Object.assign(state, defaults);
    saveSettings();
  },
};
stage.addEventListener('click', event => {
  const pressed = event.target.closest('[data-action], [data-axis], [data-panel-button], [data-photo], [data-history-step], [data-preset], [data-delete-preset], [data-line-style], [data-subject-effect], [data-frame-toggle], [data-background], [data-subject-mode], [data-title-pos]');
  if (!pressed) return;
  const {action, axis, step, panelButton, historyStep, photo: id, preset, deletePreset, lineStyle, subjectEffect, frameToggle, background, subjectMode, titlePos} = pressed.dataset;
  if (action) {
    if (moreMenu.contains(pressed)) closeMoreMenu(true);
    actions[action]();
  }
  if (preset) applyPreset(preset);
  if (deletePreset) deleteCustomPreset(deletePreset);
  if (lineStyle) {
    state.lineStyle = lineStyle;
    saveSettings();
  }
  if (subjectEffect) {
    state.subjectEffect = subjectEffect;
    saveSettings();
  }
  if (frameToggle !== undefined) {
    state.frame = !state.frame;
    saveSettings();
  }
  if (background) {
    state.background = background;
    saveSettings();
  }
  if (titlePos) {
    state.titlePos = titlePos;
    saveSettings();
  }
  if (subjectMode && state.subjectMode !== subjectMode) {
    state.subjectMode = subjectMode;
    saveSettings();
    void redetectSubject();
  }
  if (historyStep) {
    historyPage += Number(historyStep);
    refreshHistory();
  }
  if (id) {
    historyOpen = false;
    stage.querySelector('.more-button').focus({preventScroll: true});
    if (id !== selectedID) openPhoto(id);
  }
  if (panelButton) {
    if (phone.matches && mobileToolsOpen && state.panel === panelButton) {
      actions.collapse();
    } else {
      setPanel(panelButton);
      mobileToolsOpen = true;
    }
  }
  if (axis) {
    setPanel('grid');
    state[axis] += Number(step);
    saveSettings();
  }
  sync();
});
stage.addEventListener('input', event => {
  const key = event.target.dataset.range;
  if (key) {
    state.original = false;
    state[key] = Number(event.target.value);
    sync();
    return;
  }
  const colorKey = event.target.dataset.color;
  if (colorKey) {
    state.original = false;
    state[colorKey] = event.target.value;
    sync();
    return;
  }
  const textKey = event.target.dataset.text;
  if (textKey) {
    state.original = false;
    state[textKey] = event.target.value;
    sync();
  }
});
stage.addEventListener('change', event => {
  if (event.target.dataset.range || event.target.dataset.color || event.target.dataset.text) saveSettings();
  const key = event.target.dataset.export;
  if (!key) return;
  exportPrefs[key] = key === 'exportSize' ? Number(event.target.value) : event.target.value;
  saveExportPrefs();
});
guideImport.addEventListener('click', () => {
  guide.close();
  fileInput.click();
});
async function importFiles(selected) {
  const files = Array.from(selected).filter(file => file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name));
  if (!files.length || importing) return;
  importing = true;
  importProgress = {current: 1, total: files.length};
  sync();
  await catalog;
  let failed = 0;
  let persisted = true;
  let first;
  const stamp = Date.now();
  for (const [index, file] of files.entries()) {
    importProgress.current = index + 1;
    sync();
    try {
      const image = await loadBlob(file);
      const id = crypto.randomUUID();
      const entry = {id, name: file.name, createdAt: stamp + files.length - index, thumbnail: await thumbnailFor(image), settings: {...defaults, subjectMode: 'person'}};
      persisted = await addPhoto(entry, file) && persisted;
      entries.set(id, entry);
      first ??= id;
    } catch {
      failed++;
    }
  }
  importing = false;
  importProgress = undefined;
  if (first) historyPage = 0;
  refreshHistory();
  if (first) {
    openPhoto(first, {showTools: true});
    stage.querySelector('[data-filmstrip]').scrollLeft = 0;
  } else if (!selectedID && !showingSample) openSample();
  else sync();
  if (failed) showStatus(failed === 1 ? t('importFailedOne') : t('importFailedMany', {count: failed}));
  if (!persisted) warnStorage(false);
}
fileInput.addEventListener('change', () => {
  const files = Array.from(fileInput.files);
  fileInput.value = '';
  importFiles(files);
});

const dropHint = document.getElementById('drop-hint');
let dragDepth = 0;
const dragHasFiles = event => Array.from(event.dataTransfer?.types ?? []).includes('Files');
window.addEventListener('dragenter', event => {
  if (!dragHasFiles(event)) return;
  event.preventDefault();
  dragDepth++;
  dropHint.hidden = false;
});
window.addEventListener('dragover', event => {
  if (!dragHasFiles(event)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
});
window.addEventListener('dragleave', event => {
  if (!dragHasFiles(event)) return;
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) dropHint.hidden = true;
});
window.addEventListener('drop', event => {
  if (!dragHasFiles(event)) return;
  event.preventDefault();
  dragDepth = 0;
  dropHint.hidden = true;
  importFiles(event.dataTransfer.files);
});
window.addEventListener('paste', event => {
  const files = Array.from(event.clipboardData?.files ?? []).filter(file => file.type.startsWith('image/'));
  if (!files.length) return;
  event.preventDefault();
  importFiles(files);
});
function endComparison() {
  if (!comparePointer) return;
  clearTimeout(comparePointer.timer);
  comparePointer = undefined;
  queueRender();
}
function startComparison(event, canvas) {
  if (comparePointer || !event.isPrimary || state.original || !photo.dataset.ready ||
    state.maskStatus === 'preparing') return;
  canvas.setPointerCapture(event.pointerId);
  const pointer = {id: event.pointerId, x: event.clientX, y: event.clientY, held: false};
  pointer.timer = setTimeout(() => {
    pointer.held = true;
    queueRender();
  }, 260);
  comparePointer = pointer;
}
function point(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * mask.width / rect.width,
    y: (event.clientY - rect.top) * mask.height / rect.height,
  };
}
function updateSplit(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;
  state.split = Math.max(.02, Math.min(.98, (event.clientX - rect.left) / rect.width));
  queueRender();
}
function paint(start, end) {
  const ctx = mask.getContext('2d');
  const size = Math.min(mask.width, mask.height) * .038;
  ctx.save();
  if (state.brush === 'erase') ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#fff';
  ctx.lineCap = 'round';
  ctx.lineWidth = size;
  ctx.beginPath();
  ctx.arc(end.x, end.y, size / 2, 0, 2 * Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  ctx.restore();
}
function rememberStroke() {
  undoStack.push(mask.getContext('2d').getImageData(0, 0, mask.width, mask.height));
  if (undoStack.length > 8) undoStack.shift();
}
stage.addEventListener('keydown', event => {
  if (!state.brush || removing || activePointer || event.target.dataset.image !== 'result') return;
  const directions = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  const direction = directions[event.key];
  if (direction) {
    event.preventDefault();
    const step = event.shiftKey ? .06 : .018;
    const [dx, dy] = direction;
    brushPosition.x = Math.max(.018, Math.min(.982, brushPosition.x + dx * step));
    brushPosition.y = Math.max(.018, Math.min(.982, brushPosition.y + dy * step));
    syncBrushPosition(true);
    return;
  }
  if (event.code !== 'Space') return;
  event.preventDefault();
  if (event.repeat) return;
  const spot = {x: brushPosition.x * mask.width, y: brushPosition.y * mask.height};
  rememberStroke();
  paint(spot, spot);
  commitMask();
  sync();
});
stage.addEventListener('pointerdown', event => {
  const canvas = event.target;
  if (removing || canvas.dataset.image !== 'result' || event.button !== 0 || activePointer) return;
  if (!state.brush && state.compare && state.maskStatus !== 'preparing' && !state.original) {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    splitPointer = {id: event.pointerId, canvas};
    updateSplit(event, canvas);
    return;
  }
  if (!state.brush) return startComparison(event, canvas);
  event.preventDefault();
  const start = point(event, canvas);
  activePointer = {id: event.pointerId, canvas, last: start};
  canvas.setPointerCapture(event.pointerId);
  rememberStroke();
  paint(start, start);
  sync();
});
stage.addEventListener('pointermove', event => {
  if (splitPointer?.id === event.pointerId) {
    updateSplit(event, splitPointer.canvas);
    return;
  }
  if (comparePointer?.id === event.pointerId &&
    Math.hypot(event.clientX - comparePointer.x, event.clientY - comparePointer.y) > 10) endComparison();
  const drag = activePointer;
  if (!drag || drag.id !== event.pointerId || !state.brush) return;
  const end = point(event, drag.canvas);
  paint(drag.last, end);
  drag.last = end;
  queueRender();
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
  stage.addEventListener(type, event => {
    if (splitPointer?.id === event.pointerId) splitPointer = undefined;
    if (activePointer?.id === event.pointerId) finishStroke();
    if (comparePointer?.id === event.pointerId) endComparison();
  });
});

function updateLayout() {
  stage.firstElementChild.classList.toggle('mobile', phone.matches);
  refreshHistory({showSelected: true});
  sync();
}

function showFirstVisitTutorial() {
  try {
    if (localStorage.getItem(tutorialSeenKey)) return;
  } catch { /* The tutorial is still available when storage is blocked. */ }
  guide.showModal();
  try {
    localStorage.setItem(tutorialSeenKey, '1');
  } catch { /* The editor still works without storage. */ }
}

let moreMenu;
let moreTrigger;
const nativePopover = typeof HTMLElement.prototype.showPopover === 'function';

function closeMoreMenu(returnFocus = false) {
  if (nativePopover) {
    if (moreMenu?.matches(':popover-open')) moreMenu.hidePopover();
  } else if (moreMenu && moreTrigger) {
    moreMenu.hidden = true;
    moreTrigger.setAttribute('aria-expanded', 'false');
  }
  if (returnFocus) moreTrigger?.focus({preventScroll: true});
}

function setupMoreMenu() {
  moreMenu = stage.querySelector('#editor-more');
  moreTrigger = stage.querySelector('.more-button');
  if (nativePopover) return;
  moreMenu.hidden = true;
  moreMenu.removeAttribute('popover');
  moreTrigger.setAttribute('aria-expanded', 'false');
  moreTrigger.addEventListener('click', () => {
    moreMenu.hidden = !moreMenu.hidden;
    moreTrigger.setAttribute('aria-expanded', String(!moreMenu.hidden));
  });
}

if (!nativePopover) {
  document.addEventListener('pointerdown', event => {
    if (moreMenu && !moreMenu.hidden && !moreMenu.contains(event.target) && !moreTrigger.contains(event.target)) closeMoreMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && moreMenu && !moreMenu.hidden) closeMoreMenu(true);
  });
}

applyDocument();
stage.innerHTML = editor();
renderPresets();
setupMoreMenu();
phone.addEventListener('change', updateLayout);
updateLayout();
const catalog = listPhotos().then(photos => {
  for (const entry of photos) {
    if (entry.removedAt) scheduleRemoval(entry);
    else entries.set(entry.id, entry);
  }
  refreshHistory();
  let last;
  try { last = localStorage.getItem(lastPhotoKey); } catch { /* Use the latest photo. */ }
  const id = entries.has(last) ? last : stage.querySelector('[data-photo]')?.dataset.photo;
  if (importing) return sync();
  if (id) openPhoto(id);
  else openSample();
});
showFirstVisitTutorial();
