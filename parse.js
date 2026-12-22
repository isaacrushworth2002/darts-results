// Turns the schedule section of the Wikipedia article's wikitext into a list of matches.
(function (root) {
  var SETS_TO_WIN = { '1': 3, '2': 3, '3': 4, '4': 4, QF: 5, SF: 6, F: 7 };

  function parseMatches(wikitext) {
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
      var round = null;
      day.split('{{hidden end')[0].split(/\n\|[-}+]/).forEach(function (row) {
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
        matches.push({ n: number, round: round, date: date ? date.trim() : '', p1: p1, p2: p2, score: score });
      });
    });
    return matches;
  }

  if (typeof module !== 'undefined') module.exports = parseMatches;
  else root.parseMatches = parseMatches;
})(this);
