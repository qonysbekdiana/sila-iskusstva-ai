// Игровая комната: четыре игры и расширенный банк заданий из games.json.
let GB = {boards: [], sequences: {}, causes: {}, memory: {}, comics: {}};
fetch('games.json').then(r => r.ok ? r.json() : null).then(bank => { if (bank) GB = bank; }).catch(() => {});

const pickSome = (list, count) => shuffle(list).slice(0, count);
const gameOptions = (items, current) => items.map(([value, label]) =>
  `<option value="${esc(value)}" ${String(current) === String(value) ? 'selected' : ''}>${esc(label)}</option>`).join('');

function startGame(index) {
  game = {i: index, attempts: 0, selected: [], done: []};
  if (index === 0) startGroup(0);
  else if (index === 2) startOrder(comicsFor(wi).length || W[wi].order.length ? wi : 4, 0, 'comic');
  else if (index === 5) startMatch(-1);
  else memoryMode('work');
  $('gamearea').scrollIntoView({block: 'nearest'});
}

/* ---------- Литературная четвёрка ---------- */

function groupBoards() {
  const fromWorks = range => ({
    groups: range.filter(work => W[work]?.group.length).map(work => ({
      work,
      label: 'Герои произведения',
      items: W[work].group.map(i => {
        const character = W[work].characters[i];
        if (character.name === 'Моцарт' && work !== 0) return 'Таинственный музыкант';
        const qualifier = character.name === 'Моцарт' ? ' · трагедия' :
          character.kind === 'Место действия' ? ' · образ' : '';
        return character.name + qualifier;
      }),
      explain: W[work].theme
    }))
  });
  return [
    {title: 'Музыка и искусство', ...fromWorks([0, 1, 2, 3])},
    {title: 'Новые произведения', ...fromWorks([4, 5, 6, 7])},
    ...GB.boards
  ];
}

function startGroup(setIndex) {
  const board = groupBoards()[setIndex] || groupBoards()[0];
  Object.assign(game, {setIndex, feedback: '', attempts: 0, selected: [], done: [], won: false, groups: board.groups});
  game.tiles = shuffle(board.groups.flatMap((group, g) => group.items.map(name => ({g, name}))));
  drawGroup();
}

function drawGroup() {
  const current = game;
  const solved = current.done.map(g => {
    const group = current.groups[g];
    return `<li class="solved-group"><h4>${esc(W[group.work].title)}</h4><p>${group.items.map(esc).join(' · ')}</p>
      <p class="solved-explain"><b>Арти · справка:</b> ${esc(group.explain)}</p></li>`;
  }).join('');
  const tiles = current.tiles.map((entry, index) => {
    if (current.done.includes(entry.g)) return '';
    const selected = current.selected.includes(index);
    return `<button type="button" data-group-tile="${index}" class="${selected ? 'selected' : ''}"
      aria-pressed="${selected}" onclick="tile(${index})">${esc(entry.name)}</button>`;
  }).join('');
  $('gamearea').innerHTML = `<h3>Литературная четвёрка</h3>
    <p>Найди карточки одного произведения: в группе три или четыре карточки.</p>
    <label>Подборка <select onchange="startGroup(Number(this.value))">
      ${gameOptions(groupBoards().map((board, i) => [i, board.title]), current.setIndex)}
    </select></label>
    ${solved ? `<ul class="solved-groups" aria-label="Собранные группы">${solved}</ul>` : ''}
    ${tiles ? `<div class="tiles group-tiles" aria-label="Оставшиеся карточки">${tiles}</div>` : ''}
    <p class="group-count">Попытки: ${current.attempts} · Собрано: ${current.done.length}/${current.groups.length} · Выбрано: ${current.selected.length}</p>
    ${current.won ? btn('Новая подборка', `startGroup(${(current.setIndex + 1) % groupBoards().length})`) :
      `<div class="row"><button type="button" id="check-group" onclick="checkGroup()" ${current.selected.length < 3 ? 'disabled' : ''}>Проверить группу</button>
      ${btn('Подсказка', 'hintGroup()', 'ghost')}</div>`}
    <p id="gamefeedback" role="status" tabindex="-1">${esc(current.feedback || '')}</p>`;
}

