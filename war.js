// Who is in, who is out and what comes next, shared by the site and the prototypes.
// Needs snapshot.js, parse.js and adams.js first.
var API = 'https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content%7Ctimestamp&rvslots=main' +
  '&titles=2027_PDC_World_Darts_Championship&format=json&formatversion=2&origin=*';
// id, column heading, name of a single match
var ROUNDS = [['1', 'Round 1', 'Round 1'], ['2', 'Round 2', 'Round 2'], ['3', 'Round 3', 'Round 3'], ['4', 'Round 4', 'Round 4'],
  ['QF', 'Quarter-finals', 'Quarter-final'], ['SF', 'Semi-finals', 'Semi-final'], ['F', 'Final', 'Final']];
function el(tag, text, className) {
  var node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function when(iso) {
  return new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London' }) + ' UK time';
}

function played(list) {
  return list.filter(function (m) { return m.score; }).length;
}

function normalise(name) {
  return name.replace(/\s*\([^)]*\)$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function findAdam(name) {
  return name && ADAMS.concat(BOSS).find(function (a) { return normalise(a.name) === normalise(name); });
}

function display(name) {
  var adam = findAdam(name);
  return adam ? adam.nickname : name;
}

// a session start from the article, such as ['evening', '19:00']; GMT is UK time during the event
function sessionText(session) {
  var t = session[1].split(':'), h = Number(t[0]);
  return session[0] + ' session from ' + (h % 12 || 12) + (t[1] === '00' ? '' : ':' + t[1]) + (h < 12 ? 'am' : 'pm');
}

var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// never offers a time that has passed as if the match were still to come
function schedule(m) {
  var d = m.day.match(/(\d+) (\w+) (\d{4})/);
  if (!d) return 'Date TBC';
  var day = Date.UTC(d[3], MONTHS.indexOf(d[2]), d[1]), now = Date.now();
  var label = new Date(day).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }) + ' ' + d[1] + ' ' + d[2].slice(0, 3);
  if (m.session) {
    var t = m.session[1].split(':');
    if (now < day + (t[0] * 60 + Number(t[1])) * 6e4) return label + ', ' + sessionText(m.session);
    return now < day + 864e5 ? (m.session[0] === 'evening' ? 'Tonight' : 'Today') + ', no result yet' : 'Awaiting result';
  }
  return now < day + 864e5 ? (m.date.indexOf(' to ') < 0 ? label : m.date) + ', time TBC' : 'Awaiting result';
}

// the opponent, or the two who are still playing for that place
function opponent(m, i, matches) {
  var name = i ? m.p1 : m.p2;
  if (name) return display(name);
  var k = ROUNDS.findIndex(function (r) { return r[0] === m.round; });
  var feeder = k && matches.find(function (f) { return f.round === ROUNDS[k - 1][0] && f.slot === m.slot * 2 + 1 - i; });
  return feeder && feeder.p1 && feeder.p2 ? display(feeder.p1) + ' or ' + display(feeder.p2) : 'TBC';
}

// where the Adam or the boss is up to: their latest match in the draw
function position(person, matches) {
  var theirs = matches.filter(function (m) { return findAdam(m.p1) === person || findAdam(m.p2) === person; });
  var m = theirs[theirs.length - 1];
  if (!m) return null;
  var k = ROUNDS.findIndex(function (r) { return r[0] === m.round; });
  return { m: m, i: findAdam(m.p1) === person ? 0 : 1, k: k };
}

function standing(adam, matches) {
  var at = position(adam, matches);
  if (!at) return { line: 'Not in the draw', sub: '' };
  var m = at.m, i = at.i;
  var round = ROUNDS[at.k][2];
  if (!m.score) return { line: round + ' v ' + opponent(m, i, matches), sub: schedule(m) };
  var result = m.score[i] + '-' + m.score[1 - i];
  if (m.score[i] < m.score[1 - i]) {
    var by = findAdam(i ? m.p1 : m.p2);
    return { out: true, by: by && by.nickname, line: 'Beaten ' + result + ' by ' + opponent(m, i, matches), sub: round };
  }
  if (m.round === 'F') return { champion: true, line: 'World champion', sub: result + ' against ' + opponent(m, i, matches) };
  return { line: 'Won ' + round + ' ' + result, sub: 'Next match TBC' };
}

// the first round in which the two could be drawn into the same match, from their places in the bracket
function meeting(a, b, matches) {
  var x = position(a, matches), y = position(b, matches);
  if (!x || !y) return null;
  for (var k = Math.max(x.k, y.k); k < ROUNDS.length; k++) {
    var slot = x.m.slot >> (k - x.k);
    if (slot !== y.m.slot >> (k - y.k)) continue;
    // certain only if this is the next match for both of them
    var next = k === x.k + (x.m.score ? 1 : 0) && k === y.k + (y.m.score ? 1 : 0);
    var match = matches.find(function (m) { return m.round === ROUNDS[k][0] && m.slot === slot; });
    return { next: next, round: ROUNDS[k][2], when: match ? schedule(match) : '' };
  }
  return null;
}

// the headline: what the results so far mean for the war
function verdict(states) {
  var boss = states[states.length - 1], squad = states.slice(0, -1);
  var winner = squad.findIndex(function (s) { return s.champion; });
  var alive = squad.filter(function (s) { return !s.out; }).length;
  if (winner >= 0) return [ADAMS[winner].nickname + ' is champion of the world. Bow down.'];
  if (boss.champion) return ['Game over. The Final Boss takes it all.', 'bad'];
  if (boss.out && boss.by) return [boss.by + ' has slain the Final Boss'];
  if (!alive) return [boss.out ? 'Squad wiped out. Boss down too. Total carnage.' : 'Squad wiped out. The Boss still stands.', 'bad'];
  if (boss.out) return ['The Boss has fallen, and not to an Adam. The crown is up for grabs.'];
  var next = squad.findIndex(function (s) { return s.meet && s.meet.next; });
  if (next >= 0) return ['Boss fight: ' + ADAMS[next].nickname + ' v The Final Boss. ' + squad[next].meet.when, 'bad'];
  return ['The most important event in sporting history'];
}

// everyone's state, the boss last, and the headline that follows from them
function warStates(matches) {
  var states = ADAMS.concat(BOSS).map(function (a) { return standing(a, matches); });
  var boss = states[states.length - 1];
  states.slice(0, -1).forEach(function (state, i) {
    if (!state.out && !state.champion && !boss.out && !boss.champion) state.meet = meeting(ADAMS[i], BOSS, matches);
  });
  return { states: states, headline: verdict(states) };
}

// the live article's matches, refused if the page layout has changed or it has been blanked
function fetchResults() {
  return fetch(API, { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      var rev = data.query.pages[0].revisions[0];
      var matches = parseMatches(rev.slots.main.content);
      if (matches.length !== SNAPSHOT.matches.length || played(matches) < played(SNAPSHOT.matches)) {
        throw new Error('unexpected page content');
      }
      return { updated: rev.timestamp, matches: matches };
    });
}
