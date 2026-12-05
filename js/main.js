/* Подмена заглушек: MEDIA['anim-1'] = 'assets/anim1.mp4'; */
const MEDIA = {
  'hero-portrait': 'assets/hero-portrait.webp',
  'gallery-1': 'assets/gallery-1.jpg',
  'about-1': 'assets/about-1.jpg',
  'about-2': 'assets/about-2.jpg',
  'about-3': 'assets/about-3.jpg',
  'card-1': 'assets/card-1.jpg',
  'card-2': 'assets/card-2.jpg',
  'card-3': 'assets/card-3.jpg',
  'card-4': 'assets/card-4.jpg',
  'card-5': 'assets/card-5.jpg',
  'card-6': 'assets/card-6.jpg',
  'cryo-anim': 'assets/cryo-anim.jpg',
  'doc-zaytsev': 'assets/doc-zaytsev.jpg',
  'doc-bugaeva': 'assets/doc-bugaeva.jpg',
  'doc-goryacheva': 'assets/doc-goryacheva.jpg',
  'gallery-2': 'assets/gallery-2.jpg',
  'gallery-3': 'assets/gallery-3.jpg',
  'gallery-4': 'assets/gallery-4.jpg',
  'gallery-5': 'assets/gallery-5.jpg',
  /* ещё пустые: 'logo', 'anim-1..3', 'slot-a..c' */
};
document.querySelectorAll('[data-media]').forEach(function(el){
  var u = MEDIA[el.dataset.media]; if(!u) return;
  var box = el.querySelector('.media') || el;
  var vid = /\.(mp4|webm)(\?|$)|^data:video/.test(u);
  var n = document.createElement(vid ? 'video' : 'img'); n.src = u;
  if(vid){ n.autoplay = true; n.muted = true; n.loop = true; n.playsInline = true; } else { n.alt = ''; }
  box.replaceChildren(n); el.classList.add('filled');
});

