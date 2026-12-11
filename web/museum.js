let W = [];
const ROBOT="<svg class=\"robot\" viewBox=\"0 0 300 290\" role=\"img\" aria-label=\"Робот Арти машет рукой\"><defs><linearGradient id=\"shell\" x2=\"1\" y2=\"1\"><stop stop-color=\"#fff8e6\"/><stop offset=\"1\" stop-color=\"#b9c8b8\"/></linearGradient></defs><ellipse cx=\"150\" cy=\"265\" rx=\"80\" ry=\"12\" fill=\"#102b25\" opacity=\".5\"/><path d=\"M145 45V22\" stroke=\"#d7b77b\" stroke-width=\"7\"/><circle cx=\"145\" cy=\"17\" r=\"9\" fill=\"#e6c88b\"/><rect x=\"67\" y=\"49\" width=\"160\" height=\"112\" rx=\"47\" fill=\"url(#shell)\"/><rect x=\"82\" y=\"64\" width=\"130\" height=\"79\" rx=\"33\" fill=\"#173d35\"/><ellipse cx=\"117\" cy=\"99\" rx=\"10\" ry=\"15\" fill=\"#e9ce91\"/><ellipse cx=\"177\" cy=\"99\" rx=\"10\" ry=\"15\" fill=\"#e9ce91\"/><path d=\"M135 119q12 12 24 0\" fill=\"none\" stroke=\"#e9ce91\" stroke-width=\"4\" stroke-linecap=\"round\"/><rect x=\"104\" y=\"158\" width=\"90\" height=\"84\" rx=\"29\" fill=\"url(#shell)\"/><rect x=\"112\" y=\"230\" width=\"30\" height=\"27\" rx=\"12\" fill=\"#d7b77b\"/><rect x=\"158\" y=\"230\" width=\"30\" height=\"27\" rx=\"12\" fill=\"#d7b77b\"/><g class=\"arm\"><path d=\"M192 179Q233 172 235 122\" stroke=\"#d4dfd1\" stroke-width=\"19\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"235\" cy=\"113\" r=\"17\" fill=\"#e7d4a9\"/><path d=\"M225 104l-5 -18m15 16v-23m9 26 8-17\" stroke=\"#e7d4a9\" stroke-width=\"7\" stroke-linecap=\"round\"/></g><path d=\"M105 178Q73 177 83 210\" stroke=\"#d4dfd1\" stroke-width=\"17\" fill=\"none\"/><path d=\"M69 185l55 9 43-12v47l-43 13-55-10z\" fill=\"#b88b4d\"/><path d=\"M75 180l49 10 37-13v45l-37 13-49-10z\" fill=\"#f9e9c7\"/><path d=\"M124 190v45\" stroke=\"#9c7548\" stroke-width=\"2\"/><text x=\"149\" y=\"175\" text-anchor=\"middle\" font-size=\"10\" fill=\"#173d35\">ARTI</text></svg>";const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const load=()=>{try{return JSON.parse(localStorage.getItem('artiMuseumV3'))||{}}catch{return {}}};let S=Object.assign({name:'',words:{},read:[],tests:[],games:0,chat:[],dark:false},load());function persist(){try{localStorage.setItem('artiMuseumV3',JSON.stringify(S))}catch{}}let page='home',wi=0,tab=0,cat=0,word=0,hero=0,game=null,quiz=null;const pages=[['home','⌂','Главная'],['library','▤','Библиотека'],['heroes','♙','Ожившие герои'],['map','⌘','Карта персонажей'],['time','◷','Машина времени'],['dict','▦','Архив забытых слов'],['words','✎','Мои слова'],['day','✉','Письмо дня'],['games','♧','Игровая комната'],['ai','✦','Арти AI'],['passport','♜','Литературный паспорт'],];const props={library:'📖',heroes:'🎭',map:'🗺️',time:'🕰️',dict:'🔎',words:'✏️',day:'✉️',games:'🧩',tests:'📋',essay:'🪶',passport:'🏆',journey:'🧭',ai:'✨'};const mascot=(p=page)=>`<div class="mascot">${ROBOT}<span class="prop">${props[p]||''}</span></div>`;const btn=(label,action,cl='')=>`<button class="${cl}" onclick="${esc(action)}">${label}</button>`;function guide(title,text){return `<div class="guide">${mascot()}<div><h1>${title}</h1><p>${text}</p></div></div>`}function closeNavigation() {
  $('nav').classList.remove('open');
  $('menu-toggle').setAttribute('aria-expanded','false');
}

function toggleNavigation() {
  const open = $('nav').classList.toggle('open');
  $('menu-toggle').setAttribute('aria-expanded', String(open));
  if (open) $('nav').querySelector('[aria-current="page"]')?.focus();
}

function nav() {
  const current = page === 'book' ? 'library' : page;
  $('nav').innerHTML = '<span class="nav-title">Разделы музея</span>' + pages.map(([id, icon, title]) =>
    `<a href="#${id}" ${id===current?'aria-current="page"':''} onclick="event.preventDefault();go('${id}')"><span aria-hidden="true">${icon}</span>${title}</a>`
  ).join('');
  document.body.classList.toggle('dark', S.dark);
  $('theme-toggle').setAttribute('aria-pressed', String(S.dark));
}

function go(target) {
  const next = target === 'book' ? `#book/${wi}` : '#' + target;
  if (location.hash !== next) history.pushState(null, '', next);
  page = target;
  closeNavigation();
  render(true);
  $('main').focus({preventScroll:true});
  window.scrollTo(0,0);
  if (page === 'ai') checkArti();
}

function restoreRoute() {
  const [key, rawIndex] = location.hash.slice(1).split('/');
  const index = Number(rawIndex);
  if (key === 'book' && rawIndex !== undefined && Number.isInteger(index) && W[index]) {
    wi = index;
    tab = 0;
    page = 'book';
  } else {
    page = pages.some(([id]) => id === key) ? key : 'home';
  }
  closeNavigation();
  render(true);
  if (page === 'ai') checkArti();
}

