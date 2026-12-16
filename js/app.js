/**
 * UI wiring: form <-> state, live preview, actions.
 *
 * Inputs declare what they edit with data-bind="dotted.path" and, when the
 * value is not a plain string, data-type="number" | "lines". Checkboxes are
 * booleans automatically. That keeps this file free of per-field handlers.
 */

import { buildReadme } from './lib/markdown.js';
import { markdownToHtml } from './lib/render.js';
import { sanitizeHtml } from './lib/sanitize.js';
import { SKILLS, SKILL_GROUPS, SOCIALS } from './lib/catalog.js';
import { CAPSULE_TYPES, CAPSULE_ANIMATIONS, TYPING_FONTS, BADGE_STYLES, STATS_THEMES } from './lib/urls.js';
import { defaultState, presetState, PRESETS, getPath, setPath } from './lib/state.js';
import { encodeState, decodeState, loadSaved, saveState, clearSaved, THEME_KEY } from './lib/share.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const form = $('#form');
const preview = $('#panel-preview');
const code = $('#markdown-code');

let state = defaultState();
let markdown = '';

/* ------------------------------------------------------------------ */
/* Select options                                                      */
/* ------------------------------------------------------------------ */

const titleCase = (s) => s.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const OPTION_SOURCES = {
  capsuleTypes: CAPSULE_TYPES.map((v) => [v, titleCase(v)]),
  capsuleAnimations: CAPSULE_ANIMATIONS.map((v) => [v, v === 'none' ? 'None' : titleCase(v.replace(/([A-Z])/g, ' $1'))]),
  typingFonts: TYPING_FONTS.map((v) => [v, v]),
  badgeStyles: BADGE_STYLES.map((v) => [v, titleCase(v)]),
  statsThemes: STATS_THEMES.map((v) => [v, titleCase(v)]),
};

function fillSelects() {
  for (const select of $$('select[data-options]')) {
    const options = OPTION_SOURCES[select.dataset.options] || [];
    select.replaceChildren(...options.map(([value, label]) => new Option(label, value)));
  }
  const preset = $('#preset');
  for (const [id, p] of Object.entries(PRESETS)) {
    const option = new Option(p.label, id);
    option.title = p.description;
    preset.append(option);
  }
}

/* ------------------------------------------------------------------ */
/* Socials                                                             */
/* ------------------------------------------------------------------ */

function renderSocials() {
  const wrap = $('#socials');
  wrap.replaceChildren(
    ...SOCIALS.map((s) => {
      const field = document.createElement('div');
      field.className = 'field social-field';
      const id = `f-social-${s.id}`;
      const label = document.createElement('label');
      label.htmlFor = id;
      const dot = document.createElement('span');
      dot.className = 'social-dot';
      dot.style.background = `#${s.color}`;
      dot.setAttribute('aria-hidden', 'true');
      label.append(dot, s.label);
      const input = document.createElement('input');
      input.id = id;
      input.type = s.fullUrl ? 'url' : 'text';
      input.placeholder = s.placeholder;
      input.spellcheck = false;
      input.maxLength = 200;
      input.dataset.bind = `socials.${s.id}`;
      field.append(label, input);
      return field;
    }),
  );
}

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

function renderSkills() {
  const wrap = $('#skills');
  wrap.replaceChildren(
    ...SKILL_GROUPS.map((group) => {
      const section = document.createElement('div');
      section.className = 'skill-group';
      const h = document.createElement('p');
      h.className = 'skill-group-title';
      h.textContent = group;
      const chips = document.createElement('div');
      chips.className = 'chips';
      for (const skill of SKILLS.filter((s) => s.group === group)) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip';
        chip.dataset.skill = skill.id;
        chip.dataset.search = `${skill.label} ${skill.id}`.toLowerCase();
        chip.setAttribute('aria-pressed', 'false');
        const icon = document.createElement('img');
        icon.src = `https://skillicons.dev/icons?i=${skill.id}`;
        icon.alt = '';
        icon.width = 24;
        icon.height = 24;
        icon.loading = 'lazy';
        icon.decoding = 'async';
        chip.append(icon, skill.label);
        chips.append(chip);
      }
      section.append(h, chips);
      return section;
    }),
  );
}

