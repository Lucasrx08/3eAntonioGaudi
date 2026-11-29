const $ = id => document.getElementById(id);
const urls = {
  backend: 'https://qafwwsxmhiesbfaydcih.supabase.co',
  site: 'https://lucasrx08.github.io/3eAntonioGaudi/',
  feed: 'https://raw.githubusercontent.com/Lucasrx08/3eAntonioGaudi/live-data/'
};
const apiKey = 'sb_publishable_BGl5FFyuBCLYFiS2zBjRLQ_ml4T86VN';
const timeZone = 'Europe/Paris';
const dayMs = 86_400_000;
const folders = {
  classe: { title: 'Vie de classe', icon: 'people' },
  orientation: { title: 'Orientation', icon: 'compass' },
  stage: { title: 'Stage', icon: 'briefcase', guides: ['Stage'] },
  dnb: { title: 'DNB', icon: 'diploma', guides: ['DNB'] },
  certifications: { title: 'Certifications', icon: 'badge', guides: ['Certifications'] }
};
const views = ['accueil', 'agenda', 'documents', 'enseignant'];
const shapes = {
  briefcase: 'M3 7h18v13H3z M8 7V4h8v3M3 12h18m-11 0v3h4v-3',
  home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  calendar: 'M4 6h16v15H4z M8 3v6m8-6v6M4 11h16',
  folder: 'M3 6h7l2 3h9v12H3z',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  bell: 'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zm5 3h4',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  left: 'M20 12H5m6-6-6 6 6 6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  file: 'M5 3h8l6 6v12H5z M13 3v6h6M8 13h8m-8 4h8',
  people: 'M3 21v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3m2-7a4 4 0 0 1 4 4v3M14 3a4 4 0 0 1 0 8M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zm-6-4-2 6-6 2 2-6z',
  diploma: 'M3 7l9-4 9 4-9 4z M6 9v7l6 4 6-4V9m3-2v8',
  badge: 'M12 2l3 2 4 1 1 4 2 3-2 3-1 4-4 1-3 2-3-2-4-1-1-4-2-3 2-3 1-4 4-1zm-4 10 3 3 5-6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
  close: 'm6 6 12 12M6 18 18 6'
};

function element(tag, text, className) {
  const result = document.createElement(tag);
  if (text) result.textContent = text;
  if (className) result.className = className;
  return result;
}
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', shapes[name]);
  svg.append(path);
  return svg;
}
function link(text, href, className) {
  const anchor = element('a', text, className);
  anchor.href = href;
  return anchor;
}
function external(url) {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}
function button(label, handler, className) {
  const result = element('button', label, className);
  result.type = 'button';
  result.addEventListener('click', handler);
  return result;
}
function format(value, options) {
  return new Intl.DateTimeFormat('fr-FR', { timeZone, ...options }).format(new Date(value));
}
function day(value = new Date()) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat('fr-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
}
function shiftDay(value, amount) {
  return new Date(Date.parse(value) + amount * dayMs).toISOString().slice(0, 10);
}
function normalize(text) {
  return String(text || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr');
}
function category(value) {
  if (['certification', 'certifications'].includes(value)) return 'certifications';
  return Object.hasOwn(folders, value) ? value : 'classe';
}
function resourceCategory(label) {
  return Object.entries(folders).find(([, folder]) => folder.title === label)?.[0]
    || category(label);
}

let familyKey = '';
function getSessionValue(key) {
  try { return sessionStorage.getItem(key) || ''; } catch { return ''; }
}
function setSessionValue(key, value) {
  try { sessionStorage.setItem(key, value); } catch { /* Access still works in this tab. */ }
}

const initialParams = new URLSearchParams(location.hash.slice(1));
const recoveryToken = initialParams.get('type') === 'recovery' ? initialParams.get('access_token') : null;
const mailError = initialParams.has('error_code');
if (initialParams.has('access_token') || mailError) history.replaceState(null, '', '#enseignant');
const invitation = initialParams.get('classe');
familyKey = invitation || getSessionValue('ma3e_family');
if (invitation) {
  setSessionValue('ma3e_family', invitation);
  history.replaceState(null, '', '#accueil');
}
try { localStorage.removeItem('ma3e_timetable_cache_v1'); } catch { /* Optional cleanup. */ }

const data = {
  feeds: { classe: null, orientation: null },
  editorial: [],
  resources: [],
  deposits: [],
  guides: {},
  reminder: null,
  year: 2026,
  calendarMessage: '',
  loadedResources: false,
  resourceTimestamp: ''
};
let token = '';
let recoveryPending = false;
let factor = '';
let inventory = [];
let selectedFiles = [];

function route() {
  const [section, tab] = location.hash.slice(1).split('/');
  const view = section === 'ressources' ? 'documents' : views.includes(section) ? section : 'accueil';
  return { view, folder: Object.hasOwn(folders, tab) ? tab : 'classe' };
}

function events() {
  const authored = data.editorial.filter(item => item.kind === 'event').map(item => ({
    ...item, start: item.starts, end: shiftDay(item.ends, 1), allDay: true, important: item.priority
  }));
  const groupedOrientation = data.feeds.orientation?.events;
  const base = data.feeds.classe?.events || [];
  const combined = [...base, ...(groupedOrientation || []).map(event => ({ ...event, category: 'orientation' })), ...authored];
  const unique = new Map();
  for (const event of combined) {
    const key = [event.category === 'orientation', normalize(event.title), event.start, event.end].join('|');
    unique.set(key, event);
  }
  return [...unique.values()].sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}
function upcoming(event, now = new Date()) {
  return event.allDay
    ? (event.end ? event.end > day(now) : event.start >= day(now))
    : new Date(event.end || event.start) >= now;
}
function important(event) {
  return Boolean(event.important || event.category === 'dnb');
}
function documentList() {
  return [...data.deposits, ...data.resources.filter(doc => external(doc.url)).map(doc => ({
    ...doc, category: resourceCategory(doc.category)
  }))].sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));
}
function associated(event) {
  return documentList().find(doc => doc.id === event.document);
}
function relatedAction(event) {
  const doc = associated(event);
  if (doc) return button(doc.title, () => openResource(doc), 'ghost');
  const folder = category(event.category);
  if (folder === 'classe' && !event.document) return null;
  return link(folders[folder].title, '#documents/' + folder, 'text-action');
}