function theme(){S.dark=!S.dark;persist();nav()}function pick(i,p='book'){wi=i;tab=0;hero=0;go(p)}function selectWork(){return `<select id="workselect" aria-label="Произведение" onchange="wi=+this.value;hero=0;quiz=null;render();focusWorkSelect()">${W.map((w,i)=>`<option value="${i}" ${wi===i?'selected':''}>${esc(w.title)}</option>`).join('')}</select>`}const D=[['чело','лоб','архаизмы','сущ.','Он нахмурил чело.','Он нахмурил лоб.','👤'],['очи','глаза','архаизмы','сущ., мн. ч.','Она закрыла очи.','Она закрыла глаза.','👁️'],['десница','правая рука','архаизмы','сущ.','Он поднял десницу.','Он поднял правую руку.','✋'],['перст','палец','архаизмы','сущ.','Он указал перстом.','Он указал пальцем.','☝️'],['ланиты','щёки','архаизмы','сущ., мн. ч.','Ланиты покраснели.','Щёки покраснели.','🌹'],['боярин','представитель высшей знати в Древней Руси и Русском государстве','историзмы','сущ.','Боярин прибыл ко двору.','Знатный человек прибыл ко двору.','🏰'],['стольник','придворный чин в Русском государстве','историзмы','сущ.','Стольник служил при дворе.','Придворный служил при дворе.','📜'],['бить баклуши','бездельничать','фразеологизмы','устойчивое выражение','Хватит бить баклуши.','Хватит бездельничать.','🪵'],['кафтан','старинная верхняя одежда','предметы прошлого','сущ.','Он надел кафтан.','Он надел старинную верхнюю одежду.','🧥'],['клавесин','старинный клавишный музыкальный инструмент','слова из произведений','сущ.','Музыкант играл на клавесине.','Музыкант играл на клавишном инструменте.','🎹'],['кюй','инструментальная музыкальная пьеса в казахской традиции','слова из произведений','сущ.','Музыкант исполнил кюй.','Музыкант исполнил музыкальную пьесу.','🪕'],['метафора','перенос значения по сходству','литературные термины','сущ.','Золотые руки — метафора.','Так говорят об умелом человеке.','✒️'],['ветрило','парус','архаизмы','сущ.','На мачте подняли ветрило.','На мачте подняли парус.','⛵']];const cats=['Архаизмы','Историзмы','Фразеологизмы','Предметы прошлого','Слова из произведений','Моя коллекция'];const forms={'очами':1,'очей':1,'оком':1,'око':1,'челом':0,'десницей':2,'перстом':3,'ланитами':4,'кафтаном':8,'клавесине':9};function wordCard(i){let d=D[i];return `<div class="wordcard"><div class="eyebrow">Карточка № ${String(i+1).padStart(3,'0')} • ${d[2]}</div><div class="row"><span style="font-size:65px">${d[6]}</span><h2>${d[0]}</h2></div><h3>${d[1]}</h3><p>Начальная форма: ${i===1?'око':d[0]} · ${d[3]}</p><p><b>Пример:</b> ${d[4]}</p><p><b>Простыми словами:</b> ${d[5]}</p><p class="muted">Учебная карточка. Пример составлен для тренировки.</p><div class="row">${btn('＋ Сохранить',`saveWord(${i})`)}${btn('Объясни, Арти',`explain(${i})`,'ghost')}${btn('Следующее слово',`nextWord(${i})`,'ghost')}</div><div id="explanation"></div></div>`}function nextWord(i){word=(i+1)%D.length;dictionaryLookup.search=null;go('dict')}function saveWord(i){const key=D[i][7]?'book:'+dictionaryKey(D[i][0]):String(i);S.words[key]??='Новое';persist();let el=$('explanation');if(el)el.textContent='✓ Слово сохранено в дневнике.';else render()}function explain(i){$('explanation').textContent='Учебная справка (не ИИ): '+D[i][5]}function openDrawer(i){if(i===5){go('words');return}cat=i;word=D.findIndex(d=>d[2]===cats[i].toLowerCase());dictionaryLookup.search=null;render()}function markRead(){if(!S.read.includes(wi))S.read.push(wi);persist();render()}function bookTab(i){tab=i;render();document.querySelectorAll('.ribbons button')[i]?.focus()}const tabs=['Содержание','Герои','Об авторе','Тема и идея','Анализ','Читать','Арти'];
function focusWorkSelect() {
  $('workselect').focus();
}

function paragraphs(text) {
  return text.split('\n\n').map(part => `<p>${esc(part)}</p>`).join('');
}

function workLinks(work) {
  return '<ul>' + work.links.map(link =>
    `<li><a href="${esc(link.url)}" target="_blank" rel="noopener">${esc(link.label)}</a></li>`
  ).join('') + '</ul>';
}

function bookContent() {
  const work = W[wi];
  switch (tab) {
    case 0: return paragraphs(work.summary);
    case 1:
      return work.characters.map(character =>
        `<h3>${esc(character.name)}</h3><p class="muted">${esc(character.kind)}</p><p>${esc(character.description)}</p>`
      ).join('') + btn('Открыть карту', "go('map')", 'ghost');
    case 2: return paragraphs(work.about_author);
    case 3: return `<h3>Тема</h3><p>${esc(work.theme)}</p><h3>Идея</h3><p>${esc(work.idea)}</p><h3>Проблематика</h3><p>${esc(work.problem)}</p>`;
    case 4: return paragraphs(work.analysis) + '<h3>Литературные понятия</h3>' +
      work.terms.map(term => `<span class="tag">${esc(term)}</span>`).join('') +
      '<h3>Слова из произведения</h3><dl>' + work.glossary.map(([word, definition]) =>
        `<dt><strong>${esc(word)}</strong></dt><dd>${esc(definition)}</dd>`
      ).join('') + '</dl>';
    case 5:
      return `<p>${work.pages ? 'Страницы учебника · ' + esc(work.pages) : 'Страницы учебника требуют сверки.'}</p>` +
        '<h3>Издания и справочные материалы</h3>' + workLinks(work);
    case 6:
      return work.questions.map(item =>
        `<details class="work-question"><summary>${esc(item.question)}</summary><p>${esc(item.answer)}</p></details>`
      ).join('');
  }
}

function mapContent(work) {
  const heading = work.map_title || 'Персонажи';
  return `<div class="map-work">${selectWork()}</div>
    <div class="map-layout">
      <section class="map-board" aria-labelledby="map-nodes">
        <h2 id="map-nodes">${esc(heading)}</h2>
        <div class="map-nodes">${work.characters.map((character, i) =>
          `<button type="button" class="map-node ghost" data-node="${i}" aria-pressed="false" onclick="showMapItem('node', ${i})">
            <strong>${esc(character.name)}</strong><small>${esc(character.kind)}</small>
          </button>`).join('')}</div>
        <h2>Связи</h2>
        <ul class="map-links">${work.relations.map((link, i) =>
          `<li><button type="button" class="map-link ghost" data-link="${i}" aria-pressed="false" onclick="showMapItem('link', ${i})">
            <span>${esc(work.characters[link.first].name)} <span class="map-arrow">${link.directed ? '→' : '↔'}</span> ${esc(work.characters[link.second].name)}</span>
            <small>${esc(link.label)}</small>
          </button></li>`).join('')}</ul>
      </section>
      <section class="map-detail" id="mapinfo" aria-live="polite" aria-atomic="true">
        <h2>${esc(work.title)}</h2>
        <p>Выбери участника или связь, чтобы прочитать пояснение.</p>
      </section>
    </div>`;
}