function tile(index) {
  const entry = game.tiles[index];
  if (!entry || game.done.includes(entry.g)) return;
  if (game.selected.includes(index)) {
    game.selected = game.selected.filter(selected => selected !== index);
  } else if (game.selected.length < 4) {
    game.selected.push(index);
  } else {
    game.feedback = 'Уже выбраны четыре карточки. Проверь группу или сними выделение.';
    $('gamefeedback').textContent = game.feedback;
    return;
  }
  game.feedback = '';
  drawGroup();
  document.querySelector(`[data-group-tile="${index}"]`)?.focus({preventScroll: true});
}

function checkGroup() {
  if (game.selected.length < 3) return;
  game.attempts++;
  const g = game.tiles[game.selected[0]].g;
  const sameGroup = game.selected.every(index => game.tiles[index].g === g);
  const size = game.groups[g].items.length;
  if (sameGroup && game.selected.length === size) {
    game.done.push(g);
    game.selected = [];
    game.feedback = 'Собрано: «' + W[game.groups[g].work].title + '».';
    if (game.done.length === game.groups.length) {
      win();
      game.feedback += ' Все группы собраны!';
    }
  } else if (sameGroup) {
    game.feedback = 'Все карточки из одной группы, но в ней ' + (size > game.selected.length ? 'есть ещё одна карточка.' : 'только три карточки.');
  } else {
    game.feedback = 'Эти карточки относятся к разным произведениям. Измени выбор и проверь снова.';
  }
  drawGroup();
  ($('check-group')?.disabled ? document.querySelector('[data-group-tile]') : $('check-group'))?.focus({preventScroll: true});
}

function hintGroup() {
  const g = game.groups.findIndex((_, i) => !game.done.includes(i));
  if (g < 0) return;
  const group = game.groups[g];
  game.feedback = 'В одной группе: ' + group.items.slice(0, 2).join(' и ') + '. Всего в ней ' + group.items.length + ' карточки.';
  $('gamefeedback').textContent = game.feedback;
}

/* ---------- Собери сюжет ---------- */

const comicsFor = work => (GB.comics || {})[work] || [];

function sequencesFor(work) {
  const own = {title: W[work].order_title || 'События произведения', events: W[work].order.map(text => ['•', text])};
  const bank = GB.sequences[work];
  const panels = comicsFor(work);
  const comic = panels.length ? [{title: 'Кадры комикса', pics: true, events: panels.map(p => ['', p.caption, p.img])}] : [];
  if (!bank) return own.events.length ? [...comic, own] : comic;
  return [...comic, ...bank.map(item => item.fromWork ? {title: item.title, events: own.events} : item)];
}

function startOrder(work, sequence = 0, mode = 'full') {
  const list = sequencesFor(work);
  if (!list.length && !comicsFor(work).length) return startOrder(4);
  if (mode === 'comic' && !comicsFor(work).length) mode = 'full';
  if (mode === 'comic') {
    const panels = comicsFor(work);
    Object.assign(game, {work, sequence, mode, panels, won: false, attempts: 0, message: '', picked: null, checked: false});
    do game.layout = shuffle(panels.map((_, i) => i)); while (game.layout.every((p, i) => p === i));
    return drawOrder();
  }
  const chosen = list[Math.min(sequence, list.length - 1)];
  const hasCauses = (GB.causes[work] || []).length > 1;
  if (mode === 'cause' && !hasCauses) mode = 'full';
  Object.assign(game, {work, sequence: list.indexOf(chosen), mode, pics: !!chosen.pics, events: chosen.events, order: [], won: false, attempts: 0, message: ''});
  game.pool = shuffle(chosen.events.map((_, i) => i));
  if (mode === 'gap') {
    game.gap = Math.floor(Math.random() * chosen.events.length);
    const others = W.flatMap((_, w) => w === work ? [] : sequencesFor(w).filter(item => !!item.pics === !!chosen.pics).flatMap(item => item.events));
    game.options = shuffle([chosen.events[game.gap], ...pickSome(others, 3)]);
  }
  if (mode === 'cause') {
    game.pairs = GB.causes[work];
    game.right = shuffle(game.pairs.map((_, i) => i));
    game.choice = null;
    game.done = [];
  }
  drawOrder();
}