function renderHome() {
  const nextEvents = events().filter(event => upcoming(event));
  const next = nextEvents.find(event => event.important) || nextEvents.find(important) || nextEvents[0];
  const tile = $('priority');
  tile.replaceChildren(element('span', 'Prochaine échéance', 'priority-label'));
  if (next) {
    const time = element('time', '', 'priority-day');
    time.dateTime = next.start;
    const first = day(next.start);
    const last = next.allDay && next.end ? shiftDay(day(next.end), -1) : first;
    const firstNumber = format(next.start, { day: 'numeric' });
    const number = last > first && first.slice(0, 7) === last.slice(0, 7)
      ? firstNumber + '–' + format(last, { day: 'numeric' })
      : firstNumber;
    time.append(element('strong', number), element('span', format(next.start, { month: 'long' })));
    const days = Math.round((Date.parse(day(next.start)) - Date.parse(day())) / dayMs);
    const dateInfo = format(next.start, { weekday: 'long' });
    const countdown = days > 0 ? ' · Dans ' + days + (days === 1 ? ' jour' : ' jours') : days === 0 ? ' · Aujourd’hui' : ' · En cours';
    tile.append(time, element('h2', next.title), element('p', dateInfo + countdown, 'priority-meta'));
    const resource = relatedAction(next);
    if (resource) {
      if (resource.tagName === 'A') resource.textContent = 'Ressources ' + resource.textContent;
      tile.append(resource);
    }
  } else {
    tile.append(element('h2', data.feeds.classe ? 'Aucune date à venir' : data.calendarMessage ? 'Agenda indisponible' : 'Agenda en cours de chargement'));
    tile.append(link('Voir l’agenda', '#agenda', 'text-action'));
  }

  const today = day();
  const notice = data.editorial.filter(item => item.kind === 'notice' && item.starts <= today && today <= item.ends)
    .sort((a, b) => Number(b.priority) - Number(a.priority) || b.starts.localeCompare(a.starts))[0]
    || data.reminder;
  const exam = notice?.id === 'issue-7';
  $('rappel').hidden = !notice || Boolean(exam && today > '2026-12-04');
  if (!$('rappel').hidden) {
    $('r-title').textContent = exam && next?.category === 'dnb' && day(next.start) === '2026-12-03' ? 'Prépare ton brevet blanc' : notice.title;
    const finish = notice.kind === 'notice' ? format(notice.ends, { day: 'numeric', month: 'long' }) : '';
    $('r-date').textContent = [notice.detail, notice.deadline || (finish && 'Jusqu’au ' + finish)].filter(Boolean).join(exam ? ' ' : ' · ');
    const actions = $('r-links');
    actions.replaceChildren();
    const doc = associated(notice);
    if (doc) {
      actions.append(button(doc.title, () => openResource(doc), 'ghost'));
    } else if (exam) {
      actions.append(link('Planning', 'documents/MA3E_Brevet_blanc.pdf', 'button ghost'), link('Fournitures', 'documents/MA3E_Fournitures_DNB_blanc.pdf', 'button ghost'));
    } else if (external(notice.url)) {
      actions.append(link('Voir la ressource', notice.url, 'button ghost'));
    } else if (notice.category && notice.category !== 'Tous') {
      actions.append(link('Voir la rubrique', '#documents/' + resourceCategory(notice.category), 'button ghost'));
    }
  }
  $('latest').replaceChildren(...documentList().slice(0, 3).map(doc => documentCard(doc, true)));
  if (!$('latest').childElementCount) {
    $('latest').append(element('p', data.loadedResources ? 'Aucun document publié.' : 'Chargement des documents…', 'empty'));
  }
}

function eventRow(event, today) {
  const docs = documentList().filter(doc =>
    doc.id === event.document ||
    (event.category === 'stage' && doc.id === 'issue-2') ||
    (event.category === 'dnb' && day(event.start) === '2026-12-03' && ['issue-5', 'issue-6'].includes(doc.id))
  );
  const details = element(docs.length ? 'details' : 'div', '', 'event');
  details.dataset.event = event.id;
  const first = day(event.start);
  const last = event.end && event.allDay ? shiftDay(day(event.end), -1) : first;
  if (!event.periodLabel && first <= today && today <= last) details.setAttribute('aria-current', 'date');
  if (important(event)) details.dataset.important = 'true';
  const startDay = format(event.start, { day: 'numeric' });
  const endDay = format(last, { day: 'numeric' });
  const sameMonth = first.slice(0, 7) === last.slice(0, 7);
  const range = last > first && sameMonth;
  const label = format(event.start, { month: 'short' });
  const time = element('time');
  time.dateTime = event.start;
  if (event.periodLabel) {
    time.append(element('span', event.periodLabel));
  } else {
    time.append(element('strong', range ? startDay + '–' + endDay : startDay, range ? 'range' : ''), element('span', label));
  }
  const title = element('span', '', 'event-title');
  const meta = [
    !event.periodLabel && first <= today && today <= last ? 'Aujourd’hui' : '',
    event.periodLabel ? 'Période indicative' : event.allDay ? (!sameMonth ? 'Jusqu’au ' + format(last, { day: 'numeric', month: 'long' }) : '') : format(event.start, { hour: 'numeric', minute: '2-digit' }),
    event.location
  ].filter(Boolean).join(' · ');
  title.append(element('span', event.title));
  if (meta) title.append(element('small', meta));
  if (!docs.length && event.detail) title.append(element('small', event.detail));
  const row = element(docs.length ? 'summary' : 'div', '', 'event-row');
  row.append(time, title);
  details.append(row);
  if (docs.length) {
    const info = element('div', '', 'event-info');
    if (event.detail) info.append(element('p', event.detail));
    for (const doc of docs) {
      const action = doc.url ? link(doc.title, doc.url, 'text-action') : button(doc.title, () => openResource(doc), 'ghost');
      info.append(action);
    }
    details.append(info);
  }
  return details;
}