function showMapItem(type, index) {
  const work = W[wi];
  const isNode = type === 'node';
  const link = isNode ? null : work.relations[index];
  const nodes = isNode ? [index] : [link.first, link.second];
  for (const button of document.querySelectorAll('[data-node]')) {
    const nodeIndex = Number(button.dataset.node);
    button.setAttribute('aria-pressed', String(isNode && nodeIndex === index));
    button.classList.toggle('related', !isNode && nodes.includes(nodeIndex));
  }
  for (const button of document.querySelectorAll('[data-link]')) {
    const linkIndex = Number(button.dataset.link);
    const relation = work.relations[linkIndex];
    button.setAttribute('aria-pressed', String(!isNode && linkIndex === index));
    button.classList.toggle('related', isNode && (relation.first === index || relation.second === index));
  }

  const item = isNode ? work.characters[index] : link;
  const subtitle = isNode ? item.kind :
    work.characters[link.first].name + (link.directed ? ' → ' : ' ↔ ') + work.characters[link.second].name;
  $('mapinfo').innerHTML = `<h2>${esc(isNode ? item.name : item.label)}</h2>
    <p class="muted">${esc(subtitle)}</p><p>${esc(item.description)}</p>`;
  if (matchMedia('(max-width: 650px)').matches) $('mapinfo').scrollIntoView({block: 'nearest'});
}

function render(enter=false){nav();let w=W[wi],out='';switch(page){case 'home':
    out = `<section class="hero home-hero">
      <div class="hero-copy">
        <p class="hero-kicker">Литература · 8 класс</p>
        <h1>Музей, где<br>оживают книги</h1>
        <p>Открой одно из восьми произведений, разберись в поступках героев и проверь себя в литературных играх.</p>
        <div class="row">
          ${btn('Открыть библиотеку', "go('library')", 'gold')}
          ${btn('Спросить Арти', "go('ai')", 'hero-secondary')}
        </div>
      </div>
      <div class="hero-stage">${mascot('home')}</div>
    </section>
    <section class="home-rooms">
      <div><h2>Что открыть в музее</h2>
      <p>От героев и их поступков до слов, которые редко услышишь сегодня.</p></div>
      <div class="room-list">
        ${[
          ['Библиотека','Восемь произведений, пересказы и материалы к уроку','library'],
          ['Карта персонажей','Кто с кем связан и почему','map'],
          ['Архив забытых слов','Толкования и примеры употребления','dict'],
          ['Игровая комната','Четыре игры на сюжет, лексику и память','games']
        ].map(([title, description, route]) => `<a href="#${route}" onclick="event.preventDefault();go('${route}')"><div><h3>${title}</h3><p>${description}</p></div><span aria-hidden="true">→</span></a>`).join('')}
        <a href="#day" onclick="event.preventDefault();go('day')"><div><h3>Письмо дня</h3><p>Одно слово из архива Арти</p></div><span aria-hidden="true">→</span></a>
      </div>
    </section>`;
    break;
  case 'library':
    out = `<section class="section-head"><h1>Виртуальная библиотека</h1><p>Восемь произведений для 8 класса</p></section>
      <label class="book-search">Название или автор<input id="booksearch" type="search" placeholder="Найти произведение" oninput="filterBooks()"></label>
      <p class="search-count" id="book-count" role="status">${W.length} произведений</p>
      <div class="shelf" id="shelf">${books()}</div>`;
    break;
  case 'book':
    out = `<a class="breadcrumb" href="#library" onclick="event.preventDefault();go('library')">← Библиотека</a>
      <section class="section-head"><h1>${esc(w.title)}</h1><p>${esc(w.author)} · ${esc(w.year)}</p></section>
      <div class="spread">
        <div class="book-aside">
          ${w.pages ? `<p class="muted">Страницы учебника · ${esc(w.pages)}</p>` : ''}
          <div class="cover" style="--cover:${w.color}"><div class="coverart">${art(wi)}</div><h2>${esc(w.title)}</h2><span>${esc(w.author)}</span></div>
          ${btn(S.read.includes(wi)?'✓ Изучено':'Отметить изученным','markRead()')}
          ${btn('Карта персонажей',"go('map')",'ghost')}
          ${w.note?'<p class="muted">'+esc(w.note)+'</p>':''}
        </div>
        <div class="book-main">
          <div class="ribbons" aria-label="Разделы произведения">
            ${tabs.map((t,i)=>`<button class="${tab===i?'chosen':'ghost'}" aria-pressed="${tab===i}" onclick="bookTab(${i})">${t}</button>`).join('')}
          </div>
          <h2>${tabs[tab]}</h2><div class="book-chapter">${bookContent()}</div>
        </div>
      </div>`;
    break;
  case 'heroes':out=guide(w.map_title === 'Карта образов' ? 'Галерея образов' : 'Галерея оживших героев','Учебные характеристики')+selectWork()+`<div class="gallery">${w.characters.map((c,i)=>`<button class="frame ${hero===i?'selected':''}" onclick="hero=${i};render()">${c.kind === 'Персонаж' ? portrait(i) : '<small class="frame-kind">'+esc(c.kind)+'</small>'}<span>${esc(c.name)}</span></button>`).join('')}</div><div class="panel"><h2>${esc(w.characters[hero]?.name)}</h2><div class="row">${['Кто я?','Какова моя роль?','Какой у меня характер?','Как я отношусь к другим?','Почему я поступаю так?'].map((q,i)=>btn(q,`heroAnswer(${i})`,'ghost')).join('')}</div><p id="heroreply" aria-live="polite">Выбери вопрос для героя.</p></div>`;break;
case 'map':out=`<section class="section-head"><h1>Карта персонажей</h1><p>Выбери героя или связь, чтобы прочитать пояснение.</p></section>`+mapContent(w);break;
case 'time':out=guide('Машина времени','Открой историческое досье произведения.')+`<div class="timechamber"><div class="clock"><div class="clockface">XII<span class="clockhand" id="hand"></span><b>VI</b></div><div class="gear">⚙</div></div><div><div class="eyebrow">Архив эпох</div><h2>Настрой время</h2>${W.map((x,i)=>btn(esc(x.year)+' · '+esc(x.author),`timeInfo(${i})`,'gold')).join(' ')}</div></div><div id="timeinfo" class="dossier"><h2>История ждёт открытия</h2><p>Выбери автора на пульте машины времени.</p></div>`;break;
case 'dict':out=dictionaryView();break;case 'words':out=savedWordsView();break;case 'day':out=guide('Письмо из прошлого','Открой сургучную печать.')+`<div class="letter" id="letter"><h2>Тебе письмо!</h2><p>Из архива Арти</p><button class="seal" onclick="openLetter()">✦</button><p>Нажми на печать</p></div>`;break;case 'games':out=guide('Игровая комната','Четыре настольные игры литературного клуба.')+`<div class="gameclub">${['Литературная четвёрка','Собери сюжет','Верни слово к жизни','Карточки памяти'].map((t,i)=>`<button class="gamebox" onclick="startGame(${[0,2,5,7][i]})"><span class="gameart">${['▦','≋','⚿','▧'][i]}</span><h3>${t}</h3><small>${['Объедини героев','Восстанови события','Соедини слова и значения','Найди все пары'][i]}</small></button>`).join('')}</div><div id="gamearea" class="panel">Выбери игру.</div>`;break;
case 'ai':out=artiView();break;
case 'passport':out=guide('Литературный паспорт','Печати и достижения за реальные действия.')+`<div id="passportbody">${passportOpen?passportContent():`<button class="passportcover" onclick="passportOpen=true;render()"><span>СИЛА ИСКУССТВА AI</span><div class="crest">✦</div><h2>Литературный<br>паспорт</h2><small>Открыть документ →</small></button>`}</div>`;break;
} $('main').innerHTML=`<div class="screen-content${enter?' screen-enter':''}">${out}</div>`+'<footer class="muted">Сила искусства AI · Интерактивный прототип · 8 класс · Литература для 8 класса</footer>';}
function books(query = '') {
  return W.map((work, index) => {
    if (!(work.title + ' ' + work.author).toLowerCase().includes(query)) return '';
    return `<button class="book" style="--cover:${work.color}" onclick="pick(${index})">
      <small>${esc(work.author)}</small><i>${art(index)}</i><strong>${esc(work.title)}</strong>
      <small>${work.pages ? esc(work.pages) : esc(work.year)}</small>
    </button>`;
  }).join('') || '<p style="color:white">Книги не найдены</p>';
}

