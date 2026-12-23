// Shared by the prototypes: live data, the reveal card and a slice of the bracket.
// Needs snapshot.js, parse.js, adams.js and war.js first.
var BASE = '../../';

function reveal() {
  var card = el('div', '', 'card'), anchor = null, timer;
  card.id = 'popover';
  card.hidden = true;
  card.setAttribute('role', 'dialog');
  document.body.append(card);

  function close() {
    clearTimeout(timer);
    if (anchor) anchor.setAttribute('aria-expanded', 'false');
    anchor = null;
    card.hidden = true;
  }
  function soon(e) {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer);
    timer = setTimeout(close, 250);
  }
  function place() {
    if (!anchor) return;
    var a = anchor.getBoundingClientRect(), width = document.documentElement.clientWidth, height = innerHeight;
    var w = card.offsetWidth, h = card.offsetHeight;
    var x = a.right + 10 + w <= width - 8 ? a.right + 10 : a.left - w - 10;
    var y = Math.min(a.top, height - h - 8);
    if (width < 700 || x < 8) {
      x = (width - w) / 2;
      y = a.top + a.height / 2 > height / 2 ? 8 : height - h - 8;
    }
    card.style.left = x + 'px';
    card.style.top = Math.max(8, y) + 'px';
  }
  function show(button, adam) {
    clearTimeout(timer);
    if (anchor === button) return;
    close();
    anchor = button;
    button.setAttribute('aria-expanded', 'true');
    var img = el('img', '', 'photo'), text = el('div');
    img.src = BASE + adam.image;
    img.alt = adam.nickname;
    text.append(el('h2', adam.nickname));
    adam.profile.forEach(function (line) { text.append(el('p', line)); });
    card.replaceChildren(img, text);
    card.classList.toggle('boss', adam === BOSS);
    card.classList.add('fighter');
    card.hidden = false;
    img.addEventListener('load', place);
    place();
  }

  card.addEventListener('pointerenter', function () { clearTimeout(timer); });
  card.addEventListener('pointerleave', soon);
  card.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  document.addEventListener('pointerdown', function (e) {
    if (anchor && !anchor.contains(e.target) && !card.contains(e.target)) close();
  });
  addEventListener('scroll', function (e) { if (e.target !== card) place(); }, true);
  addEventListener('resize', place);

  return {
    close: close,
    wire: function (button, adam) {
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(button, adam); });
      button.addEventListener('pointerleave', soon);
      button.addEventListener('focus', function () { show(button, adam); });
      button.addEventListener('click', function () { show(button, adam); });
      button.addEventListener('blur', function (e) {
        if (e.relatedTarget && !card.contains(e.relatedTarget)) close();
      });
    }
  };
}

var REVEAL = reveal();

// a squad member or the boss, with their state and what is next
function tile(person) {
  var adam = person.adam, state = person.state;
  var button = el('button', '', 'tile' + (adam === BOSS ? ' boss' : '') + (state.out ? ' out' : '') + (state.champion ? ' champion' : ''));
  var portrait = el('span', '', 'portrait'), img = el('img');
  img.src = BASE + adam.image;
  img.alt = '';
  portrait.append(img);
  if (adam === BOSS && !state.out && !state.champion) portrait.append(el('span', '', 'lock'));
  if (state.out) portrait.append(el('span', adam === BOSS && state.by ? 'Slain' : 'K.O.', 'stamp'));
  if (state.champion) portrait.append(el('span', 'Champion', 'stamp'));
  button.append(portrait, el('span', adam.nickname, 'name'), el('span', state.line, 'line'), el('span', state.sub, 'line sub'));
  if (state.meet) {
    button.append(el('span', state.meet.next ? 'BOSS FIGHT NEXT' : 'Earliest boss fight: ' + state.meet.round, 'line route'));
  }
  REVEAL.wire(button, adam);
  return button;
}

// three rounds of the section of the draw with most of the squad still in it
function slice(matches) {
  var current = matches.find(function (m) { return !m.score; });
  var k = current ? ROUNDS.findIndex(function (r) { return r[0] === current.round; }) : 4;
  var first = Math.min(k, 4), last = first + 2;
  function inRound(round, section) {
    var size = 1 << (last - round);
    return matches.filter(function (m) {
      return m.round === ROUNDS[round][0] && m.slot >= section * size && m.slot < (section + 1) * size;
    });
  }
  function featured(section) {
    return inRound(first, section).reduce(function (n, m) { return n + !!findAdam(m.p1) + !!findAdam(m.p2); }, 0);
  }
  var sections = matches.filter(function (m) { return m.round === ROUNDS[last][0]; }).length, best = 0;
  for (var s = 1; s < sections; s++) if (featured(s) > featured(best)) best = s;

  var box = el('div', '', 'sample');
  for (var round = first; round <= last; round++) {
    var col = el('div', '', 'col');
    col.append(el('h3', ROUNDS[round][1]));
    var list = el('div', '', 'cells');
    inRound(round, best).forEach(function (m) {
      var cell = el('div', '', 'cell'), match = el('div', '', 'bm');
      [m.p1, m.p2].forEach(function (name, i) {
        var adam = findAdam(name), won = m.score && m.score[i] > m.score[1 - i];
        var row = el('div', '', 'bp' + (adam ? ' marked' : '') + (adam === BOSS ? ' boss' : '') +
          (won ? ' won' : '') + (m.score && !won ? ' lost' : ''));
        if (adam) {
          var button = el('button', adam.nickname, 'who');
          REVEAL.wire(button, adam);
          row.append(button);
        } else {
          row.append(el('span', name || 'TBC', 'who'));
        }
        row.append(el('b', m.score ? String(m.score[i]) : ''));
        match.append(row);
      });
      cell.append(match);
      list.append(cell);
    });
    col.append(list);
    box.append(col);
  }
  return box;
}

// calls render with the saved results at once, then with the live ones every five minutes
function follow(render) {
  var shown = SNAPSHOT, live = false, last = '';

  function draw(note) {
    var war = warStates(shown.matches);
    var people = ADAMS.concat(BOSS).map(function (a, i) { return { adam: a, state: war.states[i] }; });
    var squad = people.slice(0, -1);
    var model = {
      matches: shown.matches,
      updated: shown.updated,
      headline: war.headline[0],
      bad: !!war.headline[1],
      squad: squad,
      alive: squad.filter(function (p) { return !p.state.out; }),
      out: squad.filter(function (p) { return p.state.out; }),
      boss: people[people.length - 1],
      note: note
    };
    // only rebuild when something changed, so a refresh does not disturb the reader
    var key = JSON.stringify([war, shown.matches, note]);
    if (key === last) return;
    last = key;
    REVEAL.close();
    render(model);
  }
  function refresh() {
    fetchResults()
      .then(function (data) {
        shown = data;
        live = true;
        draw('');
      })
      .catch(function (err) {
        console.warn(err);
        draw((live ? 'Could not refresh. Results' : 'Showing saved results') + ' from ' + when(shown.updated) + ', may be out of date.');
      });
  }

  draw('');
  refresh();
  setInterval(refresh, 5 * 60 * 1000);
  // match times pass even when no new data arrives
  setInterval(function () { draw(live ? '' : 'Showing saved results from ' + when(shown.updated) + ', may be out of date.'); }, 60 * 1000);
}