const narrowAgenda = window.matchMedia('(max-width: 759px)');
let orientationMilestones;

function agendaEvents(today) {
  const published = events();
  if (!orientationMilestones) return published;
  const [year, month] = today.split('-').map(Number);
  const schoolYear = month >= 9 ? year : year - 1;
  const schoolDate = monthDay => (Number(monthDay.slice(0, 2)) >= 9 ? schoolYear : schoolYear + 1) + '-' + monthDay;
  const annual = orientationMilestones.annual.map((item, index) => ({
    id: 'orientation-annual-' + schoolYear + '-' + index,
    title: item.title, detail: item.detail, periodLabel: item.label,
    start: schoolDate(item.start), end: shiftDay(schoolDate(item.end), 1),
    allDay: true, category: 'orientation'
  }));
  const matches = (event, item) => event.category === item.category &&
    day(event.start) >= item.start && day(event.start) <= item.end &&
    normalize(event.title).replace(/’/g, "'").includes(item.matchTitle.replace(/’/g, "'"));
  const enriched = published.map(event => {
    const milestone = orientationMilestones.dated.find(item => matches(event, item));
    return milestone && !event.detail ? { ...event, detail: milestone.detail } : event;
  });
  const dated = orientationMilestones.dated.filter(item => !published.some(event => matches(event, item))).map(item => ({
    ...item, id: 'orientation-' + item.start + '-' + item.matchTitle,
    end: shiftDay(item.end, 1), allDay: true
  }));
  return [...enriched, ...dated, ...annual].sort((a, b) => a.start.localeCompare(b.start));
}

function renderAgenda() {
  const calendar = $('calendar');
  const open = new Set([...calendar.querySelectorAll('details[open]')].map(item => item.dataset.event));
  const now = new Date();
  const today = day(now);
  const currentMonth = today.slice(0, 7);
  const month = $('month').value >= currentMonth ? $('month').value : currentMonth;
  $('month').min = currentMonth;
  $('month').value = month;
  $('prev-month').disabled = month === currentMonth;
  const monthly = $('period').value === 'month';
  const selector = $('stream');
  const selected = selector.querySelector(':checked');
  if (narrowAgenda.matches && selected.value === 'all') selector.querySelector('[value="classe"]').checked = true;
  const filter = selector.querySelector(':checked').value;
  const list = agendaEvents(today).filter(event => {
    if (!upcoming(event, now)) return false;
    if (!monthly) return true;
    const first = day(event.start).slice(0, 7);
    const last = event.end ? (event.allDay ? shiftDay(day(event.end), -1) : day(event.end)).slice(0, 7) : first;
    return first <= month && last >= month;
  });
  $('month-wrap').hidden = !monthly;
  $('calendar-status').textContent = data.calendarMessage;
  calendar.replaceChildren();
  for (const stream of ['classe', 'orientation']) {
    if (filter !== 'all' && filter !== stream) continue;
    const panel = element('section', '', 'calendar-panel ' + stream);
    const heading = element('h2', stream === 'classe' ? 'Agenda de la classe' : 'Agenda de l’orientation');
    heading.prepend(icon(stream === 'classe' ? 'calendar' : 'compass'));
    panel.append(heading);
    let monthSection;
    let previousMonth;
    const agenda = list.filter(event => (event.category === 'orientation') === (stream === 'orientation'));
    for (const event of agenda) {
      const eventMonth = monthly ? month : day(event.start).slice(0, 7);
      if (eventMonth !== previousMonth) {
        monthSection = element('div', '', 'month-group');
        monthSection.append(element('h3', format(eventMonth + '-01', { month: 'long', year: 'numeric' }), 'month-label'));
        panel.append(monthSection);
        previousMonth = eventMonth;
      }
      const row = eventRow(event, today);
      if (row.tagName === 'DETAILS') row.open = open.has(event.id);
      monthSection.append(row);
    }
    if (!agenda.length) panel.append(element('p', monthly ? 'Aucune date ce mois-ci.' : 'Aucune date à venir.', 'empty'));
    const column = element('div', '', 'agenda-column');
    column.append(panel);
    calendar.append(column);
  }
}
function moveMonth(amount) {
  const value = $('month').value || day().slice(0, 7);
  const [year, month] = value.split('-').map(Number);
  $('month').value = new Date(Date.UTC(year, month - 1 + amount, 1)).toISOString().slice(0, 7);
  renderAgenda();
}