function filterBooks() {
  const query = $('booksearch').value.trim().toLocaleLowerCase('ru');
  const shelf = $('shelf');
  shelf.innerHTML = books(query);
  const count = shelf.querySelectorAll('.book').length;
  $('book-count').textContent = count ? 'Произведений найдено: ' + count : 'По этому запросу ничего не найдено';
}

const dictionaryLookup={query:'',word:'',context:'',search:null,explanation:null,busy:null};

function dictionaryKey(word) {
  return word.normalize('NFC').trim().toLocaleLowerCase('ru').replaceAll('ё','е');
}
function findDictionaryWord(word) {
  const key=dictionaryKey(word);
  const index=D.findIndex(entry=>dictionaryKey(entry[0])===key);
  if(index>=0) return index;
  return Object.hasOwn(forms,key)?forms[key]:-1;
}
function loadBookGlossaries() {
  for(const work of W) {
    for(const [word,definition] of work.glossary) {
      if(findDictionaryWord(word)<0) D.push([word,definition,'слова из произведений','','','',null,work.title]);
    }
  }
}
function entryForSavedWord(key) {
  if(key.startsWith('arti:')) {
    const item=S.dictionaryEntries?.[key];
    return item?[item.word,item.text,'Арти · Gemini','',item.context]:null;
  }
  if(key.startsWith('book:')) return D[findDictionaryWord(key.slice(5))]||null;
  return D[Number(key)] || null;
}
function dictionaryDefinition(index) {
  const entry=D[index];
  if(!entry[7]) return wordCard(index);
  return `<article class="wordcard"><h2>${esc(entry[0])}</h2><p>${esc(entry[1])}</p>
    <p class="muted">Словарь произведения «${esc(entry[7])}»</p>
    ${btn('Сохранить слово',`saveWord(${index})`,'ghost')} <span id="explanation" role="status"></span></article>`;
}
function dictionaryResult(result,where) {
  if(!result) return '';
  if(result.kind==='local') return dictionaryDefinition(result.index);
  if(result.kind==='notice') return `<p>${esc(result.text)}</p>`;
  return `<article class="dictionary-answer">
    <h3>${esc(result.word||'Слово в контексте')}</h3>
    <p class="dictionary-definition">${esc(result.text)}</p>
    <p class="muted">Арти · Gemini</p>
    ${result.word?btn('Сохранить слово',`saveDictionaryAnswer('${where}')`,'ghost'):''}
    <span id="dictionary-saved-${where}" role="status"></span>
  </article>`;
}
function dictionaryView() {
  return guide('Архив забытых слов','Ищи по словарю произведений или спрашивай Арти.')+`
    <form class="dictionary-controls" onsubmit="event.preventDefault();searchWord()">
      <label for="searchword">Слово или выражение</label>
      <div class="dictionary-search"><input id="searchword" type="search" required maxlength="80" placeholder="Например, очами или аллегория" value="${esc(dictionaryLookup.query)}">
      <button type="submit" id="dictionary-search-submit">Найти значение</button></div>
    </form>
    <div class="cabinet">${cats.map((c,i)=>`<button class="drawer ${cat===i?'open':''}" onclick="openDrawer(${i})"><span class="label">${c}</span><span class="handle"></span></button>`).join('')}</div>
    <div class="row dictionary-entries">${D.map((d,i)=>d[2]===cats[cat]?.toLowerCase()?btn(esc(d[0]),`openDictionaryEntry(${i})`,'ghost'):'').join('')}</div>
    <div id="wordresult" aria-live="polite">${dictionaryLookup.search?dictionaryResult(dictionaryLookup.search,'search'):dictionaryDefinition(word)}</div>
    <section class="panel dictionary-context">
      <h2>Слово в контексте</h2>
      <form class="dictionary-controls" onsubmit="event.preventDefault();contextWord()">
        <label for="context-word">Какое слово объяснить?</label>
        <input id="context-word" required maxlength="80" value="${esc(dictionaryLookup.word)}" placeholder="Например, ключ">
        <label for="context">Предложение со словом</label>
        <textarea id="context" required rows="2" maxlength="650" placeholder="Например, из-под камней бил ключ.">${esc(dictionaryLookup.context)}</textarea>
        <button type="submit" id="dictionary-context-submit">Объяснить в контексте</button>
      </form>
      <div id="contextresult" aria-live="polite">${dictionaryResult(dictionaryLookup.explanation,'explanation')}</div>
    </section>`;
}
function openDictionaryEntry(index) {
  word=index;
  dictionaryLookup.search={kind:'local',index};
  $('wordresult').innerHTML=dictionaryDefinition(index);
}
function showDictionaryResult(where,result) {
  dictionaryLookup[where]=result;
  const element=$(where==='search'?'wordresult':'contextresult');
  if(element) element.innerHTML=dictionaryResult(result,where);
}
function searchWord() {
  const query=$('searchword').value.trim();
  if(!query||dictionaryLookup.busy) return;
  dictionaryLookup.query=query;
  dictionaryLookup.word=query;
  $('context-word').value=query;
  const index=findDictionaryWord(query);
  if(index>=0) {
    openDictionaryEntry(index);
    return;
  }
  const cached=Object.values(S.dictionaryEntries||{}).find(entry=>!entry.context&&dictionaryKey(entry.word)===dictionaryKey(query));
  if(cached) showDictionaryResult('search',{...cached,kind:'gemini'});
  else requestDictionaryAnswer('search',query,'');
}
function contextWord() {
  const context=$('context').value.trim();
  const word=$('context-word').value.trim();
  dictionaryLookup.context=context;
  dictionaryLookup.word=word;
  if(dictionaryLookup.busy) return;
  if(!context||!word) {
    showDictionaryResult('explanation',{kind:'notice',text:'Укажи слово и предложение, в котором оно встретилось.'});
    return;
  }
  requestDictionaryAnswer('explanation',word,context);
}
async function requestDictionaryAnswer(where,word,context) {
  dictionaryLookup.busy=where;
  const button=$(where==='search'?'dictionary-search-submit':'dictionary-context-submit');
  const label=button.textContent;
  button.disabled=true;
  button.textContent='Арти ищет значение…';
  showDictionaryResult(where,{kind:'notice',text:'Арти готовит объяснение…'});
  try {
    const response=await fetch('/api/arti',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({mode:'dictionary',word,context}),
      signal:AbortSignal.timeout(28_000)
    });
    const result=await response.json();
    if(!response.ok||!result.text) {
      const index=findDictionaryWord(word);
      showDictionaryResult(where,index<0
        ? {kind:'notice',text:result.error||'Не удалось найти значение. Попробуй ещё раз.'}
        : {kind:'notice',text:'Словарное значение: '+D[index][1]+' Разбор предложения сейчас недоступен.'});
      return;
    }
    showDictionaryResult(where,{kind:'gemini',word,text:result.text,context});
  } catch {
    showDictionaryResult(where,{kind:'notice',text:'Связь с Арти прервалась. Попробуй ещё раз.'});
  } finally {
    dictionaryLookup.busy=null;
    button.disabled=false;
    button.textContent=label;
  }
}
function saveDictionaryAnswer(where) {
  const item=dictionaryLookup[where];
  if(item?.kind!=='gemini'||!item.word) return;
  const key='arti:'+dictionaryKey(item.word);
  S.dictionaryEntries??={};
  S.dictionaryEntries[key]={word:item.word,text:item.text,context:item.context};
  S.words[key]??='Новое';
  persist();
  $('dictionary-saved-'+where).textContent='Слово сохранено в дневнике.';
}
function savedWordsView() {
  const saved=Object.entries(S.words).map(([key,status])=>({key,status,entry:entryForSavedWord(key)})).filter(x=>x.entry);
  return guide('Мои слова','Сохраняй значения и повторяй карточки.')+
    `<div class="spread"><div><h2>Словарный дневник</h2><p>Сохранено: ${saved.length}</p>
    <p>Выучено: ${saved.filter(x=>x.status==='Выучено').length}</p>
    <div class="row">${btn('Повторить карточку','reviewWords()')}${btn('Карточки памяти',"go('games');startGame(7);memoryMode('saved')",'ghost')}</div><div id="review" aria-live="polite"></div></div>
    <div>${saved.length?saved.map(({key,status,entry})=>{
      const keyLiteral=JSON.stringify(key);
      return `<article class="saved wordcard"><h3>${esc(entry[0])}</h3><p class="dictionary-definition">${esc(entry[1])}</p>
      ${entry[4]?'<p>'+esc(entry[4])+'</p>':''}
      <p class="muted">${key.startsWith('arti:')?'Арти · Gemini':'Словарь музея'}</p>
      <textarea aria-label="Личная заметка" onchange="S.notes[${esc(keyLiteral)}]=this.value;persist()">${esc(S.notes[key]||'')}</textarea>
      <div class="row"><select aria-label="Статус слова" onchange="S.words[${esc(keyLiteral)}]=this.value;persist();render()">${['Новое','Изучаю','Выучено'].map(x=>`<option ${x===status?'selected':''}>${x}</option>`).join('')}</select>
      ${btn('Удалить',`delete S.words[${keyLiteral}];delete S.notes[${keyLiteral}];persist();render()`,'ghost')}</div></article>`;
    }).join(''):'<h3>Первая страница твоей коллекции</h3><p>Здесь появятся слова из архива.</p>'+btn('Найти слово',"go('dict')")}</div></div>`;
}
function reviewWords() {
  const entries=Object.keys(S.words).map(entryForSavedWord).filter(Boolean);
  const entry=entries[Math.floor(Math.random()*entries.length)];
  $('review').innerHTML=entry?`<details><summary>${esc(entry[0])} — показать значение</summary><p>${esc(entry[1])}</p></details>`:'<p>Сначала сохрани слово.</p>';
}
function openLetter(){let now=new Date();let i=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)%D.length;$('letter').innerHTML=wordCard(i)}const artiPrompts = ['Объясни произведение','Расскажи о героях','Разобрать сложное слово','Объясни литературный термин','Подготовь меня к уроку'];
let artiPending = null;
let artiReady = null;
let artiNotice = '';
let artiDraft = '';
let artiStatusRequest = null;

