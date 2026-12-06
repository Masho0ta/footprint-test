(function () {
'use strict';
/* =========================================================
   1. DATA (edit copy here only)
   Scenario: { id, short, frame, q, opts[] }
   Option:   { t: answer text, w: risk weight 0-3,
               c: 'critical' | 'caution' | 'safe',
               h: reaction headline, b: what the stranger learned and why,
               f: remediation (one concrete action) }
   Max weight per scenario is 3. Option order is shuffled per session.
   ========================================================= */
const SCENARIOS = [
 { id:'photos', short:'Photos', frame:'habit',
   q:'Think about the photos you post publicly. How often do they show where you live or spend your days?',
   opts:[
   {t:'Often: my street, building or regular cafe is visible',w:3,c:'critical',h:'A routine appears',b:'Repeated backgrounds let the stranger work out your street and the places you visit every week.',f:'Turn off location for the camera (iPhone: Settings > Privacy > Location Services > Camera > Never; Android: Camera > Settings > Location tags). Post from a place only after you have left.'},
   {t:'Sometimes, and I rarely check my location settings',w:2,c:'caution',h:'Hidden coordinates',b:'Many photos carry location data, so one file can place you on a map within metres.',f:'Share photos with location removed: on iPhone tap Options > Location off before sending; on Android use the share sheet "Remove location data".'},
   {t:'Only to a private circle I have reviewed',w:0,c:'safe',h:'A small, known audience',b:'If only people you approved can see the photos, a leak from them is unlikely.',f:'Review the circle from time to time and remove people you no longer know.'},
   {t:'I do not post photos publicly',w:0,c:'safe',h:'Little to find',b:'Without photos, the stranger has to look elsewhere.',f:'Keep it, and also check photos where friends tag you.'}]},
 { id:'live', short:'Live location', frame:'habit',
   q:'Do you share your geolocation with people in messenger chats or apps? For example, the "Friends" feature in 2GIS lets chosen people see where you are on a map in real time.',
   opts:[
   {t:'It is on with many contacts or apps, most of the time',w:3,c:'critical',h:'A moving dot',b:'A live location shows when you are home, at work or away, and which way you go.',f:'Open the Friends section in 2GIS, Google Maps > Location sharing, Find My, Snapchat and Telegram, and stop sharing with everyone you do not need.'},
   {t:'I share with a few close people until I turn it off',w:2,c:'caution',h:'Permanent sharing',b:'If one of those accounts or phones is hacked, your location leaks with it.',f:'Choose time-limited sharing, for example "for 1 hour", instead of "until I turn it off".'},
   {t:'Only for short, planned moments',w:0,c:'safe',h:'Controlled',b:'Short sharing leaves no pattern to follow.',f:'Keep using timers and review your sharing list every few months.'},
   {t:'I do not use this feature',w:0,c:'safe',h:'Nothing to track',b:'With sharing off, nobody can see where you are in real time.',f:'Keep it that way, and check Settings > Location to see which apps could share your location without you noticing.'}]},
 { id:'travel', short:'Travel', frame:'hypothetical',
   q:'You are about to travel. Which of these are you most likely to post before you arrive home?',
   opts:[
   {t:'A photo of my ticket or boarding pass',w:3,c:'critical',h:'The booking code is readable',b:'A surname and a 6-character booking code are often enough to open "Manage booking": a stranger can cancel or change the flight or your seat, change your contact details, and see data such as your passport and frequent flyer numbers.',f:'Delete the post. Before sharing any ticket, cover your name, the booking code and the whole barcode or QR code. If a ticket was public, ask the airline to change your booking reference and contact details.'},
   {t:'A photo from the airport or station, live',w:2,c:'caution',h:'Your home is empty',b:'A live post tells the stranger that you are away and for roughly how long.',f:'Post travel photos after you return, or share them only with a Close Friends list.'},
   {t:'Nothing until I am back',w:0,c:'safe',h:'No timing signal',b:'There is nothing to show when you are away.',f:'Keep posting after the trip, and avoid showing house keys or your door in those photos.'}]},
 { id:'voice', short:'Voice and video', frame:'habit',
   q:'How often do you post your voice or your face speaking, in public videos, stories or voice messages in open chats?',
   opts:[
   {t:'Often, and the audience is public',w:3,c:'critical',h:'A voice to copy',b:'A short clip can be enough for some tools to imitate your voice in a fake call to your family.',f:'Make stories Close Friends only, and agree a family code word to check any urgent voice message that asks for money.'},
   {t:'Sometimes, to a limited audience',w:1,c:'caution',h:'Limited, not private',b:'Anyone who can watch can screen-record the clip. If a stranger is among your followers, they keep a copy you cannot delete, and it can be reposted or used to imitate your voice.',f:'Remove followers you do not know, switch to Close Friends or a private account, and delete old clips. Assume that any clip someone has seen may already be saved.'},
   {t:'Rarely or never',w:0,c:'safe',h:'Little to copy',b:'There is little material to imitate you with.',f:'Keep the code-word habit with family anyway.'}]},
 { id:'username', short:'Username reuse', frame:'stranger view',
   q:'Many people use one username on every app, for example @anna_ivanova on Instagram, Telegram and a game. A stranger searches your main username. What do they find?',
   opts:[
   {t:'The same username on most of my accounts, like @anna_ivanova everywhere',w:3,c:'critical',h:'One thread, one profile',b:'One username lets a stranger link your photos, hobbies, friends and places from different apps into a single profile.',f:'Give each sensitive account its own username, and remove links between your accounts in their profile settings.'},
   {t:'The same base with small changes, like anna_ivanova and anna.ivanova_',w:1,c:'caution',h:'Easy to guess',b:'Small variations are simple to guess once the stranger finds the first account.',f:'Keep public and private accounts under clearly different names, and do not link them in bios.'},
   {t:'A different username on each app, with nothing in common',w:0,c:'safe',h:'No link to follow',b:'The stranger finds separate profiles that do not point to each other.',f:'Search your usernames once a year to check that nothing new connects them.'}]},
 { id:'oldposts', short:'Old posts', frame:'recall',
   q:'Think about older posts. Did you ever notice something you missed when publishing, such as a house key, a card, a ticket code or a document?',
   opts:[
   {t:'Yes, and the post is still online',w:3,c:'critical',h:'Still readable',b:'A sharp photo can be enough to copy a key, and zoom can reveal card or document numbers.',f:'Delete the post, then act on what it showed: replace a lock if a key was visible, or ask the bank or issuer to block or reissue a card or document.'},
   {t:'Yes, but I blurred or covered it',w:2,c:'caution',h:'Blur is not deletion',b:'Blurred areas can sometimes be reconstructed, and the original may be saved elsewhere.',f:'Delete the post and the original upload, and republish a version you have cropped so the item is not in the image at all.'},
   {t:'I checked my old posts and found nothing',w:0,c:'safe',h:'Already clean',b:'Nothing sensitive turned up in the archive.',f:'Repeat the check once a year: scroll your profile and search your downloaded archive for photos of keys, cards and tickets.'},
   {t:'I do not post such things',w:0,c:'safe',h:'Nothing to miss',b:'Items that never appear in a photo cannot be copied or read later.',f:'Keep it, and glance at the background before posting: keys, cards and papers are easy to miss.'}]},
 { id:'callerid', short:'Caller-ID apps', frame:'habit',
   q:'Do you use an app that shows who is calling or lets you look up unknown numbers, such as Getcontact?',
   opts:[
   {t:'Yes, and I allowed access to my contacts',w:3,c:'critical',h:'Your address book is uploaded',b:'The app takes the names, numbers and notes of everyone in your contacts, including relatives, colleagues and doctors, without their consent. Tags other people saved can show your surname, workplace or address to anyone who knows your number.',f:'Uninstall the app (for example Getcontact), remove its Contacts permission in system settings, and request deletion of your data in its privacy settings.'},
   {t:'Yes, but without contacts access',w:2,c:'caution',h:'Others still tag you',b:'Even without your contacts, tags saved by other users stay in the database. Scammers check them before calling, and knowing what colleagues call you helps them pose as a bank employee or police officer.',f:'Opt out of the app\'s public directory and use the phone\'s built-in spam filter instead.'},
   {t:'No, I use the built-in spam filter or ignore unknown calls',w:0,c:'safe',h:'Nothing uploaded',b:'No third party receives your contacts.',f:'Keep it, and turn on "Silence unknown callers" if your phone offers it.'},
   {t:'No, I do not use it',w:0,c:'safe',h:'Nothing uploaded',b:'No third party holds your contacts or the tags about you.',f:'Keep it that way, and ask friends who use such apps not to give them access to their contacts.'}]},
 { id:'bots', short:'Telegram bots', frame:'habit',
   q:'Have you ever used a Telegram bot to look up a person, a phone number or a car?',
   opts:[
   {t:'Yes, several times',w:3,c:'critical',h:'You end up in the database',b:'The bot records your Telegram ID and nickname, sometimes asks for your phone number "for verification", and may send a "report" as a file such as .apk or .exe that hides a virus stealing passwords from banks, social networks and crypto wallets.',f:'Do not open files from such bots; delete the chats and block the bots. If you opened one, scan the device, change banking and social passwords from a clean device and turn on two-factor.'},
   {t:'Once, out of curiosity',w:2,c:'caution',h:'One query is enough',b:'Even one request records your Telegram ID and nickname for the bot owner, and a "report" file can carry malware.',f:'Delete the chat, block the bot, never open files it sent, and set Telegram Settings > Privacy > Phone Number to "Nobody".'},
   {t:'No, I do not trust them',w:0,c:'safe',h:'No trace',b:'You left nothing with them.',f:'Keep Telegram phone number visibility on "Nobody".'}]},
 { id:'ai', short:'AI for documents', frame:'hypothetical',
   q:'You need to fill out a document or write a letter or an official request. What information would you give an AI assistant?',
   opts:[
   {t:'The full text, with my name, ID number and address',w:3,c:'critical',h:'Kept and possibly read',b:'Many services keep chats and may train on them by default. Moderators and reviewers can read some dialogues, which are not always fully anonymized, and in rare failures a fragment of your data may appear in an answer to another user.',f:'In the data settings turn off the option that uses your chats to improve the model. Use a temporary chat for forms, replace names, numbers and addresses with placeholders, and delete old chats and shared links.'},
   {t:'The text, after I swap names and numbers for placeholders',w:0,c:'safe',h:'Structure without identity',b:'The assistant sees the shape of the form, not who you are.',f:'Also switch off model improvement and use a temporary chat, then type the real details into the form yourself after copying the answer.'},
   {t:'A general description, without the document itself',w:1,c:'caution',h:'Details add up',b:'General questions reveal little, but details from several chats can add up.',f:'Use temporary chat so the conversation is not saved, and write "Person A" and "City B" instead of real details.'},
   {t:'I would not share any information with an AI assistant',w:0,c:'safe',h:'Nothing to leak',b:'What you never type cannot be stored, reviewed or leaked from a chat history.',f:'For form help, use the institution\'s official guide or help desk, and keep the same habit for photos and scans of documents.'},
   {t:'I use a Telegram bot or a third-party site that gives access to a chatbot',w:3,c:'critical',h:'A middleman reads it first',b:'Your messages pass through servers of unknown owners, who can read them, collect a user base or resell the information.',f:'Use the official app or website of the AI service, and never send documents or personal details through unofficial bots or aggregator sites.'}]},
 { id:'accounts', short:'Passwords and 2FA', frame:'habit',
   q:'Imagine one site you use leaks its passwords. How protected are your other accounts?',
   opts:[
   {t:'A unique password for every account, plus two-factor',w:0,c:'safe',h:'The leak stays local',b:'A leaked password opens only that one site, and the second factor protects it further.',f:'Keep it. Store the passwords in a password manager, and prefer an authenticator app or a passkey to SMS codes.'},
   {t:'One password for everything, plus two-factor',w:2,c:'caution',h:'Warning: still dangerous, even with two-factor',b:'One leaked password reaches every site. Two-factor helps, but codes can be phished or intercepted, and whoever takes over your email can reset the rest.',f:'Do not rely on two-factor alone. Switch to unique passwords from a password manager (Bitwarden, 1Password or your phone\'s built-in one), and use an authenticator app or passkeys instead of SMS codes.'},
   {t:'A few passwords, with two-factor',w:1,c:'caution',h:'Some doors share a key',b:'A leak from one site gives attackers a password to try on every other site where you reused it, and accounts without two-factor stay open.',f:'Use a password manager to generate a unique password for each site, and turn on two-factor on every account that offers it.'},
   {t:'One password for everything, and no two-factor',w:3,c:'critical',h:'One leak, every account',b:'When one site leaks the password, attackers try it everywhere automatically. With no second factor all your accounts are open, including email, which resets the rest.',f:'Change your email password first and turn on two-factor there. Then set up a password manager and replace the reused password one account at a time.'},
   {t:'I keep my passwords in notes or messages to myself',w:3,c:'critical',h:'Danger: every password in one open place',b:'Notes and chats are not a password vault. Anyone who gets into that account or phone reads all your passwords at once, with no second lock.',f:'Move them into a password manager today, delete the notes and old messages, and turn on two-factor on your email first.'}]}
];
const MAX = SCENARIOS.reduce((s, sc) => s + Math.max(...sc.opts.map(o => o.w)), 0);
const TIERS = [
 [0.2, 'Hard to profile', 'The stranger finds little and has to guess.'],
 [0.45, 'Partly visible', 'Some habits connect into a picture, but gaps remain.'],
 [0.7, 'Easy to profile', 'Several habits together tell the stranger a lot.'],
 [1.01, 'Wide open', 'The stranger can build a detailed file about you.']
];
const PROX = ['Still far away', 'Starting to notice patterns', 'Building a picture', 'Knows enough to act'];
const LABEL = { critical: 'Critical', caution: 'Caution', safe: 'Safe' };
/* Transient copy (stranger's voice). Edit freely; one line is picked per scenario so it varies.
   none = answer with weight 0, minor = weight 1, watch = on arriving at a new scenario.
   Evidence-card headlines reuse each option's own headline (h). */
const TRANSIENT = {
  none:  ['Nothing useful here. Moving on.', 'A closed door. I will look elsewhere.', 'Nothing I can use. Next.'],
  minor: ['A small detail. I will come back to it.', 'Minor, but I wrote it down.', 'Not much yet. I noted it.'],
  watch: ['Still watching.', 'I am still here.', 'Taking my time.']
};
// Severity icons: static trusted SVG paths (never user input).
const ICONS = {
  critical: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v5M12 18v.01"/>',
  caution: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
};
const TOAST_MS = 2600, CARD_MS = 2200;

/* =========================================================
   2. STATE (single source of truth; memory only)
   ========================================================= */
const state = { i: 0, answers: {}, order: {}, cued: {}, navSeen: {} };
let lastObs = 0; // last counter value shown (to detect an increment)
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
function resetState() {
  state.i = 0; state.answers = {}; state.order = {}; state.cued = {}; state.navSeen = {}; lastObs = 0;
  SCENARIOS.forEach(sc => { // shuffle once per session so the safe option is not always in the same place
    const a = sc.opts.map((_, k) => k);
    for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
    state.order[sc.id] = a;
  });
}
// Derived values: computed on demand, never stored.
const chosen = sc => state.answers[sc.id] == null ? null : sc.opts[state.answers[sc.id]];
const risk = () => SCENARIOS.reduce((s, sc) => s + (chosen(sc) ? chosen(sc).w : 0), 0);
const norm = () => risk() / MAX;
const tier = () => TIERS.find(t => norm() < t[0]);
const proxText = () => PROX[Math.min(3, Math.floor(norm() * 4))];

/* =========================================================
   3. RENDERING
   ========================================================= */
const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const views = ['landing', 'quiz', 'results'];
function show(name, focusSel) {
  views.forEach(v => { $('#' + v).hidden = v !== name; });
  window.scrollTo(0, 0);
  if (focusSel) $(focusSel).focus();
}

// Typewriter: one timer, always cancellable, skippable, off for reduced motion.
const typing = { timer: null, node: null, text: '' };
function stopTyping(complete) {
  if (typing.timer) { clearInterval(typing.timer); typing.timer = null; }
  if (complete && typing.node) typing.node.textContent = typing.text;
}
function typeInto(node, text) {
  stopTyping(false);
  typing.node = node; typing.text = text;
  if (reduced.matches) { node.textContent = text; return; }
  node.textContent = '';
  let n = 0;
  typing.timer = setInterval(() => {
    n++; node.textContent = text.slice(0, n);
    if (n >= text.length) { clearInterval(typing.timer); typing.timer = null; }
  }, 16);
}

// Stranger colour: neutral grey > yellow > coral as risk rises (linear mix between stops).
const STOPS = [[189,189,189],[248,201,68],[240,88,55]];
function riskColor(t) {
  const s = t * 2, k = Math.min(1, Math.floor(s)), u = s - k, a = STOPS[k], b = STOPS[k + 1];
  return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',') + ')';
}
function renderProximity() {
  // Dynamic values via CSS custom properties (documented exception to "no inline styles"):
  // --p position, --c colour, --pd pulse period (faster when riskier), --g glow size.
  const t = norm(), tr = $('.track').style;
  tr.setProperty('--p', t.toFixed(3)); tr.setProperty('--c', riskColor(t));
  tr.setProperty('--pd', (3 - 2 * t).toFixed(2) + 's'); tr.setProperty('--g', Math.round(2 + 12 * t) + 'px');
  $('#prox-cap').textContent = 'Stranger: ' + proxText();
}
function renderReaction(sc) {
  const box = $('#reaction'); box.textContent = '';
  const o = chosen(sc); if (!o) return;
  const p = el('div', 'reaction ' + o.c);
  p.append(el('p', 'tag', LABEL[o.c]), el('strong', null, o.h), el('p', null, o.b));
  box.append(p);
}
function renderQuiz() {
  const sc = SCENARIOS[state.i], n = SCENARIOS.length;
  $('#progress-text').textContent = 'Scenario ' + (state.i + 1) + ' of ' + n;
  const bar = $('#progress'); bar.setAttribute('aria-valuenow', state.i + 1); bar.firstElementChild.style.width = ((state.i + 1) / n * 100) + '%';
  $('#q-full').textContent = sc.q;
  if (chosen(sc)) { stopTyping(false); $('#q-type').textContent = sc.q; } else typeInto($('#q-type'), sc.q);
  const box = $('#options'); box.textContent = '';
  state.order[sc.id].forEach(k => {
    const lab = el('label', 'opt'), inp = el('input'); inp.type = 'radio'; inp.name = 'opt'; inp.value = k;
    inp.checked = state.answers[sc.id] === k;
    lab.append(inp, el('span', null, sc.opts[k].t)); box.append(lab);
  });
  renderReaction(sc); renderProximity(); renderCounter();
  $('#back').disabled = state.i === 0;
  $('#next').disabled = !chosen(sc);
  $('#next').textContent = state.i === n - 1 ? 'See results' : 'Next';
}
// Soft fade-and-slide. Cancelling the running animation first makes fast clicking safe.
let stageAnim = null;
function transition(dir) {
  if (stageAnim) stageAnim.cancel();
  const st = $('#stage'); if (reduced.matches || !st.animate) return;
  stageAnim = st.animate([{ opacity: 0, transform: 'translateX(' + dir * 24 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
  stageAnim.onfinish = () => { stageAnim = null; };
}
// Exposure counter: fast ease-out count-up; the real value sits in a hidden span for screen readers.
let counterRaf = 0;
function countTo(target) {
  cancelAnimationFrame(counterRaf);
  const out = $('#score-anim'), end = target + '%'; $('#score').textContent = end;
  if (reduced.matches || target === 0) { out.textContent = end; return; }
  const t0 = performance.now();
  const step = now => { const p = Math.min(1, (now - t0) / 1300); out.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + '%'; if (p < 1) counterRaf = requestAnimationFrame(step); };
  counterRaf = requestAnimationFrame(step);
}
function renderResults() {
  const rows = SCENARIOS.map(sc => ({ sc, o: chosen(sc) }));
  countTo(Math.round(norm() * 100));
  const f = $('#folder'); f.replaceWith(f.cloneNode(true)); // re-insert so the draw animation replays
  const t = tier(); $('#tier').textContent = t[1]; $('#tier-sub').textContent = t[2];
  const learned = $('#learned'); learned.textContent = '';
  const seen = rows.filter(r => r.o.w > 0);
  if (!seen.length) learned.append(el('li', 'line', 'Very little. Nothing in your answers gave the stranger a lead.'));
  seen.forEach((r, k) => { const li = el('li', 'line', r.o.b); li.style.setProperty('--d', (1.2 + k * 0.45) + 's'); learned.append(li); }); // line-by-line reveal after the folder draws
  const fixes = $('#fixes'); fixes.textContent = '';
  [['now', 'critical', 'Act now'], ['improve', 'caution', 'Worth improving'], ['good', 'safe', 'Already good']].forEach(([cls, c, title]) => {
    const list = rows.filter(r => r.o.c === c); if (!list.length) return;
    const g = el('div', 'group ' + cls); g.append(el('h4', null, title));
    list.forEach(r => { const f = el('div', 'fix'); f.append(el('p', 'said', r.sc.short + ': ' + r.o.t), el('p', null, r.o.f)); g.append(f); });
    fixes.append(g);
  });
}

/* =========================================================
   3b. TRANSIENT FEEDBACK
   Rules: one element at a time; evidence card (weight 2+) beats toast;
   fires only when an answer is given (not when a step is viewed again);
   all timers cancelled on navigation; nothing covers options, navigation or reaction panel.
   ========================================================= */
const T = { timer: null };
const cuesOn = () => $('#cues').checked; // browsers cannot read the device mute switch, so this toggle stands in for it
const pick = (list, i) => list[i % list.length];
function clearTransient() { clearTimeout(T.timer); T.timer = null; $('#toast').hidden = true; $('#card').hidden = true; }
let audio = null;
function cue(vibrateMs) { // short vibration (where supported) and a very quiet tick
  try { if (navigator.vibrate) navigator.vibrate(vibrateMs); } catch (e) { /* ignore */ }
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = 520; g.gain.value = 0.02; o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + 0.07);
  } catch (e) { /* audio not available: fine */ }
}
function showToast(text) {
  if (!cuesOn() || !$('#card').hidden) return; // lowest priority: yields to the card
  const t = $('#toast'); t.textContent = text; t.hidden = false; cue(10);
  T.timer = setTimeout(clearTransient, TOAST_MS);
}
function showCard(o) {
  if (!cuesOn()) return;
  const q = $('#q-text').getBoundingClientRect(), hud = $('.hud').getBoundingClientRect();
  const c = $('#card'); c.hidden = false; const h = c.offsetHeight;
  const top = Math.max(q.top, hud.bottom), bottom = Math.min(q.bottom, window.innerHeight);
  // Preferred spot: over the question text. If the reader has scrolled it away, use the lower part of the sticky
  // header instead, so the card is never skipped (the header holds no answers, navigation or reaction panel).
  const onQuestion = bottom - top >= h;
  const y = onQuestion ? top + (bottom - top - h) / 2 : Math.max(0, hud.bottom - h - 8);
  $('#toast').hidden = true;
  c.className = 'evidence ' + (o.w >= 3 ? 'critical' : 'caution');
  c.style.top = y + 'px'; // dynamic position (documented inline style)
  $('#card-ico').innerHTML = ICONS[o.w >= 3 ? 'critical' : 'caution'];
  $('#card-head').textContent = o.h; cue(o.w >= 3 ? [40, 30, 40] : 25);
  T.timer = setTimeout(clearTransient, CARD_MS);
}
function onAnswer(sc, k) {
  clearTransient();
  if (state.cued[sc.id] === k) return; // same answer again: nothing new to react to
  state.cued[sc.id] = k;
  const o = sc.opts[k], n = state.i;
  if (o.w >= 2) showCard(o); // card has priority and suppresses the toast for this step
  else showToast(pick(o.w === 1 ? TRANSIENT.minor : TRANSIENT.none, n));
}
function onArrive(sc, busy) { // "still watching": first visit only, and only if nothing else was on screen
  if (state.navSeen[sc.id]) return;
  state.navSeen[sc.id] = true;
  if (!busy && state.answers[sc.id] == null) showToast(pick(TRANSIENT.watch, state.i));
}
// Observation counter: derived from answers (weight 1 or higher), so Back and changed answers stay consistent.
function renderCounter() {
  const n = SCENARIOS.filter(sc => chosen(sc) && chosen(sc).w >= 1).length, b = $('#obs-n');
  b.textContent = n;
  if (n > lastObs && !reduced.matches && b.animate) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: 320 });
  lastObs = n;
}