function eventChip([icon, text, img]) {
  if (img) return `<span class="story-pic"><img src="${esc(img)}" alt="" loading="lazy" width="800" height="600"><span>${esc(text)}</span></span>`;
  return `<span class="event-icon" aria-hidden="true">${esc(icon)}</span> ${esc(text)}`;
}

function drawOrder() {
  const current = game;
  const list = sequencesFor(current.work);
  const modes = [...(comicsFor(current.work).length ? [['comic', 'Комикс']] : []), ['full', 'Полная история'], ['gap', 'Пропущенный кадр']];
  if ((GB.causes[current.work] || []).length > 1) modes.push(['cause', 'Причина и следствие']);
  let body = '';
  if (current.mode === 'comic') {
    body = comicBody(current);
  } else if (current.mode === 'full') {
    const complete = current.order.length === current.events.length;
    body = `<p>Выбери ${current.pics ? 'кадры' : 'события'} по порядку. Всего кадров: ${current.events.length}.</p>
      <ol class="story-line${current.pics ? ' pics' : ''}">${current.order.map(i => '<li>' + eventChip(current.events[i]) + '</li>').join('')}</ol>
      <div class="row${current.pics ? ' story-pool' : ''}">${current.pool.filter(i => !current.order.includes(i)).map(i =>
        `<button class="ghost story-card" onclick="orderPick(${i})">${eventChip(current.events[i])}</button>`).join('')}</div>
      <p id="gamefeedback" aria-live="polite">${complete ? current.won ? '✓ Верный порядок!' : 'Порядок пока не совпал. Попробуй снова.' : ''}</p>
      <div class="row">${current.order.length && !current.won ? btn('Убрать последний', 'orderUndo()', 'ghost') : ''}${btn('Начать заново', `startOrder(${current.work},${current.sequence},'full')`, 'ghost')}</div>`;
  } else if (current.mode === 'gap') {
    body = `<p>Какой кадр пропущен?</p>
      <ol class="story-line${current.pics ? ' pics' : ''}">${current.events.map((event, i) => i === current.gap ?
        `<li class="story-gap">${current.won ? eventChip(event) : current.pics ? '<span class="story-pic story-hole"><span class="story-q">?</span><span>Пропущенный кадр</span></span>' : '❓ ……'}</li>` : '<li>' + eventChip(event) + '</li>').join('')}</ol>
      ${current.won ? '' : `<div class="row${current.pics ? ' story-pool' : ''}">${current.options.map((option, i) =>
        `<button class="ghost story-card" onclick="gapPick(${i})">${eventChip(option)}</button>`).join('')}</div>`}
      <p id="gamefeedback" aria-live="polite">${esc(current.message)}</p>
      ${btn('Другой кадр', `startOrder(${current.work},${current.sequence},'gap')`, 'ghost')}`;
  } else {
    body = `<p>Выбери причину, затем её следствие.</p>
      <div class="grid"><div>${current.pairs.map(([cause], i) => current.done.includes(i) ? '' :
        `<p>${btn(esc(cause), `causePick(${i})`, current.choice === i ? 'gold' : 'ghost')}</p>`).join('')}</div>
      <div>${current.right.filter(i => !current.done.includes(i)).map(i =>
        `<p>${btn('→ ' + esc(current.pairs[i][1]), `effectPick(${i})`, 'ghost')}</p>`).join('')}</div></div>
      ${current.done.length ? `<ul class="cause-done">${current.done.map(i => `<li>${esc(current.pairs[i][0])} → ${esc(current.pairs[i][1])}</li>`).join('')}</ul>` : ''}
      <p id="gamefeedback" aria-live="polite">${esc(current.message)}</p>
      ${btn('Начать заново', `startOrder(${current.work},0,'cause')`, 'ghost')}`;
  }
  $('gamearea').innerHTML = `<h3>Собери сюжет</h3>
    <div class="row game-controls">
      <label>Произведение <select onchange="startOrder(Number(this.value),0,'${current.mode}')">
        ${gameOptions(W.map((work, i) => [i, work.title]).filter(([i]) => sequencesFor(i).length || comicsFor(i).length), current.work)}
      </select></label>
      ${list.length > 1 && !['cause', 'comic'].includes(current.mode) ? `<label>Задание <select onchange="startOrder(${current.work},Number(this.value),'${current.mode}')">
        ${gameOptions(list.map((item, i) => [i, item.title]), current.sequence)}</select></label>` : ''}
      <label>Режим <select onchange="startOrder(${current.work},${current.sequence},this.value)">${gameOptions(modes, current.mode)}</select></label>
    </div>${body}`;
}