function syncSkills() {
  const selected = new Set(state.skills.ids);
  for (const chip of $$('.chip[data-skill]')) {
    chip.setAttribute('aria-pressed', String(selected.has(chip.dataset.skill)));
  }
  $('#skills-count').textContent = selected.size ? `${selected.size} selected` : '';
}

function toggleSkill(id) {
  const ids = state.skills.ids.includes(id) ? state.skills.ids.filter((x) => x !== id) : [...state.skills.ids, id];
  commit(setPath(state, 'skills.ids', ids));
  syncSkills();
}

function filterSkills(query) {
  const q = query.trim().toLowerCase();
  for (const group of $$('.skill-group')) {
    let visible = 0;
    for (const chip of $$('.chip', group)) {
      const match = !q || chip.dataset.search.includes(q);
      chip.hidden = !match;
      if (match) visible += 1;
    }
    group.hidden = visible === 0;
  }
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

const PROJECT_FIELDS = [
  ['name', 'Name', 'text', 80, 'My awesome app'],
  ['url', 'Link', 'url', 300, 'https://github.com/you/app'],
  ['description', 'Description', 'text', 240, 'What it does, in one line'],
  ['tech', 'Tech', 'text', 120, 'React, Node.js'],
];

function iconButton(action, label, path, disabled = false) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'icon-btn';
  btn.dataset.action = action;
  btn.disabled = disabled;
  btn.setAttribute('aria-label', label);
  btn.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" /></svg>`;
  return btn;
}

function renderProjects() {
  const list = $('#projects');
  const projects = state.projects;
  if (projects.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No projects yet. Add one to show a table of your best work.';
    list.replaceChildren(empty);
    return;
  }
  list.replaceChildren(
    ...projects.map((project, i) => {
      const item = document.createElement('li');
      item.className = 'project';
      item.dataset.index = String(i);

      const head = document.createElement('div');
      head.className = 'project-head';
      const title = document.createElement('strong');
      title.textContent = `Project ${i + 1}`;
      head.append(
        title,
        iconButton('up', `Move project ${i + 1} up`, 'M12 19V5M5 12l7-7 7 7', i === 0),
        iconButton('down', `Move project ${i + 1} down`, 'M12 5v14M19 12l-7 7-7-7', i === projects.length - 1),
        iconButton('remove', `Remove project ${i + 1}`, 'M6 6l12 12M18 6 6 18'),
      );

      const grid = document.createElement('div');
      grid.className = 'grid-2';
      for (const [key, label, type, max, placeholder] of PROJECT_FIELDS) {
        const field = document.createElement('div');
        field.className = 'field';
        const id = `f-project-${i}-${key}`;
        const l = document.createElement('label');
        l.htmlFor = id;
        l.textContent = label;
        const input = document.createElement('input');
        input.id = id;
        input.type = type;
        input.maxLength = max;
        input.placeholder = placeholder;
        input.value = project[key] ?? '';
        input.dataset.bind = `projects.${i}.${key}`;
        if (type === 'url') input.spellcheck = false;
        field.append(l, input);
        grid.append(field);
      }

      item.append(head, grid);
      return item;
    }),
  );
}

function projectAction(action, index) {
  const projects = [...state.projects];
  if (action === 'remove') projects.splice(index, 1);
  if (action === 'up' && index > 0) [projects[index - 1], projects[index]] = [projects[index], projects[index - 1]];
  if (action === 'down' && index < projects.length - 1) [projects[index + 1], projects[index]] = [projects[index], projects[index + 1]];
  commit({ ...state, projects });
  renderProjects();
  const focusIndex = action === 'up' ? index - 1 : action === 'down' ? index + 1 : Math.min(index, projects.length - 1);
  const target = $(`.project[data-index="${focusIndex}"] [data-action="${action === 'remove' ? 'remove' : action}"]`) ||
    $(`.project[data-index="${focusIndex}"] input`) ||
    $('#project-add');
  target?.focus();
}

