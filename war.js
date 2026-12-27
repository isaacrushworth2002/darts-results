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

// players.js has photos of other players, so a new Adam needs only a name and a nickname
function photoOf(name) {
  if (!name || typeof PHOTOS === 'undefined') return '';
  var wanted = normalise(name);
  var key = Object.keys(PHOTOS).find(function (k) { return normalise(k) === wanted; });
  return key ? PHOTOS[key] : '';
}

ADAMS.forEach(function (adam) {
  adam.image = adam.image || photoOf(adam.name);
  adam.profile = adam.profile || [];
});

function findAdam(name) {
  return name && ADAMS.concat(BOSS).find(function (a) { return normalise(a.name) === normalise(name); });
}

function display(name) {
  var adam = findAdam(name);
  return adam ? adam.nickname : name;
}

var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Session starts and playing order come from Wikipedia, so times follow by themselves.
// KEPT BY HAND: sessions that start at a different time from the one in Wikipedia's tables.
var STARTS = {
  '2 January 2027 evening': '19:30',
  '3 January 2027 evening': '20:00'
};

// KEPT BY HAND: published Round 3 match slots (UK time), from Sky Sport Germany's schedule
// https://sport.sky.de/mehr-sportarten/artikel/darts-wm-spielplan-teilnehmer-live-uebertragung-und-ticker/12763936/34969
// A slot applies only to these two players on this date. Anything not listed is estimated.
var SLOTS = [
  ['27 December 2026', 'Martin Schindler', 'Krzysztof Ratajski', '19:15'],
  ['27 December 2026', 'Beau Greaves', 'Jack Drayton', '20:45'],
  ['27 December 2026', 'Luke Littler', 'Scott Williams', '22:15'],
  ['28 December 2026', 'Alan Soutar', 'Niko Springer', '12:45'],
  ['28 December 2026', 'Archie Self', 'Andrew Gilding', '14:15'],
  ['28 December 2026', 'Justin Hood', 'Gary Anderson', '15:45'],
  ['28 December 2026', 'Ross Smith', 'Niels Zonneveld', '19:15'],
  ['28 December 2026', 'Luke Humphries', 'Ritchie Edhouse', '20:45'],
  ['28 December 2026', 'Gian van Veen', 'Daryl Gurney', '22:15'],
  ['29 December 2026', 'Cam Crabtree', 'Man Lok Leung', '12:45'],
  ['29 December 2026', 'Max Hopp', 'Dave Chisnall', '14:15'],
  ['29 December 2026', 'Stephen Bunting', 'Raymond van Barneveld', '15:45'],
  ['29 December 2026', 'Michael van Gerwen', 'Ryan Joyce', '19:15']
];
// published slots put the first match this many minutes after the session starts
var FIRST_MATCH = 15;

function slot(date, m) {
  var found = m.p1 && m.p2 && SLOTS.find(function (s) {
    var pair = [normalise(s[1]), normalise(s[2])];
    return s[0] === date && pair.indexOf(normalise(m.p1)) >= 0 && pair.indexOf(normalise(m.p2)) >= 0;
  });
  return found && found[3];
}

// the UK clock time of a match, always approximate as matches run back to back
function kickOff(m) {
  var d = m.day.match(/(\d+) (\w+) (\d{4})/);
  if (!d || !m.session) return null;
  var date = d[1] + ' ' + d[2] + ' ' + d[3], published = slot(date, m);
  var t = (published || STARTS[date + ' ' + m.session[0]] || m.session[1]).split(':');
  var mins = t[0] * 60 + Number(t[1]), known = published || typeof m.after === 'number';
  if (!published && known) mins = Math.round((mins + FIRST_MATCH + m.after) / 15) * 15;
  var h = Math.floor(mins / 60), min = mins % 60;
  var clock = (h % 12 || 12) + (min ? '.' + (min < 10 ? '0' : '') + min : '') + (h < 12 ? 'am' : 'pm');
  // UK time is GMT for the whole tournament, so this holds in any viewer's timezone
  return { at: Date.UTC(d[3], MONTHS.indexOf(d[2]), d[1]) + mins * 6e4, text: (known ? 'about ' : 'from ') + clock };
}