/* Комикс: кадры перемешаны, их переставляют перетаскиванием или двумя нажатиями. */
let comicCaptions = localStorage.getItem('artiComicCaptions') !== 'off';

function comicBody(current) {
  const panels = current.layout.map((p, pos) => {
    const panel = current.panels[p];
    const state = current.checked ? (p === pos ? ' right' : ' wrong') : '';
    const picked = current.picked === pos ? ' picked' : '';
    return `<li><button type="button" class="comic-panel${state}${picked}" data-pos="${pos}"
      aria-label="Место ${pos + 1}: ${esc(panel.caption)}${current.picked === pos ? '. Выбрано' : ''}"
      onpointerdown="comicDown(event, ${pos})" onclick="comicTap(${pos})">
      <span class="comic-num" aria-hidden="true">${pos + 1}</span>
      <img src="${esc(panel.img)}" alt="" draggable="false" loading="lazy" width="800" height="600">
      ${comicCaptions || current.won ? `<span class="comic-caption">${esc(panel.caption)}</span>` : ''}
    </button></li>`;
  }).join('');
  const right = current.layout.filter((p, i) => p === i).length;
  return `<p>Кадры комикса перепутались. Перетащи кадр на нужное место или нажми два кадра, чтобы поменять их местами.</p>
    <ol class="comic-page${current.won ? ' won' : ''}" aria-label="Страница комикса">${panels}</ol>
    <p id="gamefeedback" role="status">${esc(current.message)}</p>
    <div class="row">
      ${current.won ? '' : btn('Проверить порядок', 'comicCheck()')}
      ${btn(comicCaptions ? 'Без подписей' : 'С подписями', 'comicToggleCaptions()', 'ghost')}
      ${btn('Перемешать заново', `startOrder(${current.work},0,'comic')`, 'ghost')}
    </div>
    <p class="group-count">Проверок: ${current.attempts}${current.checked && !current.won ? ' · На месте: ' + right + ' из ' + current.layout.length : ''}</p>`;
}

function comicSwap(a, b) {
  if (a === b || game.won) return;
  [game.layout[a], game.layout[b]] = [game.layout[b], game.layout[a]];
  game.picked = null;
  game.checked = false;
  game.message = '';
  drawOrder();
  document.querySelector(`.comic-panel[data-pos="${b}"]`)?.focus({preventScroll: true});
}

let comicDrag = null;
function comicTap(pos) {
  if (comicDrag?.moved || game.won) return;
  if (game.picked === null) { game.picked = pos; game.message = 'Теперь нажми кадр, с которым поменять.'; drawOrder(); }
  else if (game.picked === pos) { game.picked = null; game.message = ''; drawOrder(); }
  else comicSwap(game.picked, pos);
  document.querySelector(`.comic-panel[data-pos="${pos}"]`)?.focus({preventScroll: true});
}