function artiView() {
  const status = artiReady === null ? 'Проверяю подключение' : artiReady ? 'Gemini подключён' : 'Учебные справки доступны';
  return `<section class="arti-heading">
    <div><h1>Диалог с Арти</h1><p>Спроси о сюжете, героях или значении слова.</p><p class="arti-status" id="arti-status" role="status">${status}</p></div>
    ${mascot('ai')}
  </section>
  <div class="arti-work"><label for="workselect">Произведение</label>${selectWork()}</div>
  <div class="arti-prompts" aria-label="Быстрые справки">${artiPrompts.map((label,i)=>btn(label,`askArti(${i})`,'ghost')).join('')}</div>
  <div class="chat" id="chat" role="log" aria-label="Переписка с Арти" aria-live="polite">
    ${S.chat.map(([role,message,kind]) => `<article class="bubble ${role==='user'?'user':''}"><strong>${role==='user'?'Ты':kind==='gemini'?'Арти · Gemini':'Арти · справка'}</strong><p>${esc(message)}</p></article>`).join('') ||
      '<p class="chat-empty">Выбери готовый вопрос или задай свой. Для разбора слова добавь предложение, в котором оно встречается.</p>'}
    ${artiPending ? '<p class="chat-wait" role="status">Арти готовит ответ…</p>' : ''}
  </div>
  <p id="arti-notice" role="status">${esc(artiNotice)}</p>
  <form class="arti-form" onsubmit="event.preventDefault();askArti(-1)">
    <label for="question">Твой вопрос</label>
    <div class="arti-compose"><input id="question" maxlength="700" autocomplete="off" placeholder="Например, зачем Лена берёт вину на себя?" value="${esc(artiDraft)}" oninput="artiDraft=this.value">
    <button type="submit" ${artiPending?'disabled':''}>Отправить</button></div>
    <button class="text-button" type="button" onclick="clearArti()">Очистить диалог</button>
  </form>`;
}