/* Шапка: фон после прокрутки, меню на телефоне */
(function(){
  var t = document.getElementById('topbar'), b = document.getElementById('burger'), m = document.getElementById('menu');
  function f(){ t.classList.toggle('stuck', window.scrollY > 30); }
  window.addEventListener('scroll', f, {passive:true}); f();
  b.addEventListener('click', function(){ var o = m.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  m.addEventListener('click', function(e){ if(e.target.tagName === 'A'){ m.classList.remove('open'); b.setAttribute('aria-expanded','false'); } });
})();


/* Открыто сейчас: 9:00-21:00 по Москве */
(function(){
  var el = document.getElementById('open');
  try{
    var h = +new Intl.DateTimeFormat('ru-RU',{hour:'numeric',hour12:false,timeZone:'Europe/Moscow'}).format(new Date());
    var on = h >= 9 && h < 21;
    el.textContent = 'Ежедневно с 09:00 до 21:00 · ' + (on ? 'сейчас открыто' : 'сейчас закрыто');
    if(on) el.classList.add('on');
  }catch(e){}
})();

/* Карусель услуг */
(function(){
  var tr = document.getElementById('track'), dots = document.getElementById('dots'), cards = tr.children;
  for(var i = 0; i < cards.length; i++){ dots.appendChild(document.createElement('i')); }
  function step(){ return cards[0].getBoundingClientRect().width + 18; }
  function upd(){ var k = Math.round(tr.scrollLeft / step()); [].forEach.call(dots.children, function(d, j){ d.classList.toggle('on', j === k); }); }
  tr.addEventListener('scroll', upd, {passive:true}); upd();
  document.getElementById('prev').addEventListener('click', function(){ tr.scrollBy({left:-step(), behavior:'smooth'}); });
  document.getElementById('next').addEventListener('click', function(){ tr.scrollBy({left:step(), behavior:'smooth'}); });
})();

/* Зигзагообразный путь пациента: линия рисуется при прокрутке */
(function(){
  var box = document.getElementById('jbox'), svg = document.getElementById('jsvg');
  var steps = [].slice.call(box.querySelectorAll('.jstep'));
  var NS = 'http://www.w3.org/2000/svg', ghost, draw, mark, nodes = [], pts = [], len = 0, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mk(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; }
  function build(){
    var W = box.clientWidth, H = box.clientHeight, narrow = W < 700;
    svg.replaceChildren(); nodes = [];
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var xs = narrow ? [30, 66] : [W * 0.44, W * 0.56];
    pts = steps.map(function(el, i){ return [xs[i % 2], el.offsetTop + Math.min(el.offsetHeight / 2, 70)]; });
    var d = 'M ' + pts[0][0] + ' ' + Math.max(pts[0][1] - 70, 0) + ' L ' + pts[0][0] + ' ' + pts[0][1];
    for(var i = 1; i < pts.length; i++){
      var a = pts[i-1], b = pts[i], my = (a[1] + b[1]) / 2;
      d += ' C ' + a[0] + ' ' + my + ' ' + b[0] + ' ' + my + ' ' + b[0] + ' ' + b[1];
    }
    var last = pts[pts.length - 1]; d += ' L ' + last[0] + ' ' + (last[1] + 80);
    ghost = mk('path', {d:d, 'class':'j-ghost'});
    draw = mk('path', {d:d, 'class':'j-draw'});
    len = draw.getTotalLength(); draw.style.strokeDasharray = len; draw.style.strokeDashoffset = len;
    pts.forEach(function(p, i){
      var g = mk('g', {'class':'j-node'});
      mk('circle', {cx:p[0], cy:p[1], r:22}, g);
      var t = mk('text', {x:p[0], y:p[1]}, g); t.textContent = i + 1;
      nodes.push(g);
    });
    mark = mk('circle', {r:9, 'class':'j-mark'});
    upd();
  }
  function upd(){
    if(!draw) return;
    var r = box.getBoundingClientRect(), vh = window.innerHeight;
    var p = still ? 1 : Math.min(1, Math.max(0, (vh * 0.62 - r.top) / r.height));
    var L = len * p; draw.style.strokeDashoffset = len - L;
    var pt = draw.getPointAtLength(L); mark.setAttribute('cx', pt.x); mark.setAttribute('cy', pt.y);
    nodes.forEach(function(g, i){ g.classList.toggle('on', pt.y >= pts[i][1] - 4); });
  }
  window.addEventListener('scroll', upd, {passive:true});
  window.addEventListener('resize', build);
  window.addEventListener('load', build);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  build();
})();

/* Поиск состояния */
(function(){
  var list = ['тонзиллит','гайморит','заложенность уха','риносинусит','стекание слизи по носоглотке','аденоиды','снижение слуха','синусит','тугоухость','сенсоневральная тугоухость','грибковый отит','отомикоз','фарингит','боль в горле','затруднение носового дыхания','вазомоторный ринит','искривление перегородки носа','отит','ларингит','шум в ухе','храп','ангина'];
  var q = document.getElementById('q'), res = document.getElementById('res'), c = document.getElementById('c');
  function draw(){
    var s = q.value.trim().toLowerCase();
    var m = list.filter(function(x){ return !s || x.indexOf(s) !== -1; }).slice(0, s ? 12 : 8);
    res.replaceChildren();
    if(!m.length){ var t = document.createElement('span'); t.textContent = 'Не нашли? Опишите, что беспокоит, в форме записи.'; res.appendChild(t); return; }
    m.forEach(function(x){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = x;
      b.addEventListener('click', function(){
        c.value = c.value ? (c.value.indexOf(x) === -1 ? c.value + ', ' + x : c.value) : x;
        document.getElementById('book').scrollIntoView({behavior:'smooth', block:'center'});
      });
      res.appendChild(b);
    });
  }
  q.addEventListener('input', draw); draw();
})();

/* Форма: проверка, маска телефона, готовое сообщение */
(function(){
  var f = document.getElementById('book'), n = document.getElementById('n'), p = document.getElementById('p'), c = document.getElementById('c'), ok = document.getElementById('ok'), done = document.getElementById('done');
  p.addEventListener('input', function(){
    var d = p.value.replace(/\D/g,''); if(d[0] === '8') d = '7' + d.slice(1); if(d && d[0] !== '7') d = '7' + d; d = d.slice(0,11);
    var o = d ? '+7' : ''; if(d.length > 1) o += ' (' + d.slice(1,4); if(d.length >= 4) o += ')'; if(d.length > 4) o += ' ' + d.slice(4,7); if(d.length > 7) o += '-' + d.slice(7,9); if(d.length > 9) o += '-' + d.slice(9,11);
    p.value = o;
  });
  function msg(id, t){ document.getElementById(id).textContent = t; }
  var ul = document.getElementById('urglink'); if(ul) ul.addEventListener('click', function(){ document.getElementById('urg').checked = true; });
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var bad = false;
    msg('en',''); msg('ep',''); msg('eo','');
    if(n.value.trim().length < 2){ msg('en','Укажите имя'); bad = true; }
    if(p.value.replace(/\D/g,'').length !== 11){ msg('ep','Укажите телефон полностью'); bad = true; }
    if(!ok.checked){ msg('eo','Нужно согласие на обработку данных'); bad = true; }
    if(bad) return;
    var text = (document.getElementById('urg').checked ? 'СРОЧНО (болит). ' : '') + 'Здравствуйте! Хочу записаться на приём к ЛОР-врачу.\nИмя: ' + n.value.trim() + '\nТелефон: ' + p.value + (c.value.trim() ? '\nЧто беспокоит: ' + c.value.trim() : '');
    done.hidden = false; done.replaceChildren();
    var h = document.createElement('b'); h.textContent = 'Заявка подготовлена, но ещё не отправлена.'; done.appendChild(h);
    var pre = document.createElement('pre'); pre.textContent = text; done.appendChild(pre);
    var row = document.createElement('div'); row.className = 'row';
    var w = document.createElement('a'); w.className = 'btn'; w.target = '_blank'; w.rel = 'noopener'; w.textContent = 'Отправить в WhatsApp';
    w.href = 'https://wa.me/79263844004?text=' + encodeURIComponent(text); row.appendChild(w);
    var cp = document.createElement('button'); cp.type = 'button'; cp.className = 'btn line'; cp.textContent = 'Скопировать для Telegram';
    cp.addEventListener('click', function(){
      try{ navigator.clipboard.writeText(text).then(function(){ cp.textContent = 'Скопировано'; }, function(){}); }catch(x){}
    });
    row.appendChild(cp);
    var tg = document.createElement('a'); tg.className = 'btn line'; tg.target = '_blank'; tg.rel = 'noopener'; tg.href = 'https://t.me/+79263844004'; tg.textContent = 'Открыть Telegram'; row.appendChild(tg);
    done.appendChild(row);
  });
})();
document.getElementById('aibtn').addEventListener('click',function(){var b=document.getElementById('aibub');b.hidden=!b.hidden;this.setAttribute('aria-expanded',String(!b.hidden))});