/* =========================================================
   4. EVENTS (no auto-advance; Next only when answered)
   ========================================================= */
function go(i) {
  const dir = i > state.i ? 1 : -1; stopTyping(true);
  const busy = T.timer !== null; // a transient from the step we leave is still on screen
  clearTransient(); state.i = i; renderQuiz(); transition(dir); onArrive(SCENARIOS[i], busy);
}
$('#start').addEventListener('click', () => { resetState(); show('quiz'); renderQuiz(); onArrive(SCENARIOS[0], false); });
$('#options').addEventListener('change', e => {
  const sc = SCENARIOS[state.i]; state.answers[sc.id] = Number(e.target.value);
  stopTyping(true); renderReaction(sc); renderProximity(); renderCounter(); $('#next').disabled = false;
  onAnswer(sc, Number(e.target.value));
});
$('#q-text').addEventListener('click', () => stopTyping(true)); // skip typewriter
$('#back').addEventListener('click', () => { if (state.i > 0) go(state.i - 1); });
$('#next').addEventListener('click', () => {
  if (state.i < SCENARIOS.length - 1) go(state.i + 1);
  else { stopTyping(true); clearTransient(); renderResults(); show('results', '#r-title'); }
});
$('#restart').addEventListener('click', () => {
  stopTyping(false); clearTransient(); cancelAnimationFrame(counterRaf); if (stageAnim) stageAnim.cancel(); resetState();
  ['#options', '#reaction', '#q-type', '#q-full', '#learned', '#fixes'].forEach(s => { $(s).textContent = ''; });
  show('landing', '#title');
});
resetState();
})();