async function checkArti() {
  if (artiStatusRequest) return artiStatusRequest;
  artiStatusRequest = (async () => {
    try {
      const response = await fetch('/api/arti', {signal: AbortSignal.timeout(2500)});
      artiReady = response.ok && (await response.json()).available === true;
    } catch {
      artiReady = false;
    }
    const status = $('arti-status');
    if (status) status.textContent = artiReady ? 'Gemini подключён' : 'Учебные справки доступны';
  })();
  try { await artiStatusRequest; } finally { artiStatusRequest = null; }
}

function addArti(role, message, kind, work) {
  S.chat.push([role, message, kind, work]);
  S.chat = S.chat.slice(-40);
  persist();
}
function redrawArti(focus=false) {
  if (page !== 'ai') return;
  render();
  const history = $('chat');
  history.scrollTop = history.scrollHeight;
  if (focus) $('question').focus();
}

function clearArti() {
  artiPending?.abort();
  artiPending = null;
  artiDraft = artiNotice = '';
  S.chat = [];
  persist();
  redrawArti(true);
}

async function askArti(index) {
  if (artiPending) return;
  const work = W[wi];
  const question = index < 0 ? ($('question')?.value || '').trim() : artiPrompts[index];
  if (!question) { $('question')?.focus(); return; }
  artiNotice = '';
  if (index >= 0) {
    const definitions = work.glossary.map(([word,definition]) => word + ' — ' + definition).join('\n');
    const reference = [
      work.summary,
      work.characters.map(c=>c.name+' — '+c.description).join('\n'),
      definitions,
      work.terms.join(', '),
      work.questions.map(item=>item.question+' '+item.answer).join('\n\n')
    ][index];
    addArti('user', question, 'reference', work.title);
    addArti('arti', reference, 'reference', work.title);
    redrawArti();
    return;
  }

  const history = S.chat.filter(entry=>entry[2]==='gemini' && entry[3]===work.title).slice(-6)
    .map(([role,text])=>({role:role==='user'?'user':'model',text:text.slice(0,700)}));
  const pending = new AbortController();
  artiPending = pending;
  artiDraft = '';
  addArti('user', question, 'request', work.title);
  const requestEntry = S.chat.at(-1);
  redrawArti();
  try {
    const response = await fetch('/api/arti',{
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({question,work:work.title,history}),
      signal:AbortSignal.any([pending.signal,AbortSignal.timeout(28_000)])
    });
    const result = await response.json().catch(()=>null);
    if (artiPending !== pending) return;
    if (!response.ok || !result?.text) {
      artiNotice = result?.error || 'Свободные вопросы сейчас недоступны. Попробуй ещё раз или выбери готовую справку.';
      artiDraft = question;
      S.chat = S.chat.filter(entry=>entry!==requestEntry);
      persist();
      return;
    }
    requestEntry[2]='gemini';
    addArti('arti', result.text, 'gemini', work.title);
    artiReady = true;
  } catch {
    if (artiPending !== pending) return;
    S.chat = S.chat.filter(entry=>entry!==requestEntry);
    persist();
    artiDraft=question;
    artiNotice='Не удалось связаться с Арти. Повтори запрос или выбери готовую справку.';
  } finally {
    if (artiPending === pending) {
      artiPending = null;
      redrawArti(true);
    }
  }
}

function shuffle(a){return a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}function drawGroup() {
  const current = game;
  const solved = current.done.map(group => {
    const work = W[group];
    const names = work.group.map(index => esc(work.characters[index].name));
    return `<li class="solved-group"><h4>${esc(work.title)}</h4><p>${names.join(' · ')}</p></li>`;
  }).join('');
  const tiles = current.tiles.map((entry,index) => {
    if (current.done.includes(entry.group)) return '';
    const selected = current.selected.includes(index);
    return `<button type="button" data-group-tile="${index}" class="${selected?'selected':''}"
      aria-pressed="${selected}" onclick="tile(${index})">${esc(entry.name)}</button>`;
  }).join('');
  $('gamearea').innerHTML = `<h3>Литературная четвёрка</h3>
    <p>Выбери четыре карточки одного произведения и проверь группу.</p>
    <label>Подборка <select onchange="startGroup(Number(this.value))">
      <option value="0" ${current.setIndex === 0 ? 'selected' : ''}>Музыка и искусство</option>
      <option value="1" ${current.setIndex === 1 ? 'selected' : ''}>Новые произведения</option>
    </select></label>
    ${solved?`<ul class="solved-groups" aria-label="Собранные произведения">${solved}</ul>`:''}
    ${tiles?`<div class="tiles group-tiles" aria-label="Оставшиеся карточки">${tiles}</div>`:''}
    <p class="group-count">Попытки: ${current.attempts} · Собрано: ${current.done.length}/${current.groups.length}</p>
    ${current.won?'':`<div class="row"><button type="button" id="check-group" onclick="checkGroup()" ${current.selected.length!==4?'disabled':''}>Проверить группу</button>
    ${btn('Подсказка','hintGroup()','ghost')}</div>`}
    <p id="gamefeedback" role="status" tabindex="-1">${esc(current.feedback||'')}</p>`;
}

function tile(index) {
  const entry = game.tiles[index];
  if (!entry || game.done.includes(entry.group)) return;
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
  document.querySelector(`[data-group-tile="${index}"]`)?.focus({preventScroll:true});
}

function checkGroup() {
  if (game.selected.length !== 4) return;
  game.attempts++;
  const group = game.tiles[game.selected[0]].group;
  if (game.selected.every(index => game.tiles[index].group === group)) {
    game.done.push(group);
    game.selected = [];
    game.feedback = 'Собрано: «' + W[group].title + '».';
    if (game.done.length === game.groups.length) {
      win();
      game.feedback += ' Все группы собраны!';
    }
  } else {
    game.feedback = 'Эти карточки относятся к разным произведениям. Измени выбор и проверь снова.';
  }
  drawGroup();
  ($('check-group')?.disabled ? document.querySelector('[data-group-tile]') : $('check-group'))
    ?.focus({preventScroll:true});
}