function comicDown(event, pos) {
  if (game.won || event.button > 0) return;
  const el = event.currentTarget;
  comicDrag = {pos, x: event.clientX, y: event.clientY, moved: false, el, ghost: null};
  const move = e => {
    const d = comicDrag;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
    if (!d.moved) {
      d.moved = true;
      const r = el.getBoundingClientRect();
      d.ghost = el.cloneNode(true);
      d.ghost.className = 'comic-panel comic-ghost';
      Object.assign(d.ghost.style, {width: r.width + 'px', height: r.height + 'px'});
      d.dx = d.x - r.left; d.dy = d.y - r.top;
      document.body.appendChild(d.ghost);
      el.classList.add('dragging');
    }
    e.preventDefault();
    d.ghost.style.transform = `translate(${e.clientX - d.dx}px, ${e.clientY - d.dy}px) rotate(-2deg)`;
    document.querySelectorAll('.comic-panel.over').forEach(n => n.classList.remove('over'));
    comicTarget(e)?.classList.add('over');
  };
  const up = e => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    const d = comicDrag;
    if (!d) return;
    d.ghost?.remove();
    el.classList.remove('dragging');
    const target = d.moved && e.type === 'pointerup' ? comicTarget(e) : null;
    if (target) comicSwap(d.pos, Number(target.dataset.pos));
    else document.querySelectorAll('.comic-panel.over').forEach(n => n.classList.remove('over'));
    setTimeout(() => { comicDrag = null; }, 0);
  };
  window.addEventListener('pointermove', move, {passive: false});
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}

function comicTarget(e) {
  const node = document.elementFromPoint(e.clientX, e.clientY)?.closest('.comic-panel:not(.comic-ghost)');
  return node && Number(node.dataset.pos) !== comicDrag.pos ? node : null;
}

function comicCheck() {
  game.attempts++;
  game.checked = true;
  game.picked = null;
  const right = game.layout.filter((p, i) => p === i).length;
  if (right === game.layout.length) {
    win();
    game.won = true;
    game.message = '✓ Комикс собран! Все ' + right + ' кадров на своих местах.';
  } else {
    game.message = 'На своих местах ' + right + ' из ' + game.layout.length + ' кадров. Зелёные стоят верно, красные нужно переставить.';
  }
  drawOrder();
}

function comicToggleCaptions() {
  comicCaptions = !comicCaptions;
  localStorage.setItem('artiComicCaptions', comicCaptions ? 'on' : 'off');
  drawOrder();
}

function orderPick(index) {
  if (game.order.includes(index)) return;
  game.order.push(index);
  if (game.order.length === game.events.length && game.order.every((choice, i) => choice === i)) win();
  drawOrder();
}
function orderUndo() { game.order.pop(); drawOrder(); }

function gapPick(index) {
  game.attempts++;
  if (game.options[index] === game.events[game.gap]) {
    win();
    game.message = '✓ Верно! Этот кадр стоит на своём месте.';
  } else {
    game.message = 'Этот кадр из другого произведения. Попробуй ещё.';
  }
  drawOrder();
}

function causePick(index) { game.choice = index; game.message = ''; drawOrder(); }
function effectPick(index) {
  if (game.choice === null) { game.message = 'Сначала выбери причину.'; drawOrder(); return; }
  game.attempts++;
  if (game.choice === index) {
    game.done.push(index);
    game.choice = null;
    game.message = game.done.length === game.pairs.length ? (win(), '✓ Все связи найдены!') : 'Верно!';
  } else {
    game.message = 'Это следствие другой причины. Попробуй ещё.';
  }
  drawOrder();
}

/* ---------- Верни слово к жизни ---------- */

