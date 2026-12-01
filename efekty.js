/* ============================================================
   Efekty strony. Wszystko tutaj jest dodatkiem: bez tego pliku
   strona jest w pelni czytelna (tresc widoczna, os rozwoju mowy
   pokazuje sie jako zwykla lista etapow).
   Plik jest ladowany w <head> bez "defer", zeby klasa .js trafila
   na <html> przed narysowaniem strony - inaczej tresc mignelaby
   i zniknela przed animacja.
   ============================================================ */

document.documentElement.classList.add('js');

var bez_ruchu = window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- tresc pojawia sie przy przewijaniu ---------- */
function uruchom_pojawianie(){
  var elementy = document.querySelectorAll('.pojaw');
  if(!('IntersectionObserver' in window) || bez_ruchu){
    elementy.forEach(function(el){ el.classList.add('widoczne'); });
    return;
  }
  var obserwator = new IntersectionObserver(function(wpisy){
    wpisy.forEach(function(wpis){
      if(wpis.isIntersecting){
        wpis.target.classList.add('widoczne');
        obserwator.unobserve(wpis.target);
      }
    });
  }, {rootMargin:'0px 0px -8% 0px', threshold:0.08});
  elementy.forEach(function(el){ obserwator.observe(el); });
}

/* ---------- naglowek dostaje cien po przewinieciu ---------- */
function uruchom_naglowek(){
  var gora = document.querySelector('.gora');
  if(!gora) return;
  function sprawdz(){ gora.classList.toggle('przewiniete', window.scrollY > 8); }
  window.addEventListener('scroll', sprawdz, {passive:true});
  sprawdz();
}

/* ---------- liczby odliczaja sie od zera, gdy wejda na ekran ----------
   <b data-licz="25" data-przyrostek="+">25+</b>
   W HTML zawsze stoi docelowa wartosc - bez JS widac od razu wynik. */
function uruchom_liczniki(){
  var liczniki = document.querySelectorAll('[data-licz]');
  if(!liczniki.length || bez_ruchu || !('IntersectionObserver' in window)) return;
  var obserwator = new IntersectionObserver(function(wpisy){
    wpisy.forEach(function(wpis){
      if(!wpis.isIntersecting) return;
      obserwator.unobserve(wpis.target);
      odlicz(wpis.target);
    });
  }, {threshold:0.6});
  liczniki.forEach(function(el){ obserwator.observe(el); });
}

function odlicz(el){
  var cel = parseInt(el.getAttribute('data-licz'), 10);
  var przyrostek = el.getAttribute('data-przyrostek') || '';
  var czas = 1400, start = null;
  function klatka(t){
    if(start === null) start = t;
    var postep = Math.min((t - start) / czas, 1);
    var wygladzony = 1 - Math.pow(1 - postep, 3);
    el.textContent = Math.round(cel * wygladzony) + przyrostek;
    if(postep < 1) requestAnimationFrame(klatka);
  }
  el.textContent = '0' + przyrostek;
  requestAnimationFrame(klatka);
}

/* ---------- spis tresci w ofercie podswietla biezaca sekcje ---------- */
function uruchom_spis(){
  var linki = document.querySelectorAll('.spis a[href^="#"]');
  if(!linki.length || !('IntersectionObserver' in window)) return;
  var mapa = {};
  linki.forEach(function(a){ mapa[a.getAttribute('href').slice(1)] = a; });
  var obserwator = new IntersectionObserver(function(wpisy){
    wpisy.forEach(function(wpis){
      if(!wpis.isIntersecting) return;
      linki.forEach(function(a){ a.classList.remove('aktywny'); });
      var link = mapa[wpis.target.id];
      if(link) link.classList.add('aktywny');
    });
  }, {rootMargin:'-30% 0px -60% 0px'});
  Object.keys(mapa).forEach(function(id){
    var sekcja = document.getElementById(id);
    if(sekcja) obserwator.observe(sekcja);
  });
}

/* ---------- os rozwoju mowy ----------
   W HTML stoi pelna lista etapow (<li class="etap" data-wiek="...">).
   Tu zamieniamy ja w suwak: widac jeden etap naraz, a suwak
   i przyciski pod nim przelaczaja wiek. */
function uruchom_os(){
  var os = document.querySelector('.os');
  if(!os) return;
  var etapy = Array.prototype.slice.call(os.querySelectorAll('.etap'));
  var suwak = os.querySelector('input[type=range]');
  var napis_wieku = os.querySelector('.os-wiek');
  var skala = os.querySelector('.os-skala');
  if(!etapy.length || !suwak || !napis_wieku || !skala) return;

  os.querySelector('.os-sterowanie').hidden = false;
  suwak.max = etapy.length - 1;

  var przyciski = etapy.map(function(etap, i){
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = etap.getAttribute('data-krotko');
    b.addEventListener('click', function(){ pokaz(i, true); });
    skala.appendChild(b);
    return b;
  });

  var biezacy = -1;
  function pokaz(i, z_przycisku){
    if(i === biezacy) return;
    biezacy = i;
    etapy.forEach(function(etap, j){
      etap.hidden = (j !== i);
      etap.classList.toggle('wchodzi', j === i);
    });
    przyciski.forEach(function(b, j){ b.setAttribute('aria-current', j === i ? 'true' : 'false'); });
    var wiek = etapy[i].getAttribute('data-wiek');
    napis_wieku.textContent = wiek;
    suwak.value = i;
    suwak.setAttribute('aria-valuetext', wiek);
    suwak.style.setProperty('--postep', (etapy.length > 1 ? i / (etapy.length - 1) * 100 : 0) + '%');
    if(z_przycisku) suwak.focus();
  }

  suwak.addEventListener('input', function(){ pokaz(parseInt(suwak.value, 10), false); });

  /* link z innej strony moze wskazac etap, np. rozwoj-mowy.html#etap-3-lata */
  var start = 0;
  if(location.hash){
    var cel = document.getElementById(location.hash.slice(1));
    var idx = etapy.indexOf(cel);
    if(idx >= 0) start = idx;
  }
  pokaz(start, false);
}

document.addEventListener('DOMContentLoaded', function(){
  uruchom_pojawianie();
  uruchom_naglowek();
  uruchom_liczniki();
  uruchom_spis();
  uruchom_os();
});
