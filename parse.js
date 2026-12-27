// Reads the Wikipedia article's wikitext. Results and dates come from the schedule section,
// bracket positions from the draw section.
(function (root) {
  var SETS_TO_WIN = { '1': 3, '2': 3, '3': 4, '4': 4, QF: 5, SF: 6, F: 7 };

  // minutes between published match slots: best of 5 sets 60, best of 7 90, best of 9 and 11 120
  var MINUTES = { '1': 60, '2': 60, '3': 90, '4': 90, QF: 120, SF: 120, F: 0 };

  function parseSchedule(wikitext) {
    var start = wikitext.search(/^==\s*Schedule\s*==/m);
    var end = wikitext.search(/^==\s*Draw\s*==/m);
    if (start < 0 || end < start) return [];

    var text = wikitext.slice(start, end)
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<ref[^>]*\/>/g, '')
      .replace(/<ref[\s\S]*?<\/ref>/g, '')
      .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1');

    var matches = [];
    text.split('{{hidden begin').slice(1).forEach(function (day) {
      var date = (day.match(/\|title=\s*([^}|\n]+)/) || [])[1];
      var round = null, session = null, after = 0;
      day.split('{{hidden end')[0].split(/\n\|[-}+]/).forEach(function (row) {
        // a table's caption gives the session and its start time for the rows under it
        if (row.indexOf('{|') >= 0) { session = null; after = 0; }
        var caption = row.match(/(afternoon|evening) session \((\d\d?:\d\d) GMT\)/i);
        if (caption) session = [caption[1].toLowerCase(), caption[2]];

        var templates = [];
        var flat = row.replace(/\{\{[^{}]*\}\}/g, function (t) {
          return '\u0001' + (templates.push(t.slice(2, -2).split('|')) - 1) + '\u0001';
        });
        var first = flat.search(/^\|\s*'''\d+'''/m);
        if (first < 0) return;
        var cells = flat.slice(first + 1).split(/\|\||\n\|/).map(function (c) {
          return c.replace(/^[^|\u0001]*(?:style|rowspan|colspan|align)\s*=[^|\u0001]*\|/, '').replace(/'''/g, '').trim();
        });
        var number = Number(cells.shift());
        if (SETS_TO_WIN.hasOwnProperty(cells[0])) round = cells.shift();
        if (!round) return;

        function template(cell) {
          var m = cell.match(/\u0001(\d+)\u0001/);
          return m ? templates[m[1]] : null;
        }
        function player(cell) {
          var t = template(cell);
          return t && /^PDCFlag$/i.test(t[0].trim()) ? (t[1] || '').trim() : '';
        }

        var p1 = player(cells[0] || '');
        var p2 = player(cells[2] || '');
        var t = template(cells[1] || '');
        var score = null;
        if (t && /^dart score$/i.test(t[0].trim()) && /^\s*\d+\s*$/.test(t[1]) && /^\s*\d+\s*$/.test(t[2])) {
          var a = Number(t[1]), b = Number(t[2]), target = SETS_TO_WIN[round];
          // anything short of a completed match (e.g. a live score) is not a result
          if (p1 && p2 && Math.max(a, b) === target && Math.min(a, b) < target) score = [a, b];
        }
        matches.push({ n: number, round: round, date: date ? date.trim() : '', session: session, p1: p1, p2: p2, score: score, after: after });
        // rows are listed in playing order
        after += MINUTES[round];
      });
    });
    return matches;
  }

  var ROUNDS = ['1', '2', '3', '4', 'QF', 'SF', 'F'];

  function key(name) {
    return name.replace(/\s*\([^)]*\)$/, '').replace(/\u0142/g, 'l').replace(/\u0141/g, 'L')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u2019/g, "'").toLowerCase();
  }

  // The article sometimes uses a longer or shorter first name, such as Robert for Rob.
  function lineOf(home, name) {
    var wanted = key(name);
    if (home.has(wanted)) return home.get(wanted);
    var parts = wanted.split(' ');
    var close = Array.from(home.keys()).filter(function (other) {
      var o = other.split(' ');
      return o.slice(1).join(' ') === parts.slice(1).join(' ') && (o[0].indexOf(parts[0]) === 0 || parts[0].indexOf(o[0]) === 0);
    });
    return close.length === 1 ? home.get(close[0]) : undefined;
  }

  // Team names from one bracket template, as {round, slot, name} with both numbers from zero.
  function teams(block) {
    var out = [], re = /\|\s*RD(\d)-team(\d+)\s*=\s*\{\{PDCFlag\|([^{}]*)\}\}/g, m;
    while ((m = re.exec(block))) {
      var params = m[3].split('|');
      var name = params[0].indexOf('=') < 0 ? params[0] : '';
      if (!name) name = (m[3].match(/(?:^|\|)\s*(?:txt|name)\s*=\s*([^|]*)/) || [])[1] || '';
      if (name.trim()) out.push({ round: Number(m[1]) - 1, slot: Number(m[2]) - 1, name: name.trim() });
    }
    return out;
  }

  // Maps each player to their first round line, 0 (top left) to 127 (bottom right).
  function parseDraw(wikitext) {
    var start = wikitext.search(/^==\s*Draw\s*==/m);
    if (start < 0) throw new Error('no draw');
    var text = wikitext.slice(start).replace(/^==\s*Draw\s*==/, '').split(/^==(?!=)/m)[0]
      .replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/g, '').replace(/<ref[\s\S]*?<\/ref>/g, '');
    var sections = text.split(/\{\{#invoke:bracket\|16TeamBracket/i).slice(1);
    var finals = text.split(/\{\{8TeamBracket/i)[1];
    if (sections.length !== 8 || !finals) throw new Error('unexpected draw layout');

    var home = new Map(), later = [];
    sections.forEach(function (block, s) {
      teams(block.split(/^=/m)[0]).forEach(function (t) {
        if (t.round === 0) home.set(key(t.name), s * 16 + t.slot);
        else later.push({ round: t.round, slot: s * (16 >> t.round) + t.slot, name: t.name });
      });
    });
    teams(finals.split(/^=/m)[0]).forEach(function (t) {
      later.push({ round: t.round + 4, slot: t.slot, name: t.name });
    });
    if (home.size !== 128 || new Set(home.values()).size !== 128) throw new Error('incomplete draw');
    later.forEach(function (t) {
      if (lineOf(home, t.name) >> t.round !== t.slot) throw new Error('draw is inconsistent: ' + t.name);
    });
    return home;
  }

  function shortDate(date) {
    var m = date.match(/(\d+) (\w{3})/);
    return m ? m[1] + ' ' + m[2] : '';
  }

  function range(first, last) {
    var a = shortDate(first), b = shortDate(last);
    if (a === b) return a;
    return (a.split(' ')[1] === b.split(' ')[1] ? a.split(' ')[0] : a) + ' to ' + b;
  }

  function winner(match) {
    return match.score ? (match.score[0] > match.score[1] ? match.p1 : match.p2) : '';
  }

  // Returns all 127 matches, by round then top to bottom. Throws rather than guess a position.
  function parseMatches(wikitext) {
    var home = parseDraw(wikitext);
    var schedule = parseSchedule(wikitext);
    var rounds = ROUNDS.map(function (round, k) {
      var rows = schedule.filter(function (m) { return m.round === round; });
      var dates = rows.map(function (m) { return m.date; });
      // when the whole round is in one session, its time is known before the pairings are
      var shared = rows.every(function (m) { return m.date === dates[0] && String(m.session) === String(rows[0].session); }) && rows[0];
      if (dates.length !== 64 >> k) throw new Error('unexpected schedule for round ' + round);
      return dates.map(function (_, slot) {
        return {
          round: round, slot: slot, date: range(dates[0], dates[dates.length - 1]),
          day: dates[dates.length - 1], session: shared ? shared.session : null, p1: '', p2: '', score: null,
          // where it falls in the session is unknown until its players are listed, unless it is the only match
          after: rows.length === 1 ? 0 : null
        };
      });
    });

    ROUNDS.forEach(function (round, k) {
      if (k) {
        rounds[k].forEach(function (match, slot) {
          match.p1 = winner(rounds[k - 1][slot * 2]);
          match.p2 = winner(rounds[k - 1][slot * 2 + 1]);
        });
      }
      schedule.filter(function (m) { return m.round === round && (m.p1 || m.p2); }).forEach(function (m) {
        var sides = ['', ''], slot, swapped = false;
        [m.p1, m.p2].forEach(function (name, i) {
          if (!name) return;
          var line = lineOf(home, name);
          if (line === undefined) throw new Error('not in the draw: ' + name);
          var side = (line >> k) & 1;
          if ((slot !== undefined && slot !== line >> (k + 1)) || sides[side]) throw new Error('pairing does not fit the draw: ' + name);
          slot = line >> (k + 1);
          sides[side] = name;
          swapped = side !== i;
        });
        var match = rounds[k][slot];
        if (match.filled) throw new Error('two matches in one bracket position');
        ['p1', 'p2'].forEach(function (p, i) {
          if (match[p] && sides[i] && lineOf(home, match[p]) !== lineOf(home, sides[i])) throw new Error('winner mismatch: ' + sides[i]);
          match[p] = match[p] || sides[i];
        });
        match.filled = true;
        match.date = shortDate(m.date);
        match.day = m.date;
        match.session = m.session;
        match.after = m.after;
        match.score = m.score && (swapped ? [m.score[1], m.score[0]] : m.score);
      });
    });

    return [].concat.apply([], rounds).map(function (m) {
      delete m.filled;
      return m;
    });
  }

  if (typeof module !== 'undefined') module.exports = parseMatches;
  else root.parseMatches = parseMatches;
})(this);