function startMatch(workIndex) {
  const source = workIndex < 0 ? [0, 1, 2, 3, 4, 12].map(i => [D[i][0], D[i][1], D[i][6]]) :
    W[workIndex].glossary.map(([word, meaning]) => [word, meaning, '']);
  Object.assign(game, {work: workIndex, pairs: pickSome(source, 6), choice: null, attempts: 0, done: [], won: false, saved: [], wrong: null, preview: null});
  game.left = shuffle(game.pairs.map((_, i) => i));
  game.right = shuffle(game.pairs.map((_, i) => i));
  drawMatch();
}

function drawMatch(message = '') {
  const current = game;
  const total = current.pairs.length;
  const source = current.work < 0 ? 6 : W[current.work].glossary.length;
  const chosen = current.choice === null ? null : current.pairs[current.choice][0];
  const hint = message || (current.won ? 'Все слова вернулись к жизни!' : chosen ?
    `Теперь выбери значение слова «${chosen}».` : 'Выбери слово слева, затем его значение справа.');
  $('gamearea').innerHTML = `<h3>Мастерская забытых слов</h3>
    <div class="row game-controls"><label>Словарь <select onchange="startMatch(Number(this.value))">
      <option value="-1" ${current.work === -1 ? 'selected' : ''}>Устаревшие слова</option>
      ${W.map((work, i) => `<option value="${i}" ${current.work === i ? 'selected' : ''}>${esc(work.title)}</option>`).join('')}
    </select></label></div>
    <p class="match-sub">Соедини слово и его значение · <b>${current.done.length}/${total}</b>${source > total ? ' · в каждом раунде новые слова' : ''}</p>
    <div class="match-progress" aria-hidden="true"><span style="width:${Math.round(current.done.length / total * 100)}%"></span></div>
    <div class="match-board" id="matchboard">
      <svg class="match-lines" id="matchlines" aria-hidden="true"></svg>
      <div class="match-col" aria-label="Слова">${current.left.map(i => {
        const done = current.done.includes(i);
        return `<button type="button" class="match-card word ${done ? 'done' : ''} ${current.choice === i ? 'active' : ''}" data-word="${i}"
          ${done ? 'disabled' : ''} aria-pressed="${current.choice === i}" onclick="chooseWord(${i})">${esc(current.pairs[i][0])}</button>`;
      }).join('')}</div>
      <div class="match-col" aria-label="Значения">${current.right.map(i => {
        const done = current.done.includes(i);
        const icon = current.pairs[i][2];
        return `<button type="button" class="match-card meaning ${done ? 'done' : ''} ${current.wrong === i ? 'wrong' : ''}" data-meaning="${i}"
          ${done ? 'disabled' : ''} onclick="matchWord(${i})" onmouseenter="previewLink(${i})" onfocus="previewLink(${i})"
          onmouseleave="previewLink(null)" onblur="previewLink(null)">${icon ? `<span class="match-icon" aria-hidden="true">${icon}</span>` : ''}<span>${esc(current.pairs[i][1])}</span></button>`;
      }).join('')}</div>
    </div>
    <p class="match-hint" aria-live="polite">${esc(hint)}</p>
    ${current.done.length ? `<ul class="word-found">${current.done.map(i => `<li><b>${esc(current.pairs[i][0])}</b> — ${esc(current.pairs[i][1])}
      ${current.saved.includes(i) ? '<span class="muted">✓ в «Моих словах»</span>' : btn('＋ В «Мои слова»', `saveGameWord(${i})`, 'ghost small')}</li>`).join('')}</ul>` : ''}
    ${current.won ? btn('Новый раунд', `startMatch(${current.work})`) : ''}`;
  drawLines();
}

function linkPath(board, from, to) {
  const b = board.getBoundingClientRect(), f = from.getBoundingClientRect(), t = to.getBoundingClientRect();
  const x1 = f.right - b.left, y1 = f.top + f.height / 2 - b.top;
  const x2 = t.left - b.left - 4, y2 = t.top + t.height / 2 - b.top;
  const bend = Math.max(24, (x2 - x1) / 2);
  return `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`;
}