function addProject() {
  if (state.projects.length >= 12) {
    toast('Twelve projects is the limit. Pick your best ones.');
    return;
  }
  commit({ ...state, projects: [...state.projects, { name: '', url: '', description: '', tech: '' }] });
  renderProjects();
  $(`.project[data-index="${state.projects.length - 1}"] input`)?.focus();
}

/* ------------------------------------------------------------------ */
/* Form <-> state                                                      */
/* ------------------------------------------------------------------ */

function readInput(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.dataset.type === 'number') return Number(el.value);
  if (el.dataset.type === 'lines') return el.value.split('\n');
  return el.value;
}

function writeInput(el, value) {
  if (el.type === 'checkbox') el.checked = Boolean(value);
  else if (el.dataset.type === 'lines') el.value = (value || []).join('\n');
  else if (el.type === 'color') el.value = /^#[0-9a-f]{6}$/i.test(value) ? value : '#000000';
  else el.value = value ?? '';
}

function syncOutputs() {
  for (const out of $$('output[data-for]')) {
    out.textContent = String(getPath(state, out.dataset.for) ?? '');
  }
  for (const fs of $$('fieldset[data-depends]')) {
    fs.disabled = !getPath(state, fs.dataset.depends);
  }
}

/** Push the whole state into the form (initial load, presets, reset, undo). */
function hydrate() {
  for (const el of $$('[data-bind]', form)) {
    if (el.closest('#projects')) continue;
    writeInput(el, getPath(state, el.dataset.bind));
  }
  renderProjects();
  syncSkills();
  syncOutputs();
}

function commit(next) {
  state = next;
  scheduleRender();
}

form.addEventListener('input', (event) => {
  const el = event.target;
  if (!(el instanceof HTMLElement) || !el.dataset.bind) return;
  commit(setPath(state, el.dataset.bind, readInput(el)));
  syncOutputs();
});

// Some controls (color pickers in a few browsers) only fire "change".
form.addEventListener('change', (event) => {
  const el = event.target;
  if (!(el instanceof HTMLElement) || !el.dataset.bind) return;
  const value = readInput(el);
  if (JSON.stringify(getPath(state, el.dataset.bind)) !== JSON.stringify(value)) {
    commit(setPath(state, el.dataset.bind, value));
    syncOutputs();
  }
});

form.addEventListener('submit', (event) => event.preventDefault());

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

let renderTimer = 0;
let saveTimer = 0;

function scheduleRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(render, 180);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveState(state), 400);
}

function render() {
  markdown = buildReadme(state);
  code.textContent = markdown || '<!-- Your README is empty. Fill in a few fields on the left. -->';
  if (markdown) {
    preview.replaceChildren(sanitizeHtml(markdownToHtml(markdown)));
  } else {
    const empty = document.createElement('p');
    empty.className = 'preview-empty';
    empty.textContent = 'Your README preview will appear here.';
    preview.replaceChildren(empty);
  }
}

/* ------------------------------------------------------------------ */
/* Toast with optional undo                                            */
/* ------------------------------------------------------------------ */

let toastTimer = 0;
let undoState = null;

function toast(message, { undo = null } = {}) {
  const el = $('#toast');
  const action = $('#toast-action');
  $('#toast-text').textContent = message;
  undoState = undo;
  action.hidden = !undo;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
    undoState = null;
  }, undo ? 6000 : 2800);
}

$('#toast-action').addEventListener('click', () => {
  if (!undoState) return;
  state = undoState;
  undoState = null;
  hydrate();
  render();
  saveState(state);
  $('#toast').hidden = true;
});

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers or non-secure contexts.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

function flushRender() {
  clearTimeout(renderTimer);
  render();
}

$('#copy').addEventListener('click', async () => {
  flushRender();
  if (!markdown) return toast('Nothing to copy yet.');
  toast((await copyText(markdown)) ? 'README copied to your clipboard.' : 'Copy failed. Switch to the Markdown tab and copy by hand.');
});

