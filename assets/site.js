/* Macher launch site.
   Card text is copied from Consolidated Rulebook v5 (Card Edition), Appendices A and B.
   When the rulebook changes, change it here and every page follows. */
(function () {
  /* The two things to set before the site goes live. Both are safe to leave empty for local use. */
  var CONFIG = {
    signupEndpoint: '',   // URL that accepts a form POST (email provider or form service). Empty: forms confirm on screen and send nothing.
    siteUrl: ''           // e.g. 'https://[DOMAIN]/'. Empty: links in shared results use the address the page was opened from.
  };
  var IMG = (document.currentScript && document.currentScript.dataset.img) || 'img/';

  var DOMAINS = {
    campus:    { name: 'Campus',        color: 'var(--campus)',    note: 'Volatile.',                                   adj: ['media', 'street'] },
    media:     { name: 'Media',         color: 'var(--media)',     note: 'Touches everything.',                         adj: ['campus', 'politics', 'promenade'] },
    politics:  { name: 'Politics',      color: 'var(--politics)',  note: 'City hall and the council.',                         adj: ['media', 'education'] },
    street:    { name: 'The Street',    color: 'var(--street)',    note: 'Volatile.',                                   adj: ['campus', 'promenade'] },
    promenade: { name: 'The Promenade', color: 'var(--promenade)', note: 'The safe zone. If it goes, it spreads.',      adj: ['street', 'media', 'education'] },
    education: { name: 'Education',     color: 'var(--education)', note: 'Slow burn.',                                  adj: ['politics', 'promenade'] }
  };
  var ORDER = ['campus', 'media', 'politics', 'street', 'promenade', 'education'];   // the 2 x 3 map, Rulebook 4.1

  var FAVORS = {
    'Makes a Call':   'Remove up to 2 Rot.',
    'Crisis PR':      'Trash a Scandal from your hand or discard pile.',
    'Opens Doors':    'At Cleanup this turn, draw 7 cards instead of 5.',
    'Insider Access': 'Look at the top 3 Rot cards and put them back in any order.'
  };

  var CARDS = {
    'small-donor': { name: 'Small Donor', cost: '1', fam: 'Basic', art: 'card-small-donor', accent: 'var(--steel)',
      text: '<p><b>Funding 1</b> <i>or</i> <b>Response 1</b>.</p>', flav: 'Chai-sized, and grateful to be asked.', R: 1, F: 1 },
    'volunteer': { name: 'Volunteer', cost: '2', fam: 'Basic', art: 'card-volunteer', whole: '#131d29', accent: 'var(--street)',
      text: '<p><b>Response 1</b>, <i>or</i></p><p><b>Action:</b> remove up to 2 Rot.</p>', flav: 'Shows up every time. Nobody knows her last name.', R: 1, F: 0 },
    'hero': { name: 'Community Hero', cost: '–', fam: 'Earned · never bought', art: 'card-hero', accent: 'var(--promenade)',
      text: '<p><b>Funding 1</b>.</p>', flav: 'Honoured at the gala she organized.', kavod: '+2', R: 0, F: 1 },
    'scandal': { name: 'Scandal', cost: '–', fam: 'Inflicted · never bought', art: 'card-scandal', accent: '#5b6572',
      text: '<p>No other use.</p>', flav: 'We are aware of the screenshots.', kavod: '−1', R: 0, F: 0 },
    'grant': { name: 'Program Grant', cost: '3', fam: 'Federation', art: 'card-grant', accent: 'var(--steel)', restricted: true,
      text: '<p><b>Funding 2</b>.</p><p>Can never be committed to a Crisis.</p>', flav: 'Deliverables due quarterly.', R: 0, F: 2 },
    'umbrella': { name: 'Umbrella', cost: '4', fam: 'Federation · Fiscal Sponsorship', art: 'card-umbrella', whole: '#172639', accent: 'var(--steel)',
      text: '<p><b>+1 Funding</b> every turn, for good.</p><p>Commit at most <b>1 card</b> per Crisis. Never gain Volunteers or Advocacy cards.</p>',
      flav: 'Welcome to the family. Please run all press releases past us.' },
    'rapid-response': { name: 'Rapid Response Coalition', cost: '5', fam: 'Advocacy', art: 'card-rapid-response', accent: 'var(--teal)',
      text: '<p><b>Response 2</b>, <i>or</i></p><p><b>Action:</b> remove up to 3 Rot from one Domain.</p>', more: '<p>If it had 3 Rot and now has 0, gain a Community Hero.</p>', flav: 'Fourteen organizations. One spreadsheet. Somehow it worked.', R: 2, F: 0 },
    'named-wing': { name: 'Named Wing', cost: '5', fam: 'Legacy · Federation', accent: 'var(--steel)', noart: true,
      text: '<p><b>Kavod:</b> 1 per 2 Federation cards you own (max 5).</p><p>Worth 0 if you own any Community Hero.</p>', flav: 'Your name on the building. Someone else’s name on the work.' },
    'nachshon': { name: 'Nachshon', cost: '4', fam: 'Legacy', accent: 'var(--promenade)', noart: true,
      text: '<p><b>Response 1</b>.</p><p><b>Kavod:</b> 1 per Community Hero you own (max 5). Worth 0 if you hold an Umbrella.</p>', flav: 'First into the sea. Still waiting on the reimbursement.' },
    'kingmaker': { name: 'Kingmaker', cost: '5', fam: 'Legacy', accent: 'var(--education)', noart: true,
      text: '<p><b>Funding 1</b>.</p><p><b>Kavod:</b> 4 if you own more Machers than every rival; otherwise 0.</p>', flav: 'Doesn’t need a title. Has everyone’s number.' },

    'flagship': { name: 'Flagship Grant', cost: '6', fam: 'Federation', accent: 'var(--steel)', restricted: true, noart: true,
      text: '<p><b>Funding 3</b>.</p><p><b>Respectability clause:</b> can’t be played for Funding if you removed any Rot this turn.</p>',
      flav: 'Please ensure your programming reflects the full diversity of views in our community.' },
    'organizer': { name: 'Community Organizer', cost: '4', fam: 'Advocacy', accent: 'var(--teal)', noart: true,
      text: '<p><b>Response 1</b>, <i>or</i></p><p><b>Action:</b> +1 Card, +1 Action. Remove 1 Rot.</p>', flav: 'Knows every group chat in the city.' },
    'different-priority': { name: 'A Different Priority', cost: '3', fam: 'Advocacy', accent: 'var(--teal)', noart: true,
      text: '<p><b>Action:</b> +2 Cards.</p><p><b>Crisis:</b> may be committed for 0 Response. When revealed, remove up to 2 Rot from Domains other than the target, and you aren’t shamed for contributing zero.</p>',
      flav: 'With respect, our donors are focused on Education this quarter.' },
    'take-the-meeting': { name: 'Take the Meeting', cost: '4', fam: 'Network', accent: 'var(--politics)', noart: true,
      text: '<p><b>Action:</b> +1 Acquisition. The next Macher you recruit this turn costs 2 less (minimum 3). Each rival draws 1 card.</p>', flav: 'Coffee. Then lunch. Then the board.' },
    'restructuring': { name: 'Restructuring', cost: '3', fam: 'Network', accent: 'var(--politics)', noart: true,
      text: '<p><b>Action:</b> trash up to 2 cards from your hand.</p>', flav: 'We’re sunsetting some legacy programs.' },
    'lashon-hara': { name: 'Lashon Hara', cost: '5', fam: 'Network', accent: 'var(--politics)', noart: true,
      text: '<p><b>Action:</b> +1 Card. Choose a rival; they gain a Scandal.</p>', flav: 'I heard their CEO isn’t even a Zionist.' },
    'scope-creep': { name: 'Scope Creep', cost: '4', fam: 'Network', accent: 'var(--politics)', noart: true,
      text: '<p><b>Action:</b> +2 Cards. If a rival gained a Community Hero since the end of your last turn, gain a Community Hero.</p>',
      flav: 'We’re delighted to partner with this initiative we just found out about.' },
    'coalition-letter': { name: 'Coalition Letter', cost: '2', fam: 'Advocacy · alternate', accent: 'var(--teal)', noart: true,
      text: '<p><b>Response 2</b>.</p><p>No other use.</p>', flav: 'Signed by 400 organizations. Read by four.' },
    'op-ed': { name: 'Op-Ed', cost: '3', fam: 'Network · alternate', accent: 'var(--politics)', noart: true,
      text: '<p><b>Action:</b> +1 Card, +1 Action. Look at the top 3 Rot cards and put them back in any order.</p>', flav: 'Controls the narrative until Thursday.' },
    'emergency-gala': { name: 'Emergency Gala', cost: '5', fam: 'Network · alternate', accent: 'var(--politics)', noart: true,
      text: '<p><b>Action:</b> you may trash a Community Hero from your hand. If you do, gain a Program Grant into your hand.</p>', flav: 'Tonight we honour our honourees.' },
    'unity-initiative': { name: 'Unity Initiative', cost: '3', fam: 'Federation · alternate', accent: 'var(--steel)', restricted: true, noart: true,
      text: '<p><b>Funding 2</b>.</p><p>When you play it, the rival with the most Community Heroes draws 1 card (tie: nobody).</p>',
      flav: 'Unity is our strategic priority. Please see the attached logo guidelines.' },
    'tide-rises': { name: 'The Tide Rises', cost: '–', fam: 'Escalation · in the Macher pile', accent: '#5b6572', noart: true,
      text: '<p>When this becomes the top card of the Macher pile, place it beside the Rot deck. At the end of every round, flip one extra Rot card for each of these.</p><p>Then shuffle the Rot discards onto the top of the Rot deck.</p>',
      flav: 'The headlines got worse. The group chat got louder.' },

    'counter-rally': { type: 'crisis', name: 'Counter-Rally Called', domain: 'street', severity: 'Major', needs: [5, 6, 7], rot: 2, art: 'card-counter-rally',
      flav: 'Two counter-rallies were organized. Same park. Same time.' },

    'macher-tech-exit':        { type: 'macher', art: 1, name: 'The Tech Exit',                  domain: 'campus',    favor: 'Opens Doors',    flav: 'Wants to “disrupt” the community. Hasn’t said which part.' },
    'macher-retired-anchor':   { type: 'macher', art: 1, name: 'The Retired Anchor',             domain: 'media',     favor: 'Crisis PR',      flav: 'Off the air since 1998. Still recognized at the bakery.' },
    'macher-gala-cochair':     { type: 'macher', art: 1, name: 'The Gala Co-Chair',              domain: 'politics',  favor: 'Makes a Call',   flav: 'Has co-chaired every gala since 1991. Never the chair.' },
    'macher-grandparent':      { type: 'macher', art: 1, name: 'The Day-School Grandparent',     domain: 'education', favor: 'Opens Doors',    flav: 'Pays for the new wing. Picks the new principal.' },
    'macher-rally-bankroller': { type: 'macher', art: 1, name: 'The Rally Bankroller',           domain: 'street',    favor: 'Insider Access', flav: 'Pays for the buses. Picks the speakers.' },
    'macher-caterer':          { type: 'macher', art: 1, name: 'The Caterer Who Knows Everyone', domain: 'promenade', favor: 'Opens Doors',    flav: 'Has seen every seating chart in the city. Remembers them all.' },

    'macher-alumni-trustee':   { type: 'macher', name: 'The Alumni Trustee',             domain: 'campus',    favor: 'Crisis PR',      flav: 'Will fund the building if it’s named after his father.' },
    'macher-endowed-chair':    { type: 'macher', name: 'The Endowed Chair',              domain: 'campus',    favor: 'Makes a Call',   flav: 'Funds a professorship. Has opinions about who holds it.' },
    'macher-podcast-mogul':    { type: 'macher', name: 'The Podcast Mogul',              domain: 'media',     favor: 'Insider Access', flav: 'Two million downloads. Every episode is about him.' },
    'macher-oped-regular':     { type: 'macher', name: 'The Op-Ed Regular',              domain: 'media',     favor: 'Makes a Call',   flav: 'Knows every editor. Tells you which ones.' },
    'macher-developer':        { type: 'macher', name: 'The Real-Estate Developer',      domain: 'politics',  favor: 'Opens Doors',    flav: 'Knows the councillor. Owns the councillor’s building.' },
    'macher-lobbyist':         { type: 'macher', name: 'The Lobbyist Emeritus',          domain: 'politics',  favor: 'Insider Access', flav: 'Retired. Still takes every meeting.' },
    'macher-family-foundation':{ type: 'macher', name: 'The Legacy Family Foundation',   domain: 'education', favor: 'Crisis PR',      flav: 'Third generation. Fourth mission statement.' },
    'macher-scholarship-fund': { type: 'macher', name: 'The Scholarship Fund',           domain: 'education', favor: 'Makes a Call',   flav: 'Generous, with a forty-page application.' },
    'macher-security':         { type: 'macher', name: 'The Security Contractor',        domain: 'street',    favor: 'Makes a Call',   flav: 'Donates the guards. Invoices the rest.' },
    'macher-shul-president':   { type: 'macher', name: 'The Shul President',             domain: 'promenade', favor: 'Crisis PR',      flav: 'Re-elected unopposed. Again.' },
    'macher-snowbird':         { type: 'macher', name: 'The Snowbird',                   domain: 'promenade', favor: 'Insider Access', flav: 'In Boca from November to April. Reachable by fax.' },

    'mandate-politics':  { type: 'mandate', org: 'Council Watch',               domain: 'politics',  flav: 'We have a relationship with the minister’s office.' },
    'mandate-promenade': { type: 'mandate', org: 'Community Safety Collective', domain: 'promenade', flav: 'Lock the doors, then have the meeting.' },
    'mandate-campus':    { type: 'mandate', org: 'Students First Coalition', domain: 'campus',    flav: 'We’re the only ones who understand campus.' },
    'mandate-media':     { type: 'mandate', org: 'The Narrative Project',    domain: 'media',     flav: 'If it isn’t trending, did it happen?' },
    'mandate-street':    { type: 'mandate', org: 'Show Up Network',          domain: 'street',    flav: 'Statements are cheap. Buses are not.' },
    'mandate-education': { type: 'mandate', org: 'Curriculum Alliance',      domain: 'education', flav: 'It’s always about the curriculum.' }
  };

  function img(name, alt) { return '<img src="' + IMG + name + '.jpg" alt="' + (alt || '') + '" loading="lazy">'; }

  function cardHTML(key, full) {
    var c = CARDS[key];
    if (!c) return '';
    var d = c.domain && DOMAINS[c.domain];
    if (c.type === 'crisis') {
      return '<article class="gc t-crisis" style="--accent:' + d.color + '">' +
        '<div class="gc-head"><span class="gc-name">' + c.name + '</span></div>' +
        '<div class="gc-art">' + img(c.art, '') + '</div>' +
        '<div class="gc-fam">Crisis · ' + d.name + ' · ' + c.severity + '</div>' +
        '<div class="gc-text"><div class="gc-need">' +
          '<span>' + c.needs[0] + '<small>3 players</small></span>' +
          '<span class="on">' + c.needs[1] + '<small>4 players</small></span>' +
          '<span>' + c.needs[2] + '<small>5 players</small></span></div>' +
          '<p>Response needed. <b>If it fails:</b> ' + c.rot + ' Rot on ' + d.name + '.</p></div>' +
        '<p class="gc-flav">' + c.flav + '</p></article>';
    }
    if (c.type === 'macher') {
      return '<article class="gc t-macher" style="--accent:' + d.color + '">' +
        '<div class="gc-head"><span class="gc-cost">7</span><span class="gc-name">' + c.name + '</span></div>' +
        '<div class="gc-art' + (c.art ? '' : ' noimg') + '">' + (c.art ? img(key, '') : '<span class="icon" style="--i:var(--i-' + c.domain + ')"></span>') + '</div>' +
        '<div class="gc-fam">Macher · home: ' + d.name + '</div>' +
        '<div class="gc-text"><p><b>' + c.favor + ':</b> ' + FAVORS[c.favor] + '</p></div>' +
        '<p class="gc-flav">' + c.flav + '</p><span class="gc-kavod">Kavod 6</span></article>';
    }
    if (c.type === 'mandate') {
      return '<article class="gc t-mandate" style="--accent:' + d.color + '">' +
        '<div class="gc-head"><span class="gc-name">' + c.org + '</span></div>' +
        '<span class="icon gc-icon" style="--i:var(--i-' + c.domain + ')"></span>' +
        '<div class="gc-fam">Your Mandate: ' + d.name + '</div>' +
        '<div class="gc-text"><p>At game end, <b>+3 Kavod</b> if ' + d.name + ' has no Rot, or <b>−3</b> if it has 3.</p>' +
        '<p>When a Crisis targeting ' + d.name + ' fails, gain a Scandal even if you contributed.</p></div>' +
        '<p class="gc-flav">' + c.flav + '</p></article>';
    }
    return '<article class="gc' + (c.restricted ? ' restricted' : '') + '" style="--accent:' + c.accent + '">' +
      '<div class="gc-head"><span class="gc-cost">' + c.cost + '</span><span class="gc-name">' + c.name + '</span></div>' +
      (c.noart ? '' : '<div class="gc-art' + (c.whole ? ' whole" style="background:' + c.whole : '') + '">' + img(c.art, '') + '</div>') +
      '<div class="gc-fam">' + c.fam + '</div>' +
      '<div class="gc-text">' + c.text + (full && c.more ? c.more : '') + '</div>' +
      '<p class="gc-flav">' + c.flav + '</p>' +
      (c.kavod ? '<span class="gc-kavod">Kavod ' + c.kavod + '</span>' : '') + '</article>';
  }
  window.MACHER = { cards: CARDS, domains: DOMAINS, cardHTML: cardHTML };

  /* render every [data-card] placeholder */
  function renderCards(root) {
    (root || document).querySelectorAll('[data-card]').forEach(function (el) {
      if (el.dataset.done) return;
      var k = el.dataset.card;                     // the wrapper is display:contents; its --cw and --i reach the card
      el.innerHTML = k === 'back' ? '<article class="gc back"><span class="star"></span></article>' : cardHTML(k);
      el.dataset.done = '1';
    });
  }
  renderCards();

  /* nav + reveal */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('solid', window.scrollY > 40); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }
  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else { rvs.forEach(function (el) { el.classList.add('on'); }); }

  /* forms. With CONFIG.signupEndpoint empty nothing is sent anywhere; the form only confirms on screen. */
  function fieldName(el, i) {
    if (el.name) return el.name;
    var lab = el.closest('label');
    var t = (el.id || (lab && lab.childNodes[0] && lab.childNodes[0].textContent) || el.type || 'field' + i);
    return String(t).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'field' + i;
  }
  function wireForm(f) {
    if (f.dataset.wired) return; f.dataset.wired = '1';
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = f.querySelector('.form-msg'), hp = f.querySelector('.hp');
      if (hp && hp.value) return;                                   // honeypot
      var ok = f.dataset.ok || 'You’re on the list. Watch your inbox, and your group chat.';
      var fields = f.querySelectorAll('input:not(.hp),select,textarea');
      var done = function (text) {
        if (msg) msg.textContent = text;
        f.querySelectorAll('input,select,textarea,button').forEach(function (i) { i.disabled = true; });
      };
      if (!CONFIG.signupEndpoint) { done(ok); return; }
      var data = new FormData();
      data.append('form', f.dataset.form || f.id || location.pathname.split('/').pop() || 'index.html');
      fields.forEach(function (el, i) { if (el.type !== 'checkbox' || el.checked) data.append(fieldName(el, i), el.value); });
      if (f.dataset.extra) data.append('result', f.dataset.extra);
      if (msg) msg.textContent = 'Sending…';
      fetch(CONFIG.signupEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); done(ok); })
        .catch(function () { if (msg) msg.textContent = 'That didn’t send. Please try again in a minute.'; });
    });
  }
  document.querySelectorAll('form[data-signup]').forEach(wireForm);

  /* small-screen menu */
  var mb = document.querySelector('.menu-btn');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', open);
  });

  /* ---------- Play one Crisis (Rulebook 6.1, the worked example) ---------- */
  var app = document.getElementById('crisis-app');
  if (app) {
    var NEED = 6;
    var HAND = ['rapid-response', 'small-donor', 'small-donor', 'grant', 'scandal'];
    var TABLE = [
      { who: 'Dana', c: 'var(--campus)', gave: ['small-donor', 'small-donor'], r: 2 },
      { who: 'Marc', c: 'var(--media)',  gave: ['volunteer', 'scandal'],      r: 1 },
      { who: 'Avi',  c: 'var(--education)', gave: [],                          r: 0 }
    ];
    var handEl = app.querySelector('.hand'), tally = app.querySelector('.tally'), hint = app.querySelector('.hint');
    var go = app.querySelector('[data-reveal]'), before = app.querySelector('[data-before]'), after = app.querySelector('[data-after]');
    var picked = [];

    function draw() {
      handEl.innerHTML = HAND.map(function (k, i) {
        return '<button type="button" data-i="' + i + '" aria-pressed="' + (picked.indexOf(i) > -1) + '" aria-label="' + CARDS[k].name +
          (CARDS[k].restricted ? ' (Restricted)' : '') + '">' + cardHTML(k) + '</button>';
      }).join('');
      var kept = HAND.reduce(function (s, k, i) { return s + (picked.indexOf(i) > -1 ? 0 : CARDS[k].F); }, 0);
      tally.innerHTML = 'Committed: <em>' + picked.length + ' of 2</em> · Left for your own turn: <em>Funding ' + kept + '</em>';
    }
    handEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var i = +b.dataset.i, k = HAND[i], at = picked.indexOf(i);
      hint.textContent = '';
      if (CARDS[k].restricted) {
        b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
        hint.textContent = 'Restricted. The Federation’s money isn’t for that.'; return;
      }
      if (at > -1) picked.splice(at, 1);
      else if (picked.length < 2) picked.push(i);
      else { hint.textContent = 'Two cards at most. Take one back first.'; return; }
      draw();
      if (k === 'scandal' && picked.indexOf(i) > -1) hint.textContent = 'Legal. Face down, it looks like help.';
    });

    function minuteRow(who, c, keys, r) {
      return '<div class="minute" style="--c:' + c + '"><span class="who">' + who + '</span><span class="gave">' +
        (keys.length ? keys.map(cardHTML).join('') : '<span class="none">committed no cards</span>') +
        '</span><span class="r">' + r + '</span></div>';
    }
    go.addEventListener('click', function () {
      var mine = picked.map(function (i) { return HAND[i]; });
      var myR = mine.reduce(function (s, k) { return s + CARDS[k].R; }, 0);
      var total = 3 + myR, ok = total >= NEED;
      var solidarity = mine.indexOf('scandal') > -1;
      var kept = HAND.reduce(function (s, k, i) { return s + (picked.indexOf(i) > -1 ? 0 : CARDS[k].F); }, 0);
      var res;
      if (ok) res = { key: 'hero', card: 'hero', title: 'Community Hero',
        body: 'You gave your best card and one of your donors, and the Street held. You alone gave the most, so the credit is yours. You have ' + kept + ' Funding left for your own turn.',
        rule: 'Only the sole top contributor is credited. Ties earn nothing.' };
      else if (!mine.length) res = { key: 'free-rider', card: 'back', title: 'Free Rider',
        body: 'You kept everything: ' + kept + ' Funding for your own organisation. The Crisis failed. You gain a Scandal for giving nothing, and a second because the Street is your Mandate.',
        rule: 'Free-riding pays a card when the Crisis succeeds. This one didn’t.' };
      else if (myR === 0) res = { key: 'solidarity', card: 'scandal', title: 'Statement of Solidarity',
        body: 'Face down, your card looked like help. At the reveal it counted for nothing. The Crisis failed and you gain two Scandals: one for giving no Response, one because the Street is your Mandate.',
        rule: 'A card with no Response can be committed. Its only purpose is to be believed until the reveal.' };
      else res = { key: 'not-enough', card: 'mandate-street', title: 'Not Quite Enough',
        body: 'You gave ' + myR + '. The table needed ' + (NEED - 3) + ' from you. ' + (solidarity ? 'One of your two cards was a Scandal, and the Minutes show it. ' : '') +
          'The Crisis failed, and because the Street is your Mandate you gain a Scandal even though you contributed.',
        rule: 'When a Crisis in your Mandate fails, you gain a Scandal even if you contributed.' };

      after.innerHTML =
        '<p class="eyebrow">The Minutes</p><div class="minutes">' +
        TABLE.map(function (t) { return minuteRow(t.who, t.c, t.gave, t.r); }).join('') +
        minuteRow('You', 'var(--street)', mine, myR) + '</div>' +
        '<p class="verdict ' + (ok ? 'ok' : 'fail') + '">' + total + ' of ' + NEED + '. ' + (ok ? 'The Street holds.' : 'The Crisis fails.') + '</p>' +
        '<p>' + (ok
          ? 'Avi committed nothing, so he draws a card. Marc’s Scandal stays face up in his Minutes until the next Crisis.'
          : 'Two Rot go onto The Street. Avi gave nothing and gains a Scandal. Dana gave what she said she would. Marc promised “a real contribution”; one of his two cards was a Scandal.') + '</p>' +
        '<div class="result">' + (res.card === 'back' ? '<article class="gc back"><span class="star"></span></article>' : cardHTML(res.card)) +
          '<div><span class="eyebrow">Your result</span><h3>' + res.title + '</h3><p>' + res.body + '</p><p class="rule">' + res.rule + '</p></div></div>' +
        '<div class="share"><button class="btn teal" type="button" data-save>Save the picture</button>' +
          '<button class="btn ghost" type="button" data-copy>Copy a link</button><span class="form-msg" role="status" data-share-msg></span></div>' +
        '<form class="signup" data-signup data-form="play-one-crisis" data-extra="' + res.key + '" data-ok="Sent. Forward it to the person you were thinking of."><label for="res-email">Send me my result, and tell me when there’s a table near me</label>' +
          '<div class="row"><input id="res-email" type="email" required placeholder="you@example.com" autocomplete="email"><button class="btn teal" type="submit">Send it</button></div>' +
          '<input class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><span class="form-msg" role="status"></span>' +
          '<small class="small">No spam. Launch news and a few chances to weigh in.</small></form>' +
        '<div class="btn-row"><button class="btn ghost" type="button" data-again>Play it again</button></div>';
      before.hidden = true; after.hidden = false;
      wireForm(after.querySelector('form'));
      var smsg = after.querySelector('[data-share-msg]');
      after.querySelector('[data-save]').addEventListener('click', function () {
        resultPicture(res, total, ok, function (blob) {
          var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'macher-' + res.key + '.png';
          document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
          smsg.textContent = 'Saved. Send it to the group chat.';
        });
      });
      after.querySelector('[data-copy]').addEventListener('click', function () {
        var url = shareUrl(res.key);
        var said = function () { smsg.textContent = 'Link copied.'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(said, function () { smsg.textContent = url; });
        else smsg.textContent = url;
      });
      after.querySelector('[data-again]').addEventListener('click', function () {
        picked = []; hint.textContent = ''; draw(); after.hidden = true; before.hidden = false;
        app.scrollIntoView({ block: 'start' });
      });
      after.setAttribute('tabindex', '-1'); after.focus({ preventScroll: true });
    });
    draw();

    /* a visitor who arrives from a forwarded result sees what their friend got */
    var NAMES = { 'hero': 'Community Hero', 'free-rider': 'Free Rider', 'solidarity': 'a Statement of Solidarity', 'not-enough': 'Not Quite Enough' };
    var sent = (location.search.match(/[?&]r=([a-z-]+)/) || [])[1], banner = document.getElementById('sent-result');
    if (banner && NAMES[sent]) { banner.hidden = false; banner.querySelector('b').textContent = NAMES[sent]; }
  }

  function shareUrl(key) {
    var base = CONFIG.siteUrl || location.href.replace(/[^/]*([?#].*)?$/, '');
    return base + 'play.html?r=' + key;
  }

  /* The result as a picture to forward: 1080 x 1350, drawn in the browser, nothing uploaded. */
  function resultPicture(res, total, ok, cb) {
    var fonts = document.fonts && document.fonts.load
      ? Promise.all([document.fonts.load('120px Anton'), document.fonts.load('600 30px Oswald'), document.fonts.load('30px "Courier Prime"'), document.fonts.load('30px Inter')])
      : Promise.resolve();
    fonts.then(paintIt, paintIt);
    function paintIt() {
      var W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'), accent = ok ? '#1FA88C' : '#E2682B';
      x.fillStyle = '#141D29'; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(136,170,208,.07)'; x.lineWidth = 2;
      for (var g = 90; g < W; g += 90) { x.beginPath(); x.moveTo(g, 0); x.lineTo(g, H); x.stroke(); }
      for (g = 90; g < H; g += 90) { x.beginPath(); x.moveTo(0, g); x.lineTo(W, g); x.stroke(); }
      x.fillStyle = accent; x.fillRect(0, 0, W, 18);
      function star(cx, cy, size, col) {                       // the Fractured Star
        var k = size / 100, ox = cx - size / 2, oy = cy - size / 2;
        var P = function (px, py) { return [ox + px * k, oy + py * k]; };
        x.fillStyle = col;
        [[[50, 3], [91, 74], [9, 74]], [[50, 97], [9, 26], [91, 26]]].forEach(function (t) {
          x.beginPath(); t.forEach(function (p, i) { var q = P(p[0], p[1]); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); x.fill();
        });
        x.strokeStyle = '#141D29'; x.lineWidth = 5 * k; x.beginPath();
        [[70, 0], [55, 30], [63, 43], [43, 60], [51, 73], [34, 100]].forEach(function (p, i) { var q = P(p[0], p[1]); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); });
        x.stroke();
      }
      function wrap(text, left, top, maxW, lh) {
        var words = text.split(' '), line = '', y = top;
        words.forEach(function (w) {
          if (x.measureText(line + w).width > maxW && line) { x.fillText(line.trim(), left, y); line = ''; y += lh; }
          line += w + ' ';
        });
        x.fillText(line.trim(), left, y); return y + lh;
      }
      var L = 90, y;
      star(W - 250, 900, 430, '#1B2735');
      star(L + 34, 128, 68, '#88AAD0');
      x.textBaseline = 'alphabetic'; x.fillStyle = '#ECE7D9'; x.font = '66px Anton, Impact, sans-serif'; x.fillText('MACHER', L + 86, 152);
      x.fillStyle = '#88AAD0'; x.font = '600 30px Oswald, sans-serif';
      x.fillText('I  PLAYED  ONE  CRISIS.  THE  MINUTES  SAY:', L, 300);
      x.fillStyle = '#ECE7D9'; x.font = '150px Anton, Impact, sans-serif';
      y = wrap(res.title.toUpperCase(), L, 450, W - 2 * L, 150);
      x.fillStyle = accent; x.font = '600 40px Oswald, sans-serif';
      x.fillText((total + ' OF 6.  ' + (ok ? 'THE STREET HOLDS.' : 'THE CRISIS FAILS.')), L, y - 50);
      x.fillStyle = '#C7C1B2'; x.font = '34px "Courier Prime", "Courier New", monospace';
      y = wrap('“' + res.rule + '”', L, y + 40, W - 2 * L, 46);
      x.fillStyle = '#1B2735'; x.fillRect(0, H - 250, W, 250);
      x.fillStyle = '#ECE7D9'; x.font = '600 36px Oswald, sans-serif'; x.fillText('UNITED WE STAND. DIVIDED WE FUNDRAISE.', L, H - 160);
      x.fillStyle = '#A6B2C0'; x.font = '30px Inter, sans-serif';
      x.fillText('A card game about community politics. Play the same Crisis:', L, H - 106);
      x.fillStyle = '#2BB8BE'; x.fillText(shareUrl(res.key).replace(/^https?:\/\//, ''), L, H - 60);
      c.toBlob(cb, 'image/png');
    }
  }

  /* ---------- The card gallery (cards.html) ---------- */
  var gal = document.getElementById('gallery');
  if (gal) {
    var machers = Object.keys(CARDS).filter(function (k) { return CARDS[k].type === 'macher'; })
      .sort(function (a, b) { return ORDER.indexOf(CARDS[a].domain) - ORDER.indexOf(CARDS[b].domain); });
    var GROUPS = [
      { id: 'start', h: 'Your starting deck', p: 'Seven Small Donors and three Volunteers. Everything else you build as you play.', keys: ['small-donor', 'volunteer'] },
      { id: 'earned', h: 'Earned and inflicted', p: 'Never bought. A Community Hero goes to the one player who gave the most to a Crisis that succeeded. A Scandal goes to whoever gave nothing to one that failed.', keys: ['hero', 'scandal'] },
      { id: 'federation', h: 'The Federation', p: 'The only cards worth two or more Funding. All of them are Restricted: they can never be given to a Crisis.', keys: ['grant', 'flagship', 'umbrella'] },
      { id: 'legacy', h: 'The Legacy row', p: 'One card for each way to win. Each is worth nothing if you also took the opposite path.', keys: ['named-wing', 'nachshon', 'kingmaker'] },
      { id: 'opportunity', h: 'Opportunities', p: 'Seven piles in every game. These seven are the set for your first games.', keys: ['organizer', 'rapid-response', 'different-priority', 'take-the-meeting', 'restructuring', 'lashon-hara', 'scope-creep'] },
      { id: 'alternates', h: 'Alternates', p: 'Swap one in for an Opportunity pile after your first games. Unity Initiative replaces the Program Grant pile.', keys: ['coalition-letter', 'op-ed', 'emergency-gala', 'unity-initiative'] },
      { id: 'machers', h: 'The Machers', p: 'Seventeen big donors. Each costs 7 Funding, or 5 if their home Domain has no Rot, and is worth 6 Kavod. Each does one favour on the way in.', keys: machers },
      { id: 'mandates', h: 'Mandates', p: 'One is dealt to each player, face up: the part of the city that is yours to look after.', keys: ['mandate-campus', 'mandate-media', 'mandate-politics', 'mandate-street', 'mandate-promenade', 'mandate-education'] },
      { id: 'crises', h: 'Crises', p: 'Eighteen, in three tiers. One is shown. The others join this page as the Council clears them.', keys: ['counter-rally', 'back', 'back', 'back'] },
      { id: 'escalation', h: 'Escalation', p: 'Three of these are shuffled into the Macher pile, so the threat grows as the donors start to go.', keys: ['tide-rises'] }
    ];
    var count = 0;
    gal.innerHTML = GROUPS.map(function (g) {
      count += g.keys.filter(function (k) { return k !== 'back'; }).length;
      return '<section class="gal-group" id="' + g.id + '"><h2>' + g.h + '</h2><p class="lede">' + g.p + '</p><div class="cardrow">' +
        g.keys.map(function (k) { return k === 'back' ? '<article class="gc back"><span class="star"></span></article>' : cardHTML(k, true); }).join('') +
        '</div></section>';
    }).join('');
    var toc = document.getElementById('gallery-toc');
    if (toc) toc.innerHTML = GROUPS.map(function (g) { return '<a href="#' + g.id + '">' + g.h + '</a>'; }).join('');
    var n = document.getElementById('gallery-count'); if (n) n.textContent = count;
  }

  /* A Macher whose portrait is still a stand-in shows the icon of their home Domain instead. */
  if (window.fetch && document.querySelector('.gc.t-macher')) {
    fetch(IMG + 'manifest.json').then(function (r) { return r.json(); }).then(function (m) {
      document.querySelectorAll('.gc.t-macher .gc-art img').forEach(function (im) {
        var key = im.getAttribute('src').replace(/^.*\//, '').replace(/\.jpg$/, '');
        if (!m[key] || m[key].source !== 'placeholder' || !CARDS[key]) return;
        im.parentNode.classList.add('noimg');
        im.parentNode.innerHTML = '<span class="icon" style="--i:var(--i-' + CARDS[key].domain + ')"></span>';
      });
    }).catch(function () {});
  }

  /* ---------- The debrief, one question at a time (debrief.html) ---------- */
  var deb = document.getElementById('debrief-app');
  if (deb) {
    var qs = deb.querySelectorAll('.dq'), at = 0, dots = deb.querySelector('.dq-dots');
    var show = function (i) {
      at = Math.max(0, Math.min(qs.length - 1, i));
      qs.forEach(function (q, j) { q.hidden = j !== at; });
      dots.innerHTML = Array.prototype.map.call(qs, function (_, j) { return '<i class="' + (j === at ? 'on' : '') + '"></i>'; }).join('');
      deb.querySelector('[data-prev]').disabled = at === 0;
      deb.querySelector('[data-next]').disabled = at === qs.length - 1;
    };
    deb.classList.add('stepped');
    deb.querySelector('[data-prev]').addEventListener('click', function () { show(at - 1); });
    deb.querySelector('[data-next]').addEventListener('click', function () { show(at + 1); });
    deb.querySelector('[data-all]').addEventListener('click', function (e) {
      var all = deb.classList.toggle('all'); e.currentTarget.textContent = all ? 'One at a time' : 'Show all six';
      qs.forEach(function (q, j) { q.hidden = !all && j !== at; });
    });
    show(0);
    var clock = deb.querySelector('.dq-clock'), tb = deb.querySelector('[data-timer]'), left = 600, tick = null;
    var paintClock = function () { clock.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); clock.classList.toggle('over', left === 0); };
    tb.addEventListener('click', function () {
      if (tick) { clearInterval(tick); tick = null; tb.textContent = left ? 'Resume' : 'Start ten minutes'; if (!left) { left = 600; paintClock(); } return; }
      if (!left) left = 600;
      tb.textContent = 'Pause';
      tick = setInterval(function () { left--; paintClock(); if (left <= 0) { clearInterval(tick); tick = null; tb.textContent = 'Start ten minutes'; } }, 1000);
    });
    paintClock();
  }

  /* ---------- The city: Rot and Outbreaks (Rulebook 7) ---------- */
  var city = document.getElementById('city');
  if (city) {
    var P = 4, rot, fled;
    var log = document.getElementById('city-log'), row = document.getElementById('aliyah');
    function paint(burst) {
      city.innerHTML = ORDER.map(function (k) {
        var d = DOMAINS[k], cubes = '';
        for (var i = 0; i < rot[k]; i++) cubes += '<span class="cube"></span>';
        return '<button class="dom' + (burst && burst.indexOf(k) > -1 ? ' burst' : '') + '" style="--c:' + d.color + '" data-d="' + k + '" aria-label="Add Rot to ' + d.name + '. It has ' + rot[k] + '.">' +
          img('domain-' + k, '') +
          '<span><span class="nm"><span class="icon" style="--i:var(--i-' + k + ')"></span>' + d.name + '</span><span class="ch">' + d.note + '</span></span>' +
          '<span class="cubes">' + cubes + '</span></button>';
      }).join('');
      var s = 'Aliyah row ';
      for (var j = 0; j < P; j++) s += '<i class="' + (j < fled ? 'gone' : '') + '"></i>';
      row.innerHTML = s;
    }
    function reset() { rot = { campus: 1, media: 1, politics: 0, street: 1, promenade: 0, education: 0 }; fled = 0;
      log.className = 'city-log'; log.textContent = 'Setup: one Rot each on Campus, Media and The Street. Tap a Domain to add more.'; paint(); }
    city.addEventListener('click', function (e) {
      var b = e.target.closest('.dom'); if (!b || fled >= P) return;
      var out = [];
      (function add(k) {                     // one Rot event: each Domain can Outbreak once
        if (rot[k] < 3) { rot[k]++; return; }
        if (out.indexOf(k) > -1) return;
        out.push(k); DOMAINS[k].adj.forEach(add);
      })(b.dataset.d);
      if (out.length) {
        fled++;
        var names = out.map(function (k) { return DOMAINS[k].name; }).join(', then ');
        log.textContent = 'Outbreak in ' + names + '. It spreads to the neighbours, and one Macher leaves for the Aliyah row.';
        if (fled >= P) { log.className = 'city-log lost'; log.textContent = 'Four Machers have left a table of four. The game ends at once, and nobody wins.'; }
      } else log.textContent = DOMAINS[b.dataset.d].name + ' now has ' + rot[b.dataset.d] + ' Rot. A fourth would be an Outbreak.';
      paint(out);
    });
    document.getElementById('city-reset').addEventListener('click', reset);
    reset();
  }
})();