function drawLines() {
  const board = $('matchboard'), svg = $('matchlines');
  if (!board || !svg || game?.i !== 5) return;
  const word = i => board.querySelector(`[data-word="${i}"]`), meaning = i => board.querySelector(`[data-meaning="${i}"]`);
  let paths = game.done.map(i => `<path class="done" d="${linkPath(board, word(i), meaning(i))}" marker-end="url(#match-dot)"/>`).join('');
  if (game.choice !== null && game.preview !== null && !game.done.includes(game.preview)) {
    paths += `<path class="preview" d="${linkPath(board, word(game.choice), meaning(game.preview))}" marker-end="url(#match-arrow)"/>`;
  }
  svg.innerHTML = `<defs>
    <marker id="match-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arrow-head"/></marker>
    <marker id="match-dot" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6"><circle cx="5" cy="5" r="4" class="dot-head"/></marker>
  </defs>${paths}`;
}

function previewLink(index) {
  if (!game || game.i !== 5) return;
  game.preview = index;
  drawLines();
}

function chooseWord(index) {
  if (game.done.includes(index)) return;
  game.choice = game.choice === index ? null : index;
  drawMatch();
  document.querySelector(`[data-word="${index}"]`)?.focus({preventScroll: true});
}

function matchWord(index) {
  if (game.done.includes(index)) return;
  if (game.choice === null) { drawMatch('Сначала выбери слово слева.'); return; }
  game.attempts++;
  if (game.choice !== index) {
    game.wrong = index;
    drawMatch('Не то значение. Попробуй другое.');
    setTimeout(() => { if (game.wrong === index) { game.wrong = null; document.querySelector(`[data-meaning="${index}"]`)?.classList.remove('wrong'); } }, 650);
    return;
  }
  game.done.push(index);
  game.choice = null;
  game.preview = null;
  if (game.done.length === game.pairs.length) win();
  drawMatch(game.won ? 'Все слова вернулись к жизни!' : 'Верно!');
}

addEventListener('resize', () => drawLines());

function saveGameWord(index) {
  const i = findDictionaryWord(game.pairs[index][0]);
  if (i < 0) return;
  const key = D[i][7] ? 'book:' + dictionaryKey(D[i][0]) : String(i);
  S.words[key] ??= 'Новое';
  persist();
  game.saved.push(index);
  drawMatch('Слово сохранено в «Мои слова».');
}

/* ---------- Карточки памяти ---------- */

const memoryKey = pair => pair[0] + '|' + pair[1];

function memoryBank(work) {
  const bank = GB.memory[work];
  if (bank) return bank;
  return [...W[work].glossary.map(([a, b]) => [a, b, 'Слова']), [W[work].author, '«' + W[work].title + '»', 'Автор']];
}

function memoryMode(mode, options = {}) {
  const previous = game?.mode === mode ? game : {};
  const work = options.work ?? previous.work ?? (GB.memory[wi] ? wi : 4);
  const category = options.category ?? (options.work === undefined ? previous.category : null) ?? 'Все';
  const count = options.count ?? previous.count ?? 6;
  game = {i: game.i, mode, work, category, count, attempts: 0, done: [], selected: [], lock: false, won: false};
  S.memoryMistakes ??= [];
  let pairs;
  if (mode === 'saved') pairs = Object.keys(S.words).map(entryForSavedWord).filter(Boolean).map(d => d.slice(0, 2));
  else if (mode === 'authors') pairs = W.map(w => [w.title, w.author]);
  else if (mode === 'mistakes') pairs = S.memoryMistakes;
  else if (mode === 'work') pairs = memoryBank(work).filter(p => category === 'Все' || p[2] === category).map(p => p.slice(0, 2));
  else pairs = [0, 1, 2, 3, 4, 12].map(i => D[i].slice(0, 2));
  game.pairs = pickSome(pairs, mode === 'work' || mode === 'saved' || mode === 'mistakes' ? count : pairs.length);
  game.available = pairs.length;
  game.cards = shuffle(game.pairs.flatMap((pair, i) => pair.map(t => ({i, t}))));
  drawMemory();
}