// never offers a time that has passed as if the match were still to come
function schedule(m) {
  var d = m.day.match(/(\d+) (\w+) (\d{4})/);
  if (!d) return 'Date TBC';
  var day = Date.UTC(d[3], MONTHS.indexOf(d[2]), d[1]), now = Date.now();
  var label = new Date(day).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }) + ' ' + d[1] + ' ' + d[2].slice(0, 3);
  if (m.session) {
    var start = kickOff(m);
    if (now < start.at) return label + ', ' + start.text;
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

// the next unplayed match with an Adam or the boss in it, and how to announce it.
// It stays put until its result arrives, however late that is.
function nextUp(matches, now) {
  var due = matches.filter(function (m) { return !m.score && (findAdam(m.p1) || findAdam(m.p2)); }).map(function (m) {
    var d = m.day.match(/(\d+) (\w+) (\d{4})/), start = kickOff(m);
    return { m: m, start: start, at: start ? start.at : d ? Date.UTC(d[3], MONTHS.indexOf(d[2]), d[1], 23, 59) : Infinity };
  }).sort(function (a, b) { return a.at - b.at; })[0];
  if (!due) return null;
  var m = due.m, i = findAdam(m.p1) ? 0 : 1;
  var next = { label: 'Next up', who: display(i ? m.p2 : m.p1) + ' v ' + opponent(m, i, matches) };
  if (!due.start) {
    next.when = schedule(m);
    return next;
  }
  // UK time is GMT throughout, so whole days since 1970 are UK days
  var days = Math.floor(due.at / 864e5) - Math.floor(now / 864e5);
  var day = days === 0 ? 'today' : days === 1 ? 'tomorrow' : days === -1 ? 'yesterday' :
    new Date(due.at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  next.when = day + ' ' + due.start.text;
  var wait = Math.ceil((due.at - now) / 6e4);
  if (wait <= 0) {
    // well past any match length, so it has surely finished and only the result is missing
    next.label = wait < -180 ? 'Awaiting result' : 'Due on now';
    next.on = true;
  } else if (wait < 1440 && due.start.text.indexOf('about') === 0) {
    next.count = 'in about ' + (wait >= 60 ? Math.floor(wait / 60) + 'h ' : '') + wait % 60 + 'm';
  }
  return next;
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

// the match in which the two meet, if it is certain to be the next one for both of them
function nextMeeting(a, b, matches) {
  var x = position(a, matches), y = position(b, matches);
  if (!x || !y) return null;
  var k = x.k + (x.m.score ? 1 : 0);
  if (k !== y.k + (y.m.score ? 1 : 0) || k >= ROUNDS.length) return null;
  var slot = x.m.slot >> (k - x.k);
  if (slot !== y.m.slot >> (k - y.k)) return null;
  var match = matches.find(function (m) { return m.round === ROUNDS[k][0] && m.slot === slot; });
  return { when: match ? schedule(match) : '' };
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
  var next = squad.findIndex(function (s) { return s.meet; });
  if (next >= 0) return ['Boss fight: ' + ADAMS[next].nickname + ' v The Final Boss. ' + squad[next].meet.when, 'bad'];
  return ['The most important event in sporting history'];
}

// everyone's state, the boss last, and the headline that follows from them
function warStates(matches) {
  var states = ADAMS.concat(BOSS).map(function (a) { return standing(a, matches); });
  var boss = states[states.length - 1];
  states.slice(0, -1).forEach(function (state, i) {
    if (!state.out && !state.champion && !boss.out && !boss.champion) state.meet = nextMeeting(ADAMS[i], BOSS, matches);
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
