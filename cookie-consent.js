/* Cookie の同意確認 + Google アナリティクス（GA4）の読み込み制御
 *
 * 決まり:
 *  - 利用者が「同意する」を選ぶまで、Google のスクリプト（gtag.js）を読み込まない。Cookie も作らない。
 *  - 同意前・拒否中は、ページ内の gtag(...)（ボタンのクリック記録）は何もしない。
 *  - 選んだ結果は localStorage に保存。使えない環境でも壊れない（そのページの間だけ記憶）。
 *  - フッターの [data-cookie-settings] を押すと、確認を再表示。「同意しない」を選ぶと GA4 の Cookie を消す。
 *  - 同意したページの読み込みで gtag を読み込む＝ page_view に URL の UTM が載る。
 */
(function () {
  'use strict';
  var GA_ID = 'G-L5DXZ6SEG9';
  var KEY = 'mc_cookie_consent';          // 'granted' | 'denied'
  var LANGS = ['ja', 'en', 'ko', 'zh-Hans', 'zh-Hant', 'id', 'hi', 'de', 'fr', 'es', 'it', 'pt-PT', 'pt-BR'];
  var lang = String(document.documentElement.getAttribute('lang') || 'ja');
  if (LANGS.indexOf(lang) < 0) lang = lang.slice(0, 2) === 'ja' ? 'ja' : 'en';
  var TEXT = {
    ja: {
      title: 'Cookie（クッキー）の確認',
      body: 'このサイトでは、閲覧状況の把握のため、アクセス解析（Google アナリティクス）を使います。「同意する」を選んだ場合だけ、見たページ・訪問元・端末の種類などを Google へ送ります。',
      more: '詳しくはプライバシーポリシー（第9章）',
      yes: '同意する',
      no: '同意しない',
      nowOn: '現在の選択：同意している',
      nowOff: '現在の選択：同意していない'
    },
    en: {
      title: 'Cookies',
      body: 'This site uses Google Analytics to understand how it is viewed. Only if you choose “Accept,” information such as the pages you view, where you came from, and your device type is sent to Google.',
      more: 'Details: Privacy Policy (Section 9)',
      yes: 'Accept',
      no: 'Decline',
      nowOn: 'Current choice: Accepted',
      nowOff: 'Current choice: Declined'
    },
    "ko": {
      title: "쿠키 확인",
      body: "이 사이트는 이용 현황을 파악하기 위해 접속 분석(Google 애널리틱스)을 사용합니다. ‘동의’를 고른 경우에만, 본 페이지·방문 경로·기기 종류 등의 정보가 Google로 전송됩니다.",
      more: "자세한 내용: 개인정보 처리방침(제9장)",
      yes: "동의",
      no: "동의하지 않음",
      nowOn: "현재 선택: 동의함",
      nowOff: "현재 선택: 동의하지 않음"
    },
    "zh-Hans": {
      title: "Cookie 确认",
      body: "本网站使用 Google Analytics（谷歌分析）了解浏览情况。只有在你选择“同意”时，才会把你浏览的页面、来源、设备类型等信息发送给 Google。",
      more: "详情：隐私政策（第 9 章）",
      yes: "同意",
      no: "不同意",
      nowOn: "当前选择：已同意",
      nowOff: "当前选择：未同意"
    },
    "zh-Hant": {
      title: "Cookie 確認",
      body: "本網站使用 Google Analytics（Google 分析）了解瀏覽情況。只有在你選擇「同意」時，才會把你瀏覽的頁面、來源、裝置類型等資訊傳送給 Google。",
      more: "詳情：隱私權政策（第 9 章）",
      yes: "同意",
      no: "不同意",
      nowOn: "目前選擇：已同意",
      nowOff: "目前選擇：未同意"
    },
    "id": {
      title: "Cookie",
      body: "Situs ini menggunakan Google Analytics untuk memahami cara situs dilihat. Hanya jika Anda memilih “Setuju”, informasi seperti halaman yang Anda lihat, asal kunjungan, dan jenis perangkat dikirim ke Google.",
      more: "Detail: Kebijakan Privasi (Bagian 9)",
      yes: "Setuju",
      no: "Tidak setuju",
      nowOn: "Pilihan saat ini: Setuju",
      nowOff: "Pilihan saat ini: Tidak setuju"
    },
    "hi": {
      title: "कुकी",
      body: "यह साइट यह समझने के लिए Google Analytics का उपयोग करती है कि इसे कैसे देखा जाता है। केवल तभी, जब आप “सहमत” चुनते हैं, आपके देखे गए पेज, आप कहाँ से आए और डिवाइस का प्रकार जैसी जानकारी Google को भेजी जाती है।",
      more: "विवरण: गोपनीयता नीति (अनुभाग 9)",
      yes: "सहमत",
      no: "असहमत",
      nowOn: "वर्तमान चुनाव: सहमत",
      nowOff: "वर्तमान चुनाव: असहमत"
    },
    "de": {
      title: "Cookies",
      body: "Diese Website verwendet Google Analytics, um zu verstehen, wie sie genutzt wird. Nur wenn Sie „Zustimmen“ wählen, werden Informationen wie die besuchten Seiten, Ihre Herkunft und Ihr Gerätetyp an Google gesendet.",
      more: "Details: Datenschutzerklärung (Abschnitt 9)",
      yes: "Zustimmen",
      no: "Ablehnen",
      nowOn: "Aktuelle Wahl: Zugestimmt",
      nowOff: "Aktuelle Wahl: Abgelehnt"
    },
    "fr": {
      title: "Cookies",
      body: "Ce site utilise Google Analytics pour comprendre comment il est consulté. Ce n’est que si vous choisissez « Accepter » que des informations comme les pages vues, votre provenance et le type d’appareil sont envoyées à Google.",
      more: "Détails : politique de confidentialité (section 9)",
      yes: "Accepter",
      no: "Refuser",
      nowOn: "Choix actuel : accepté",
      nowOff: "Choix actuel : refusé"
    },
    "es": {
      title: "Cookies",
      body: "Este sitio usa Google Analytics para entender cómo se visita. Solo si elige «Aceptar», se envía a Google información como las páginas que ve, de dónde viene y el tipo de dispositivo.",
      more: "Detalles: política de privacidad (sección 9)",
      yes: "Aceptar",
      no: "Rechazar",
      nowOn: "Elección actual: aceptado",
      nowOff: "Elección actual: rechazado"
    },
    "it": {
      title: "Cookie",
      body: "Questo sito usa Google Analytics per capire come viene visitato. Solo se scegli «Accetta», informazioni come le pagine viste, la provenienza e il tipo di dispositivo vengono inviate a Google.",
      more: "Dettagli: informativa sulla privacy (sezione 9)",
      yes: "Accetta",
      no: "Rifiuta",
      nowOn: "Scelta attuale: accettato",
      nowOff: "Scelta attuale: rifiutato"
    },
    "pt-PT": {
      title: "Cookies",
      body: "Este site usa o Google Analytics para perceber como é visitado. Só se escolher «Aceitar» é que informações como as páginas que vê, de onde vem e o tipo de dispositivo são enviadas para a Google.",
      more: "Detalhes: política de privacidade (secção 9)",
      yes: "Aceitar",
      no: "Recusar",
      nowOn: "Escolha atual: aceite",
      nowOff: "Escolha atual: recusado"
    },
    "pt-BR": {
      title: "Cookies",
      body: "Este site usa o Google Analytics para entender como é visitado. Só se você escolher “Aceitar”, informações como as páginas que você vê, de onde veio e o tipo de aparelho são enviadas ao Google.",
      more: "Detalhes: política de privacidade (seção 9)",
      yes: "Aceitar",
      no: "Recusar",
      nowOn: "Escolha atual: aceito",
      nowOff: "Escolha atual: recusado"
    }
  }[lang];
  var POLICY = '/' + (lang === 'ja' ? 'privacy.html' : 'privacy-' + lang + '.html') + '#site-analytics';

  // ---- 保存（localStorage が使えなくても壊れない）----
  var memory = null;
  function readChoice() {
    try { var v = window.localStorage.getItem(KEY); if (v === 'granted' || v === 'denied') return v; return null; }
    catch (e) { return memory; }
  }
  function writeChoice(v) {
    memory = v;
    try { window.localStorage.setItem(KEY, v); } catch (e) { /* 保存できない環境: このページの間だけ */ }
  }

  // ---- GA4 ----
  var scriptAdded = false;
  var realGtag = null;
  function noop() {}
  window.gtag = noop;   // 同意前・拒否中は何もしない（クリック記録がたまって後で送られることも防ぐ）

  function enableGA() {
    window['ga-disable-' + GA_ID] = false;
    if (!scriptAdded) {
      window.dataLayer = window.dataLayer || [];
      realGtag = function () { window.dataLayer.push(arguments); };
      window.gtag = realGtag;
      realGtag('js', new Date());
      realGtag('config', GA_ID);                 // page_view（URL の UTM もここで記録される）
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      (document.head || document.documentElement).appendChild(s);
      scriptAdded = true;
    } else {
      // 取り消し → 再び同意した場合
      window.gtag = realGtag;
      realGtag('config', GA_ID);
    }
  }
  function deleteCookies() {
    var host = location.hostname;
    var parts = host.split('.');
    var domains = [host, '.' + host];
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    String(document.cookie || '').split(';').forEach(function (c) {
      var name = c.split('=')[0].replace(/^\s+/, '');
      if (name.indexOf('_ga') !== 0) return;      // _ga, _ga_<ID>
      var past = '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = name + past;
      domains.forEach(function (d) { document.cookie = name + past + '; domain=' + d; });
    });
  }
  function disableGA() {
    window['ga-disable-' + GA_ID] = true;
    window.gtag = noop;
    deleteCookies();
  }
  function apply(choice) { if (choice === 'granted') enableGA(); else disableGA(); }

  // 同意済みなら、できるだけ早く（ページ読み込みの時点で）有効化する
  var initial = readChoice();
  if (initial === 'granted') enableGA();

  // ---- バナー ----
  var CSS = '' +
    '#mc-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:720px;margin:0 auto;' +
    'background:var(--card,#fffdf9);color:var(--ink,#2b2b2b);border:1px solid var(--line,#e4ddcf);border-radius:16px;' +
    'box-shadow:var(--shadow,0 12px 34px rgba(60,45,30,.18));padding:18px 18px 16px;font-size:17px;line-height:1.7;text-align:left}' +
    '#mc-consent[hidden]{display:none}' +
    '#mc-consent h2{font-size:18px;margin:0 0 6px;color:var(--ink,#2b2b2b)}' +
    '#mc-consent p{margin:0 0 8px;font-size:16px;color:var(--ink,#2b2b2b)}' +
    '#mc-consent .mc-now{color:var(--sub,#6b6b6b);font-size:15px}' +
    '#mc-consent a{color:var(--akane,#c0414a)}' +
    '#mc-consent .mc-btns{display:flex;gap:12px;margin-top:12px}' +
    '#mc-consent button{flex:1 1 0;min-height:48px;padding:10px 12px;font:inherit;font-size:17px;font-weight:700;cursor:pointer;' +
    'background:transparent;color:var(--akane,#c0414a);border:2px solid var(--akane,#c0414a);border-radius:999px}' +
    '#mc-consent button:hover{background:color-mix(in srgb, var(--akane,#c0414a) 10%, transparent)}' +
    '#mc-consent button:focus-visible{outline:3px solid var(--ink,#2b2b2b);outline-offset:2px}' +
    '@media (max-width:420px){#mc-consent{left:8px;right:8px;bottom:8px;padding:14px}#mc-consent .mc-btns{gap:8px}}';

  var box = null, nowEl = null;
  function build() {
    if (box) return;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    box = document.createElement('div');
    box.id = 'mc-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'mc-consent-title');
    box.hidden = true;
    box.innerHTML =
      '<h2 id="mc-consent-title"></h2><p class="mc-body"></p>' +
      '<p class="mc-now" hidden></p>' +
      '<p><a class="mc-more"></a></p>' +
      '<div class="mc-btns"><button type="button" data-mc="granted"></button><button type="button" data-mc="denied"></button></div>';
    box.querySelector('h2').textContent = TEXT.title;
    box.querySelector('.mc-body').textContent = TEXT.body;
    var a = box.querySelector('.mc-more');
    a.textContent = TEXT.more; a.href = POLICY;
    box.querySelector('[data-mc="granted"]').textContent = TEXT.yes;
    box.querySelector('[data-mc="denied"]').textContent = TEXT.no;
    nowEl = box.querySelector('.mc-now');
    box.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-mc]') : null;
      if (!b) return;
      var v = b.getAttribute('data-mc');
      writeChoice(v);
      apply(v);
      box.hidden = true;
    });
    document.body.appendChild(box);
  }
  function show(withStatus) {
    build();
    var cur = readChoice();
    if (withStatus && cur) { nowEl.textContent = cur === 'granted' ? TEXT.nowOn : TEXT.nowOff; nowEl.hidden = false; }
    else { nowEl.hidden = true; }
    box.hidden = false;
    var first = box.querySelector('button');
    if (withStatus && first && first.focus) first.focus();
  }
  function init() {
    if (readChoice() === null) show(false);
    var links = document.querySelectorAll('[data-cookie-settings]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function (e) { e.preventDefault(); show(true); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