$('#download').addEventListener('click', () => {
  flushRender();
  if (!markdown) return toast('Nothing to download yet.');
  const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'README.md';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('README.md downloaded.');
});

$('#share').addEventListener('click', async () => {
  const hash = await encodeState(state);
  const url = `${location.origin}${location.pathname}#${hash}`;
  history.replaceState(null, '', `#${hash}`);
  const ok = await copyText(url);
  toast(ok ? 'Share link copied. Anyone with it sees this exact setup.' : 'The share link is in your address bar.');
});

$('#reset').addEventListener('click', () => {
  const previous = state;
  state = defaultState();
  clearSaved();
  hydrate();
  render();
  toast('Form reset to the defaults.', { undo: previous });
});

$('#preset').addEventListener('change', (event) => {
  const select = /** @type {HTMLSelectElement} */ (event.target);
  const id = select.value;
  if (!id) return;
  const previous = state;
  state = presetState(id);
  hydrate();
  render();
  saveState(state);
  select.value = '';
  toast(`${PRESETS[id].label} preset loaded.`, { undo: previous });
});

$('#skills').addEventListener('click', (event) => {
  const chip = /** @type {HTMLElement} */ (event.target).closest('.chip[data-skill]');
  if (chip) toggleSkill(chip.dataset.skill);
});

$('#skill-search').addEventListener('input', (event) => filterSkills(event.target.value));

$('#skills-clear').addEventListener('click', () => {
  if (!state.skills.ids.length) return;
  const previous = state;
  commit(setPath(state, 'skills.ids', []));
  syncSkills();
  toast('Skills cleared.', { undo: previous });
});

$('#projects').addEventListener('click', (event) => {
  const btn = /** @type {HTMLElement} */ (event.target).closest('button[data-action]');
  if (!btn) return;
  projectAction(btn.dataset.action, Number(btn.closest('.project').dataset.index));
});

$('#project-add').addEventListener('click', addProject);

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */

const tabs = $$('[role="tab"]');

function selectTab(tab) {
  for (const t of tabs) {
    const selected = t === tab;
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;
    $(`#${t.getAttribute('aria-controls')}`).hidden = !selected;
  }
}

for (const tab of tabs) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    const i = tabs.indexOf(tab);
    let next = null;
    if (event.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    if (event.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (event.key === 'Home') next = tabs[0];
    if (event.key === 'End') next = tabs.at(-1);
    if (next) {
      event.preventDefault();
      selectTab(next);
      next.focus();
    }
  });
}

/* ------------------------------------------------------------------ */
/* Themes                                                              */
/* ------------------------------------------------------------------ */

const root = document.documentElement;

function applyTheme(theme) {
  root.dataset.theme = theme;
  const btn = $('#theme-toggle');
  btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
}

$('#theme-toggle').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* storage unavailable */
  }
});

$('#preview-theme').addEventListener('click', (event) => {
  const btn = /** @type {HTMLElement} */ (event.currentTarget);
  const light = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', String(light));
  preview.classList.toggle('is-light', light);
  $('.sr-only', btn).textContent = light ? 'Preview in GitHub dark mode' : 'Preview in GitHub light mode';
});

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

async function loadFromHash() {
  if (!location.hash) return false;
  const shared = await decodeState(location.hash);
  if (!shared) return false;
  state = shared;
  saveState(state);
  // Drop the hash so later edits are not confused with the shared version.
  history.replaceState(null, '', location.pathname + location.search);
  return true;
}

window.addEventListener('hashchange', async () => {
  const previous = state;
  if (await loadFromHash()) {
    hydrate();
    render();
    toast('Shared README loaded.', { undo: previous });
  }
});

async function boot() {
  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  fillSelects();
  renderSocials();
  renderSkills();

  const fromHash = await loadFromHash();
  if (!fromHash) state = loadSaved() || defaultState();

  hydrate();
  render();
  if (fromHash) toast('Shared README loaded.');
}

boot();