function hintGroup() {
  const group = game.groups.find(index => !game.done.includes(index));
  if (group === undefined) return;
  const related = game.tiles.filter(entry => entry.group === group);
  game.feedback = 'В одной группе: ' + related.slice(0,2).map(entry => entry.name).join(' и ') + '. Найди ещё две карточки.';
  $('gamefeedback').textContent = game.feedback;
}

function win(){if(!game.won){game.won=true;S.games++;S.gameTypes=[...new Set([...(S.gameTypes||[]),game.i])];persist()}}function startOrder(index) {
  game.work = index;
  game.events = W[index].order;
  game.order = [];
  game.pool = shuffle(game.events.map((_, i) => i));
  game.won = false;
  drawOrder();
}

function drawOrder() {
  const work = W[game.work];
  const complete = game.order.length === game.events.length;
  $('gamearea').innerHTML = `<h3>Собери сюжет</h3>
    <select aria-label="Задание на последовательность" onchange="startOrder(Number(this.value))">
      ${W.map((item, i) => item.order.length ? `<option value="${i}" ${game.work === i ? 'selected' : ''}>${esc(item.title)}</option>` : '').join('')}
    </select>
    <p>${esc(work.order_title || 'События произведения')}. Выбери пункты по порядку.</p>
    <ol>${game.order.map(i => '<li>' + esc(game.events[i]) + '</li>').join('')}</ol>
    <div class="row">${game.pool.filter(i => !game.order.includes(i)).map(i => btn(esc(game.events[i]), `orderPick(${i})`, 'ghost')).join('')}</div>
    <p id="gamefeedback" aria-live="polite">${complete ? game.won ? '✓ Верный порядок!' : 'Порядок пока не совпал. Попробуй снова.' : ''}</p>
    ${btn('Сбросить', `startOrder(${game.work})`, 'ghost')}`;
}

function orderPick(index) {
  if (game.order.includes(index)) return;
  game.order.push(index);
  if (game.order.length === game.events.length && game.order.every((choice, i) => choice === i)) win();
  drawOrder();
}
let passportOpen = false, passPage = 0;
S.notes ??= {};
S.epochs ??= [];
S.gameTypes ??= [];
S.started ||= new Date().toLocaleDateString('ru-RU');

function art(i){return `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#e6c78a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="53" stroke-width="1"/><circle cx="60" cy="60" r="47" stroke-width=".7"/>${['<path d="M25 42h70M25 51h70M25 60h70M25 69h70M25 78h70"/><path d="M63 96c25-8 9-30-9-18-25 17-34-12-13-27 30-23 35-40 20-36-12 4-8 31-3 53l5 28z"/>','<path d="M22 43h76v42H22zM22 60h76M32 60v25m11-25v25m11-25v25m11-25v25m11-25v25m11-25v25M28 85v14m64-14v14M22 43l64-22 12 22"/>','<path d="M20 56l40-34 40 34M30 50v46h60V50M50 96V70h20v26M36 60h10v15H36zM76 60h10v15H76zM16 99h88"/>','<ellipse cx="42" cy="81" rx="20" ry="24" transform="rotate(35 42 81)"/><path d="M52 64l34-45 8 6-34 45M82 23l9-12 10 8-8 12M39 83l51-64M46 87l48-62"/>'][i] || '<path d="M60 42c-14-9-29-9-40-5v49c11-4 26-4 40 5 14-9 29-9 40-5V37c-11-4-26-4-40 5zm0 0v49M28 53c10-2 18 0 24 3m-24 9c10-2 18 0 24 3m16-12c8-4 16-5 24-3m-24 15c8-4 16-5 24-3"/>'}</g></svg>`}
function portrait(i){let c=['#8d6550','#657a65','#8b7750'][i%3];return `<svg viewBox="0 0 100 120" role="img" aria-label="Условный силуэт персонажа"><rect width="100" height="120" fill="${c}"/><ellipse cx="50" cy="56" rx="37" ry="49" fill="#d8bc80" opacity=".3"/><path d="M13 120q0-32 26-37v-12h22v12q26 5 26 37" fill="#253e34"/><ellipse cx="50" cy="49" rx="20" ry="28" fill="#d8b18a"/><path d="M30 48q-8-38 20-36 29 0 20 36l-9-17-24 6z" fill="#49382c"/><path d="M40 84l10 18 10-18" fill="#f0dfb6"/></svg>`}
function heroAnswer(index) {
  const work = W[wi];
  const item = work.characters[hero];
  const related = work.relations
    .filter(link => link.first === hero || link.second === hero)
    .map(link => link.description).join(' ');
  const answers = [
    item.name + ' · ' + item.kind,
    item.description,
    item.description,
    related || 'Связь с другими героями в этой карточке пока не описана.',
    item.kind === 'Персонаж' ? item.description : 'Обрати внимание на роль этого образа в произведении.'
  ];
  $('heroreply').textContent = answers[index];
}

function timeInfo(index) {
  const work = W[index];
  S.epochs = [...new Set([...S.epochs, index])];
  persist();
  $('hand').style.transform = `rotate(${70 + index * 78}deg)`;
  $('timeinfo').innerHTML = `<h2>${esc(work.title)}</h2><p class="muted">${esc(work.author)} · ${esc(work.year)}</p>
    ${paragraphs(work.history)}<h3>Источники и материалы для сверки</h3>${workLinks(work)}`;
}

function passportContent(){let n=S.read.length,k=Object.keys(S.words).length;let awards=[['Первое путешествие',n>0],['Хранитель слов',k>=10],['Знаток литературы',S.gameTypes.includes(0)],['Путешественник во времени',S.epochs.length>=4],['Мастер памяти',S.gameTypes.includes(7)],['Хранитель библиотеки',n===W.length]];let content=[`<h2>${esc(S.name||'Гость')}</h2><p>Аватар: ${esc(S.avatar||'Книга')}</p><p>Дата начала: ${esc(S.started)}</p><p>Паспорт № ${esc(S.pid||'LOCAL')}</p><p>Подпись: <i>Arti</i></p>`,`<h2>Литературный прогресс</h2>${[['Произведения',n+' / '+W.length],['Сохранено слов',k],['Изучено слов',Object.values(S.words).filter(x=>x==='Выучено').length],['Завершено игр',S.games],['Исторические досье',S.epochs.length],['Достижения',awards.filter(x=>x[1]).length]].map(([t,v])=>`<p><b>${v}</b> · ${t}</p>`).join('')}`,`<h2>Коллекция печатей</h2><div class="row">${W.map((w,i)=>`<div class="stamp ${S.read.includes(i)?'':'locked'}">✦<br>${esc(w.title)}</div>`).join('')}</div>`,`<h2>Достижения</h2><div class="row">${awards.map(([t,v])=>`<div class="stamp ${v?'':'locked'}">${v?'✦':'○'}<br>${t}</div>`).join('')}</div>`][passPage];return `<div class="passportpaper"><div class="eyebrow">Литературный паспорт · ${passPage+1}/4</div>${content}<div class="row">${btn('← Назад','passPage=Math.max(0,passPage-1);render()','ghost')}${btn('Далее →','passPage=Math.min(3,passPage+1);render()')}${btn('Закрыть','passportOpen=false;render()','ghost')}</div></div>`}
function startGroup(setIndex) {
  game.setIndex = setIndex;
  game.feedback = '';
  game.attempts = 0;
  game.selected = [];
  game.done = [];
  game.won = false;
  game.groups = W.flatMap((work, i) => work.group.length ? [i] : []).slice(setIndex * 4, setIndex * 4 + 4);
  game.tiles = shuffle(game.groups.flatMap(group =>
    W[group].group.map(i => {
      const character = W[group].characters[i];
      const qualifier = character.name === 'Моцарт' ? (group === 0 ? ' · трагедия' : ' · рассказ') :
        character.kind === 'Место действия' ? ' · образ' : '';
      return {group, name: character.name + qualifier};
    })
  ));
  drawGroup();
}