function drawMemory() {
  const g = game;
  const categories = g.mode === 'work' ? ['Все', ...new Set(memoryBank(g.work).map(p => p[2]))] : [];
  const mistakes = (S.memoryMistakes || []).length;
  const modeButton = (mode, label) => btn(label, `memoryMode('${mode}')`, g.mode === mode ? 'gold' : 'ghost');
  $('gamearea').innerHTML = `<h3>Карточки памяти</h3><p>Открой две карточки и найди пару. При новой игре пары меняются.</p>
    <div class="row">${modeButton('work', 'Произведение')}${modeButton('words', 'Слова')}${modeButton('saved', 'Мои слова')}${modeButton('authors', 'Произведения и авторы')}${modeButton('mistakes', 'Мои ошибки (' + mistakes + ')')}</div>
    ${g.mode === 'work' ? `<div class="row game-controls">
      <label>Произведение <select onchange="memoryMode('work',{work:Number(this.value)})">${gameOptions(W.map((w, i) => [i, w.title]), g.work)}</select></label>
      <label>Категория <select onchange="memoryMode('work',{category:this.value})">${gameOptions(categories.map(c => [c, c]), g.category)}</select></label>
    </div>` : ''}
    ${['work', 'saved', 'mistakes'].includes(g.mode) && g.available > 4 ? `<label>Пар <select onchange="memoryMode('${g.mode}',{count:Number(this.value)})">${gameOptions(
      [...new Set([4, 6, 8, 12].map(n => Math.min(n, g.available)))].map(n => [n, n]), Math.min(g.count, g.available))}</select></label>` : ''}
    ${g.cards.length ? '' : `<p>${g.mode === 'mistakes' ? 'Ошибок пока нет — отличная память!' : 'Сохрани хотя бы одно слово в «Мои слова», чтобы начать повторение.'}</p>`}
    <div class="memorygrid${g.cards.length > 16 ? ' wide' : ''}">${g.cards.map((c, i) => {
      const done = g.done.includes(c.i), open = done || g.selected.includes(i);
      return `<button class="mem ${open ? 'reveal' : ''} ${done ? 'matched' : ''}" ${done ? 'disabled' : ''} onclick="flip(${i})" aria-label="${open ? esc(c.t) : 'Закрытая карточка ' + (i + 1)}">${open ? esc(c.t) : '✦'}</button>`;
    }).join('')}</div>
    <p>Попытки: ${g.attempts} · Пары: ${g.done.length}/${g.cards.length / 2}</p><p>${g.won ? 'Арти: отличная работа!' : ''}</p>${btn('Новая игра', `memoryMode('${g.mode}')`)}`;
}

function flip(i) {
  const g = game;
  if (g.lock || g.selected.includes(i) || g.done.includes(g.cards[i].i)) return;
  g.selected.push(i);
  if (g.selected.length === 2) {
    g.attempts++;
    const [a, b] = g.selected;
    if (g.cards[a].i === g.cards[b].i) {
      const pair = g.pairs[g.cards[a].i];
      g.done.push(g.cards[a].i);
      g.selected = [];
      if (g.mode === 'mistakes') S.memoryMistakes = S.memoryMistakes.filter(p => memoryKey(p) !== memoryKey(pair));
      if (g.done.length === g.cards.length / 2) win();
      persist();
    } else {
      for (const index of [g.cards[a].i, g.cards[b].i]) {
        const pair = g.pairs[index];
        if (!S.memoryMistakes.some(p => memoryKey(p) === memoryKey(pair))) S.memoryMistakes.push(pair);
      }
      S.memoryMistakes = S.memoryMistakes.slice(-24);
      persist();
      g.lock = true;
      setTimeout(() => { if (game === g) { g.selected = []; g.lock = false; if ($('gamearea')) drawMemory(); } }, 800);
    }
  }
  drawMemory();
}