function documentCard(doc, recent = false) {
  const card = element('article', '', 'doc-card');
  card.dataset.category = doc.category;
  const pdf = !doc.url || /\.pdf($|[?#])/i.test(doc.url) || doc.type?.toLowerCase() === 'pdf';
  const titleAction = pdf
    ? button('', () => openResource(doc), 'doc-main')
    : link('', doc.url, 'doc-main');
  if (!pdf) {
    titleAction.target = '_blank';
    titleAction.rel = 'noopener noreferrer';
  }
  const age = Date.now() - Date.parse(doc.publishedAt);
  const detail = [folders[doc.category]?.title, !recent && age >= 0 && age < 7 * dayMs ? 'Nouveau' : ''].filter(Boolean).join(' · ');
  const copy = element('span');
  copy.append(element('small', detail), element('strong', doc.title));
  titleAction.append(icon(pdf ? 'file' : 'arrow'), copy);
  card.append(titleAction);
  const url = doc.url ? new URL(doc.url) : null;
  if (!url || (pdf && url.origin === location.origin)) {
    const take = url ? link('', doc.url, 'ghost button icon-button') : button('', () => downloadResource(doc), 'ghost icon-button');
    if (url) take.download = '';
    take.title = 'Télécharger ' + doc.title;
    take.setAttribute('aria-label', take.title);
    take.append(icon('download'));
    card.append(take);
  }
  return card;
}

function renderLibrary() {
  const selected = route().folder;
  const all = documentList();
  const folderBar = $('folders');
  const focusedFolder = document.activeElement?.dataset.folder;
  folderBar.replaceChildren();
  for (const [key, folder] of Object.entries(folders)) {
    const count = all.filter(doc => doc.category === key).length;
    const tile = link('', '#documents/' + key, 'folder');
    tile.dataset.folder = key;
    if (key === selected) tile.setAttribute('aria-current', 'true');
    tile.append(icon(folder.icon), element('strong', folder.title), element('small', count + ' document' + (count === 1 ? '' : 's')));
    folderBar.append(tile);
  }
  if (focusedFolder) folderBar.querySelector('[data-folder="' + focusedFolder + '"]')?.focus({ preventScroll: true });
  $('orientation-explorer').hidden = selected !== 'orientation';
  $('guide').replaceChildren();
  for (const guide of (folders[selected].guides || []).map(key => data.guides[key]).filter(Boolean)) {
    const panel = element('section', '', 'guide-sheet');
    panel.append(element('h2', guide.title), element('p', guide.intro));
    const grid = element('div', '', 'guide-grid');
    for (const item of guide.items || []) {
      const card = element('article');
      card.append(element('small', item.meta), element('h3', item.title), element('p', item.text));
      grid.append(card);
    }
    panel.append(grid);
    const links = (guide.links || []).filter(item =>
      external(item.url) && !all.some(doc => doc.category === selected && doc.url === item.url)
    );
    const layout = element('div', '', 'guide-layout');
    layout.dataset.folder = selected;
    layout.append(panel);
    if (links.length) {
      const menu = element('aside', '', 'guide-menu');
      const groups = [
        ['S’entraîner', links.filter(item => /entraîner/i.test(item.label))],
        ['Ressources pour le stage', selected === 'stage' ? links : []],
        ['Plus d’informations', selected === 'stage' ? [] : links.filter(item => !/entraîner/i.test(item.label))]
      ];
      for (const [heading, items] of groups) {
        if (!items.length) continue;
        menu.append(element('h3', heading));
        const list = element('ul');
        for (const item of items) {
          const entry = element('li');
          entry.append(link(item.label + ' ↗', item.url, 'text-action'));
          list.append(entry);
        }
        menu.append(list);
      }
      layout.append(menu);
    }
    $('guide').append(layout);
  }
  renderFiles();
}

function renderFiles() {
  const selected = route().folder;
  const query = normalize($('search').value.trim());
  const matches = documentList().filter(doc => doc.category === selected && normalize(doc.title).includes(query));
  if ($('sort').value === 'alpha') matches.sort((a, b) => a.title.localeCompare(b.title, 'fr'));
  $('folder-title').textContent = 'Fichiers · ' + folders[selected].title;
  $('files').replaceChildren(...matches.map(doc => documentCard(doc)));
  if (!matches.length) {
    $('files').append(element('p', query ? 'Aucun titre ne correspond à ta recherche.' : 'Aucun fichier à consulter dans cette rubrique.', 'empty'));
  }
}

let previewObjectUrl = '';
let previewId = 0;
function clearPreview() {
  previewId += 1;
  $('resource-frame').removeAttribute('src');
  if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
  previewObjectUrl = '';
}
function previewUrl(url, title) {
  const full = link('Ouvrir le PDF', url, 'button');
  full.target = '_blank';
  full.rel = 'noopener noreferrer';
  const actions = [full];
  if (url.startsWith('blob:') || new URL(url).origin === location.origin) {
    const save = link('Télécharger', url, 'button ghost');
    save.download = title + '.pdf';
    actions.push(save);
  }
  $('resource-actions').replaceChildren(...actions);
  $('resource-frame').src = url;
  $('resource-frame').hidden = false;
  $('resource-status').textContent = '';
}
function pdfBlob(base64) {
  return new Blob([Uint8Array.from(atob(base64), character => character.charCodeAt(0))], { type: 'application/pdf' });
}
async function openResource(doc, file) {
  clearPreview();
  const id = previewId;
  $('resource-title').textContent = doc.title;
  $('resource-frame').hidden = true;
  $('resource-actions').replaceChildren();
  $('resource-status').textContent = 'Chargement de l’aperçu…';
  if (!$('resource-dialog').open) $('resource-dialog').showModal();
  try {
    if (doc.url) {
      previewUrl(doc.url, doc.title);
      return;
    }
    const blob = file || pdfBlob(await readPdf(doc.id));
    if (id !== previewId || !$('resource-dialog').open) return;
    previewObjectUrl = URL.createObjectURL(blob);
    previewUrl(previewObjectUrl, doc.title);
  } catch {
    if (id === previewId) $('resource-status').textContent = 'Aperçu indisponible. Réessaie depuis le lien de classe.';
  }
}
function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = link('', url);
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
async function downloadResource(doc) {
  try {
    saveBlob(pdfBlob(await readPdf(doc.id)), doc.title + '.pdf');
  } catch {
    $('load-state').textContent = 'Téléchargement indisponible. Réessaie depuis le lien de classe.';
  }
}

function render() {
  const { view } = route();
  for (const id of views) $(id).hidden = id !== view;
  for (const anchor of document.querySelectorAll('.masthead a:not(.brand)')) {
    if (anchor.hash === '#' + view) anchor.setAttribute('aria-current', 'page');
    else anchor.removeAttribute('aria-current');
  }
  $('school-year').textContent = data.year + '–' + (data.year + 1);
  renderHome();
  if (view === 'agenda') renderAgenda();
  if (view === 'documents') renderLibrary();
}

async function json(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}
function mostRecent(current, candidate) {
  if (!current || String(candidate.updatedAt || '') >= String(current.updatedAt || '')) return candidate;
  return current;
}
let calendarTask;
async function syncFeeds() {
  let receivedLive = false;
  async function loadCalendar(url, stream, isLive = false) {
    const feed = await json(url).catch(() => null);
    if (!Array.isArray(feed?.events)) return;
    if (stream === 'classe' && isLive) receivedLive = true;
    data.feeds[stream] = mostRecent(data.feeds[stream], feed);
    render();
  }
  async function loadResources(url) {
    const published = await json(url).catch(() => null);
    if (!Array.isArray(published?.resources) || String(published.updatedAt || '') < data.resourceTimestamp) return;
    data.resourceTimestamp = String(published.updatedAt || '');
    data.resources = published.resources;
    data.reminder = published.reminder;
    data.loadedResources = true;
    render();
  }
  await Promise.all([
    loadCalendar('./calendar.json', 'classe'), loadCalendar(urls.feed + 'calendar.json', 'classe', true),
    loadCalendar('./orientation.json', 'orientation'), loadCalendar(urls.feed + 'orientation.json', 'orientation'),
    loadResources('./resources.json'), loadResources(urls.feed + 'resources.json')
  ]);
  data.calendarMessage = receivedLive ? '' : data.feeds.classe
    ? 'Dernières dates disponibles · synchronisation momentanément indisponible.'
    : 'Agenda indisponible. Réessaie dans un instant.';
  render();
  renderSyncStatus();
}
function fetchFeeds() {
  calendarTask ||= syncFeeds().finally(() => { calendarTask = null; });
  return calendarTask;
}

async function api(path, payload, method = payload === undefined ? 'GET' : 'POST') {
  const headers = { apikey: apiKey, 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(urls.backend + path, {
    method,
    headers,
    body: payload === undefined ? undefined : JSON.stringify(payload),
    cache: 'no-store'
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const body = await response.text();
  return body ? JSON.parse(body) : null;
}
function rpc(name, args = {}) {
  return api('/rest/v1/rpc/ma3e_' + name, args);
}
async function readPdf(id) {
  const pdf = await rpc('read', { k: familyKey, doc: id });
  if (!pdf) throw new Error('PDF indisponible');
  return pdf;
}
async function refreshEditorial() {
  const result = await rpc('editorial').catch(() => null);
  if (Array.isArray(result)) data.editorial = result;
}
async function refreshDeposits() {
  if (!familyKey && !token) {
    data.deposits = [];
    return;
  }
  try {
    data.deposits = await rpc('list', { k: familyKey });
    $('load-state').textContent = '';
  } catch {
    $('load-state').textContent = 'Les dépôts réservés sont indisponibles. Rouvre le lien de classe ou réessaie dans un instant.';
  }
}
async function refreshSettings() {
  const result = await rpc('settings').catch(() => null);
  if (Number.isInteger(result)) data.year = result;
  $('year').elements.start.value = data.year;
}
async function refreshBackend() {
  await Promise.all([refreshEditorial(), refreshDeposits(), refreshSettings()]);
  render();
}

function submit(id, action, message, errorLabel) {
  const form = $(id);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const trigger = event.submitter;
    const status = $(message);
    if (trigger) trigger.disabled = true;
    status.textContent = '';
    try {
      await action(new FormData(form));
    } catch {
      status.textContent = errorLabel;
    } finally {
      if (trigger) trigger.disabled = false;
    }
  });
}

function clearMfaSetup() {
  $('setup').hidden = true;
  $('setup-key').value = '';
  $('setup-qr').removeAttribute('src');
  $('setup-qr').hidden = true;
  $('mfa-account').hidden = true;
  $('mfa').elements.factor.replaceChildren();
  $('mfa-status').textContent = '';
  $('mfa-help').open = false;
}

async function beginMfa(accessToken) {
  if (!accessToken) throw new Error('Session absente');
  token = accessToken;
  try {
    if (!await rpc('member')) throw new Error('Accès refusé');
    if (await rpc('teacher')) {
      if (recoveryPending) showPasswordForm();
      else await openAdmin();
      return;
    }
    const user = await api('/auth/v1/user');
    clearMfaSetup();
    const existing = (user.factors || []).filter(item => item.factor_type === 'totp' && item.status === 'verified');
    $('mfa-lost').hidden = !existing.length;
    const picker = $('mfa').elements.factor;
    if (existing.length) {
      factor = existing[0].id;
      $('mfa-method').textContent = 'Ouvre l’application où tu as configuré ton code de validation.';
      picker.replaceChildren(...existing.map((item, index) =>
        new Option(item.friendly_name || 'Application ' + (index + 1), item.id)
      ));
      $('mfa-account').hidden = existing.length < 2;
    } else {
      const entry = await api('/auth/v1/factors', { factor_type: 'totp', friendly_name: 'MA 3E ' + Date.now() });
      factor = entry.id;
      $('mfa-method').textContent = 'Configure ton application pour obtenir ton premier code de validation.';
      $('setup-key').value = entry.totp.secret;
      const qr = entry.totp.qr_code;
      if (typeof qr === 'string' && qr.startsWith('data:image/svg+xml;')) {
        $('setup-qr').src = qr;
        $('setup-qr').hidden = false;
      } else if (typeof qr === 'string' && qr.trimStart().startsWith('<svg')) {
        $('setup-qr').src = 'data:image/svg+xml,' + encodeURIComponent(qr);
        $('setup-qr').hidden = false;
      }
      $('setup').hidden = false;
    }
    $('identity').hidden = $('recovery').hidden = true;
    $('mfa').hidden = false;
    $('mfa').elements.otp.focus();
  } catch (error) {
    token = '';
    throw error;
  }
}
async function openAdmin() {
  $('login').hidden = true;
  $('admin-workspace').hidden = false;
  $('mfa').reset();
  clearMfaSetup();
  await Promise.all([refreshBackend(), loadInventory()]);
  fillEditor();
  renderSyncStatus();
}

function showPasswordForm() {
  $('identity').hidden = $('recovery').hidden = $('mfa').hidden = true;
  $('password-update').hidden = false;
  clearMfaSetup();
  $('password-update').elements.password.focus();
}
function resetLogin() {
  token = '';
  factor = '';
  recoveryPending = false;
  $('identity').reset();
  $('mfa').reset();
  clearMfaSetup();
  $('recover-link').reset();
  $('recover-link').hidden = $('recovery').hidden = $('mfa').hidden = $('password-update').hidden = true;
  $('login').hidden = $('identity').hidden = false;
}
submit('identity', async payload => {
  const session = await api('/auth/v1/token?grant_type=password', {
    email: String(payload.get('email')).trim(),
    password: payload.get('password')
  });
  $('identity').elements.password.value = '';
  await beginMfa(session.access_token);
}, 'feedback', 'Connexion impossible. Vérifie ton adresse et ton mot de passe.');

$('recover-open').addEventListener('click', () => {
  $('recover-request').elements.email.value = $('identity').elements.email.value;
  $('identity').hidden = true;
  $('recovery').hidden = false;
  $('feedback').textContent = '';
  $('recover-request').elements.email.focus();
});
for (const id of ['recover-back', 'mfa-back']) $(id).addEventListener('click', () => {
  resetLogin();
  $('feedback').textContent = '';
  $('identity').elements.email.focus();
});
submit('recover-request', async payload => {
  await api('/auth/v1/recover?redirect_to=' + encodeURIComponent(urls.site), { email: String(payload.get('email')).trim() });
  $('recover-link').hidden = false;
  $('feedback').textContent = 'Ouvre le lien de réinitialisation reçu. S’il renvoie ailleurs, demande un nouveau lien et colle ici l’adresse du bouton avant de l’ouvrir.';
}, 'feedback', 'Le lien n’a pas pu être envoyé. Vérifie l’adresse ou réessaie dans une minute.');

async function beginRecovery(accessToken) {
  recoveryPending = true;
  try { await beginMfa(accessToken); } catch (error) {
    recoveryPending = false;
    throw error;
  }
}
submit('recover-link', async payload => {
  const url = new URL(payload.get('url'));
  const hash = url.searchParams.get('token');
  if (url.origin !== urls.backend || url.pathname !== '/auth/v1/verify' || url.username || url.password || url.searchParams.get('type') !== 'recovery' || !hash) {
    throw new Error('Lien inattendu');
  }
  $('recover-link').reset();
  const session = await api('/auth/v1/verify', { token_hash: hash, type: 'recovery' });
  await beginRecovery(session.access_token);
}, 'feedback', 'Lien invalide ou déjà utilisé. Demande un nouveau lien de réinitialisation.');

submit('password-update', async payload => {
  await api('/auth/v1/user', { password: payload.get('password') }, 'PUT');
  $('password-update').reset();
  recoveryPending = false;
  await openAdmin();
  $('feedback').textContent = 'Mot de passe enregistré.';
}, 'feedback', 'Le mot de passe n’a pas pu être enregistré. Choisis un autre mot de passe d’au moins 12 caractères.');

submit('mfa', async payload => {
  const code = String(payload.get('otp')).replace(/\s/g, '');
  const input = $('mfa').elements.otp;
  input.removeAttribute('aria-invalid');
  if (!/^[0-9]{6}$/.test(code)) {
    $('mfa-status').textContent = 'Saisis les six chiffres donnés par ton application de validation.';
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  const path = '/auth/v1/factors/' + encodeURIComponent(payload.get('factor') || factor);
  const challenge = await api(path + '/challenge', {});
  const session = await api(path + '/verify', { challenge_id: challenge.id, code });
  token = session.access_token;
  if (!await rpc('teacher')) throw new Error('Accès refusé');
  if (recoveryPending) showPasswordForm();
  else await openAdmin();
}, 'mfa-status', 'Validation impossible. Essaie le prochain code affiché par ton application.');
$('mfa').elements.otp.addEventListener('input', event => {
  event.target.removeAttribute('aria-invalid');
  $('mfa-status').textContent = '';
});

const upload = $('upload').elements;
const editor = $('editor').elements;
const editorSelection = editor.namedItem('item');
for (const [key, folder] of Object.entries(folders)) {
  upload.category.add(new Option(folder.title, key));
  editor.category.add(new Option(folder.title, key));
}
async function loadInventory() {
  inventory = await rpc('inventory');
  const options = inventory.map(doc => {
    const state = doc.state === 'archived' ? 'Archivé' : doc.state === 'draft' ? 'Brouillon'
      : new Date(doc.publication) > new Date() ? 'Programmé' : 'Publié';
    return new Option(state + ' · ' + doc.title, doc.id);
  });
  upload.existing.replaceChildren(new Option('Nouveau document', ''), ...options);
  selectDocument();
}
function selectDocument() {
  const doc = inventory.find(item => item.id === upload.existing.value);
  upload.title.value = doc?.title || '';
  upload.category.value = doc?.category || 'classe';
  upload.description.value = doc?.description || '';
  upload.state.value = doc?.state || 'draft';
  upload.publicApproved.checked = false;
  const when = new Date(doc?.publication || Date.now());
  const local = new Date(when.getTime() - when.getTimezoneOffset() * 60_000);
  upload.publication.value = local.toISOString().slice(0, 16);
  upload.pdf.value = '';
  upload.pdf.multiple = !doc;
  $('remove').hidden = !doc;
  chooseFiles([]);
}
function filenameTitle(file) {
  return file.name.replace(/\.pdf$/i, '').replace(/[_-]/g, ' ').trim().slice(0, 100);
}
function chooseFiles(files) {
  selectedFiles = Array.from(files);
  const many = selectedFiles.length > 1 && !upload.existing.value;
  upload.title.required = !many;
  $('document-title').hidden = many;
  if (selectedFiles.length === 1 && !upload.existing.value && !upload.title.value) {
    upload.title.value = filenameTitle(selectedFiles[0]);
  }
  const list = $('selected-pdfs');
  list.replaceChildren(...selectedFiles.map(file => element('li', file.name)));
  list.hidden = !selectedFiles.length;
}
upload.existing.addEventListener('change', selectDocument);
upload.pdf.addEventListener('change', () => chooseFiles(upload.pdf.files));
$('drop-zone').addEventListener('dragover', event => {
  event.preventDefault();
  $('drop-zone').classList.add('is-over');
});
$('drop-zone').addEventListener('dragleave', () => $('drop-zone').classList.remove('is-over'));
$('drop-zone').addEventListener('drop', event => {
  event.preventDefault();
  $('drop-zone').classList.remove('is-over');
  upload.pdf.value = '';
  chooseFiles(event.dataTransfer.files);
});

function fileBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
async function validPdf(file) {
  return file.size > 4 && file.size <= 5_242_880 && await file.slice(0, 5).text() === '%PDF-';
}

submit('upload', async payload => {
  const id = payload.get('existing') || null;
  const files = selectedFiles;
  const status = $('upload-status');
  const publish = payload.get('state') === 'published';
  if (publish && !payload.has('publicApproved')) {
    status.textContent = 'Vérifie les fichiers avant de cocher la case de publication.';
    return;
  }
  if ((!files.length && !id) || (files.length > 1 && id)) {
    status.textContent = id ? 'Choisis un seul PDF pour remplacer le document.' : 'Choisis au moins un PDF.';
    return;
  }
  const failures = [];
  let stored = 0;
  for (const file of files.length ? files : [null]) {
    try {
      if (file && !await validPdf(file)) throw new Error('PDF invalide');
      await rpc('edit', {
        doc: id,
        t: files.length > 1 ? filenameTitle(file) : String(payload.get('title')).trim(),
        c: payload.get('category'),
        descr: payload.get('description'),
        s: payload.get('state'),
        p: new Date(payload.get('publication') || Date.now()).toISOString(),
        pdf: file ? await fileBase64(file) : null
      });
      stored += 1;
    } catch (error) {
      failures.push({ file, name: file?.name || payload.get('title') });
    }
  }
  if (stored) {
    await loadInventory();
    fillEditor();
    await refreshDeposits();
    render();
  }
  if (failures.length) {
    chooseFiles(failures.map(item => item.file).filter(Boolean));
    status.textContent = stored + ' enregistré(s). À vérifier ou réessayer : ' + failures.map(item => item.name).join(', ') + '.';
  } else {
    status.textContent = stored > 1 ? stored + ' documents enregistrés.' : 'Document enregistré.';
  }
}, 'upload-status', 'L’enregistrement a été interrompu. Recharge la liste avant de réessayer.');

$('preview').addEventListener('click', async () => {
  const file = selectedFiles[0];
  const id = upload.existing.value;
  if (!file && !id) {
    $('upload-status').textContent = 'Choisis d’abord un PDF.';
    return;
  }
  if (file && !await validPdf(file)) {
    $('upload-status').textContent = 'Choisis un PDF valide de 5 Mo maximum.';
    return;
  }
  openResource({ id, title: upload.title.value || (file ? filenameTitle(file) : 'Document') }, file);
});
$('remove').addEventListener('click', async () => {
  const id = upload.existing.value;
  if (!id || !confirm('Supprimer définitivement ce PDF ?')) return;
  try {
    await rpc('edit', { doc: id, t: '', c: '', s: 'delete', p: null, descr: '', pdf: null });
    await loadInventory();
    fillEditor();
    await refreshDeposits();
    render();
    $('upload-status').textContent = 'Document supprimé.';
  } catch {
    $('upload-status').textContent = 'La suppression a échoué.';
  }
});

function fillEditor() {
  const item = editorSelection.value;
  editorSelection.replaceChildren(new Option('Nouvel élément', ''), ...data.editorial.map(entry => new Option(entry.title, entry.id)));
  editor.document.replaceChildren(new Option('Aucun', ''), ...inventory.map(doc => new Option(doc.title, doc.id)));
  editorSelection.value = data.editorial.some(entry => entry.id === item) ? item : '';
  selectItem();
}
function selectItem() {
  const entry = data.editorial.find(item => item.id === editorSelection.value);
  const defaults = { kind: 'event', category: 'orientation', starts: day(), ends: day() };
  for (const key of ['title', 'detail', 'kind', 'starts', 'ends', 'category', 'document']) {
    editor[key].value = entry?.[key] || defaults[key] || '';
  }
  editor.priority.checked = Boolean(entry?.priority);
  editor.publicApproved.checked = false;
  $('delete-item').hidden = !entry;
}
editorSelection.addEventListener('change', selectItem);
async function saveItem(remove) {
  const args = { item: editorSelection.value || null, remove_item: remove, priority: editor.priority.checked };
  for (const key of ['title', 'detail', 'kind', 'starts', 'ends', 'category', 'document']) {
    args[key] = editor[key].value || (key === 'document' ? null : '');
  }
  await rpc('save_item', args);
  await refreshEditorial();
  fillEditor();
  render();
  $('editor-status').textContent = remove ? 'Élément supprimé.' : 'Élément enregistré.';
}
submit('editor', async () => {
  if (editor.ends.value < editor.starts.value) {
    $('editor-status').textContent = 'La date de fin doit suivre le début.';
    return;
  }
  await saveItem(false);
}, 'editor-status', 'L’enregistrement a échoué.');
$('delete-item').addEventListener('click', () => {
  if (confirm('Supprimer cet élément ?')) saveItem(true).catch(() => { $('editor-status').textContent = 'La suppression a échoué.'; });
});
$('preview-item').addEventListener('click', () => {
  $('item-title').textContent = editor.title.value || 'Aperçu';
  $('item-date').textContent = [editor.starts.value, editor.ends.value]
    .filter((value, index, dates) => value && dates.indexOf(value) === index)
    .map(value => format(value, { day: 'numeric', month: 'long', year: 'numeric' })).join(' – ');
  $('item-detail').textContent = editor.detail.value;
  $('item-dialog').showModal();
});

function renderSyncStatus() {
  const list = $('sync-info');
  const label = (feed, fallback) => feed?.updatedAt
    ? format(feed.updatedAt, { dateStyle: 'medium', timeStyle: 'short' }) + ' · ' + feed.events.length + ' dates'
    : fallback;
  list.replaceChildren(
    element('dt', 'Classe'), element('dd', label(data.feeds.classe, 'Flux indisponible')),
    element('dt', 'Orientation'), element('dd', label(data.feeds.orientation, 'Dates du calendrier collectif et ajouts manuels'))
  );
}
$('sync-refresh').addEventListener('click', async event => {
  event.currentTarget.disabled = true;
  const control = event.currentTarget;
  try { await Promise.all([fetchFeeds(), refreshBackend()]); } finally { control.disabled = false; }
});
submit('year', async payload => {
  const start = Number(payload.get('start'));
  await rpc('set_year', { year_start: start });
  data.year = start;
  render();
  $('year-status').textContent = 'Année scolaire enregistrée.';
}, 'year-status', 'L’année scolaire n’a pas pu être enregistrée.');
$('backup').addEventListener('click', async event => {
  const control = event.currentTarget;
  const status = $('backup-status');
  control.disabled = true;
  status.textContent = 'Préparation de la sauvegarde…';
  try {
    const docs = await rpc('inventory');
    const files = [];
    for (const doc of docs) files.push({ ...doc, content: await readPdf(doc.id) });
    const content = { version: 1, schoolYear: data.year, savedAt: new Date().toISOString(), editorial: await rpc('editorial'), documents: files };
    saveBlob(new Blob([JSON.stringify(content)], { type: 'application/json' }), 'ma3e-' + day() + '.json');
    status.textContent = 'Sauvegarde téléchargée. Conserve ce fichier dans un espace réservé.';
  } catch {
    status.textContent = 'La sauvegarde a échoué. Réessaie après t’être reconnecté.';
  } finally {
    control.disabled = false;
  }
});
$('logout').addEventListener('click', async () => {
  try { await api('/auth/v1/logout?scope=local', {}); } catch { /* This tab releases its access token below. */ }
  token = '';
  factor = '';
  inventory = [];
  data.editorial = [];
  $('admin-workspace').hidden = true;
  resetLogin();
  $('feedback').textContent = 'Déconnexion effectuée.';
  await refreshBackend();
});

for (const target of document.querySelectorAll('[data-icon]')) target.prepend(icon(target.dataset.icon));
$('legal-open').addEventListener('click', () => $('legal').showModal());
$('resource-dialog').addEventListener('close', clearPreview);
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  $('content').focus();
});
$('month').value = day().slice(0, 7);
$('month').addEventListener('change', renderAgenda);
$('period').addEventListener('change', renderAgenda);
$('stream').addEventListener('change', renderAgenda);
$('prev-month').addEventListener('click', () => moveMonth(-1));
$('next-month').addEventListener('click', () => moveMonth(1));
$('today').addEventListener('click', () => {
  $('month').value = day().slice(0, 7);
  $('period').value = 'month';
  renderAgenda();
});
$('search').addEventListener('input', renderFiles);
$('sort').addEventListener('change', renderFiles);
let lastView = route().view;
let lastFolder = route().folder;
window.addEventListener('hashchange', () => {
  const current = route();
  if (current.folder !== lastFolder) $('search').value = '';
  render();
  if (lastView !== current.view) {
    window.scrollTo(0, 0);
    $(current.view).querySelector('h1').setAttribute('tabindex', '-1');
    $(current.view).querySelector('h1').focus({ preventScroll: true });
  }
  lastView = current.view;
  lastFolder = current.folder;
});
for (const control of $('orientation-explorer').querySelectorAll('[data-topic]')) {
  control.addEventListener('click', () => {
    const opening = control.getAttribute('aria-expanded') === 'false';
    for (const choice of $('orientation-explorer').querySelectorAll('[data-topic]')) {
      const active = opening && choice === control;
      choice.setAttribute('aria-expanded', String(active));
      $(choice.getAttribute('aria-controls')).hidden = !active;
    }
  });
}
$('explore-agenda').addEventListener('click', () => {
  $('stream').querySelector('[value="orientation"]').checked = true;
  $('period').value = 'next';
});
json('./guides.json').then(result => {
  data.guides = result;
  for (const item of result.Orientation.highlights) {
    const card = element('article');
    card.append(element('h4', item.title), element('p', item.text));
    $('explore-compare').append(card);
  }
  for (const item of result.Orientation.items.slice(2)) {
    const step = element('li');
    step.append(element('small', item.meta), element('h4', item.title), element('p', item.text));
    $('explore-steps').append(step);
  }
  render();
}).catch(() => {});
json('./orientation-reperes.json').then(steps => {
  orientationMilestones = steps;
  if (route().view === 'agenda') renderAgenda();
}).catch(() => {});
narrowAgenda.addEventListener('change', () => {
  if (route().view === 'agenda') renderAgenda();
});

render();
fetchFeeds();
refreshBackend();
if (recoveryToken) beginRecovery(recoveryToken).catch(() => { $('feedback').textContent = 'Lien de réinitialisation expiré ou compte non autorisé.'; });
else if (mailError) $('feedback').textContent = 'Le lien a expiré. Demande un nouveau lien de réinitialisation.';
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    fetchFeeds();
    refreshBackend();
  }
});
setInterval(() => {
  if (!document.hidden) {
    fetchFeeds();
    refreshBackend();
  }
}, 300_000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