function startGame(index) {
  game = {i: index, attempts: 0, selected: [], done: []};
  if (index === 0) {
    startGroup(0);
  } else if (index === 2) {
    startOrder(W[wi].order.length ? wi : 1);
  } else if (index === 5) {
    startMatch(-1);
  } else {
    memoryMode('words');
  }
  $('gamearea').scrollIntoView({block: 'nearest'});
}
function startMatch(workIndex) {
  game.work = workIndex;
  game.pairs = workIndex < 0 ? [0,1,2,3,4,12].map(i => D[i].slice(0,2)) : W[workIndex].glossary;
  game.left = shuffle(game.pairs.map((_, i) => i));
  game.right = shuffle(game.pairs.map((_, i) => i));
  game.choice = null;
  game.attempts = 0;
  game.done = [];
  game.won = false;
  drawMatch();
}

function drawMatch(message = '') {
  const current = game;
  $('gamearea').innerHTML = `<h3>Верни слово к жизни</h3>
    <label>Словарь <select onchange="startMatch(Number(this.value))">
      <option value="-1" ${current.work === -1 ? 'selected' : ''}>Устаревшие слова</option>
      ${W.map((work, i) => `<option value="${i}" ${current.work === i ? 'selected' : ''}>${esc(work.title)}</option>`).join('')}
    </select></label>
    <p>Выбери слово, затем его значение.</p>
    <div class="grid"><div>${current.left.filter(i => !current.done.includes(i)).map(i => `<p>${btn(esc(current.pairs[i][0]), `chooseWord(${i})`,
      current.choice === i ? 'gold' : 'ghost')}</p>`).join('')}</div>
    <div>${current.right.filter(i => !current.done.includes(i)).map(i => `<p>${btn(esc(current.pairs[i][1]), `matchWord(${i})`, 'ghost')}</p>`).join('')}</div></div>
    <p>Найдено: ${current.done.length}/${current.pairs.length}</p>
    <p aria-live="polite">${esc(message)}</p>`;
}

function chooseWord(index) {
  if (game.done.includes(index)) return;
  game.choice = index;
  drawMatch();
}

function matchWord(index) {
  if (game.choice === null || game.done.includes(index)) return;
  game.attempts++;
  if (game.choice !== index) {
    drawMatch('Попробуй другое значение.');
    return;
  }
  game.done.push(index);
  game.choice = null;
  if (game.done.length === game.pairs.length) win();
  drawMatch(game.won ? 'Все пары найдены!' : 'Верно!');
}
function memoryMode(mode){game={i:game.i,mode};game.attempts=0;game.done=[];game.selected=[];game.lock=false;game.won=false;let pairs=mode==='saved'?shuffle(Object.keys(S.words).map(entryForSavedWord).filter(Boolean)).slice(0,6).map(d=>d.slice(0,2)):mode==='authors'?W.map(w=>[w.title,w.author]):mode==='portraits'?W.map((w,i)=>['Условный знак автора '+(i+1),w.author]):[0,1,2,3,4,12].map(i=>D[i].slice(0,2));game.cards=shuffle(pairs.flatMap((p,i)=>p.map(t=>({i,t}))));drawMemory()}
function drawMemory(){let g=game;$('gamearea').innerHTML=`<h3>Карточки памяти</h3><p>Открой две карточки и найди пару.</p><div class="row">${btn('Слова',"memoryMode('words')",'ghost')}${btn('Мои слова',"memoryMode('saved')",'ghost')}${btn('Произведения и авторы',"memoryMode('authors')",'ghost')}</div>${g.cards.length?'':'<p>Сохрани хотя бы одно слово в «Мои слова», чтобы начать повторение.</p>'}<div class="memorygrid">${g.cards.map((c,i)=>{let done=g.done.includes(c.i),open=done||g.selected.includes(i);return `<button class="mem ${open?'reveal':''} ${done?'matched':''}" ${done?'disabled':''} onclick="flip(${i})" aria-label="${open?esc(c.t):'Закрытая карточка '+(i+1)}">${open?esc(c.t):'✦'}</button>`}).join('')}</div><p>Попытки: ${g.attempts} · Пары: ${g.done.length}/${g.cards.length/2}</p><p>${g.won?'Арти: отличная работа!':''}</p>${btn('Новая игра',`memoryMode('${g.mode}')`)}`}
function flip(i){let g=game;if(g.lock||g.selected.includes(i)||g.done.includes(g.cards[i].i))return;g.selected.push(i);if(g.selected.length===2){g.attempts++;let [a,b]=g.selected;if(g.cards[a].i===g.cards[b].i){g.done.push(g.cards[a].i);g.selected=[];if(g.done.length===g.cards.length/2)win()}else{g.lock=true;setTimeout(()=>{if(game===g){g.selected=[];g.lock=false;if($('gamearea'))drawMemory()}},800)}}drawMemory()}


document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('nav').classList.contains('open')) {
    closeNavigation();
    $('menu-toggle').focus();
  }
});
addEventListener('popstate', restoreRoute);
fetch('works.json').then(response => {
  if (!response.ok) throw new Error('Missing work data');
  return response.json();
}).then(works => {
  W = works;
  loadBookGlossaries();
  restoreRoute();
}).catch(() => {
  $('main').innerHTML = '<section class="section-head"><h1>Библиотека не загрузилась</h1><p>Обнови страницу. Если ты открыл файл напрямую, запусти проект через npm start.</p></section>';
});
