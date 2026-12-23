/* Paliers — moteur pur. Franchir huit paliers de combinaisons. */
(function (root, f) { var x = f(); if (typeof module !== "undefined" && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function nom(G, p) { return G.seats[p].name.replace(/[<&]/g, ''); }
  function marque(G, g, bas, but) { G.R.phase = 'over'; G.R.gain = g; G.rounds.push(g.slice()); G.totals = G.totals.map(function (t, p) { return t + g[p]; }); }
  /* carte = couleur * 100 + valeur * 2 + exemplaire. Répartition maison : 6 couleurs, 1 à 9 en double. */
  var VM = 9, PA = [[['i', 3], ['s', 4]], [['s', 4], ['c', 4]], [['i', 3], ['i', 3], ['i', 2]], [['i', 3], ['s', 5]], [['i', 3], ['c', 5]], [['s', 7]], [['c', 7]], [['i', 4], ['i', 3]]];
  function k(c) { return Math.floor(c / 100); } function v(c) { return Math.floor(c % 100 / 2); }
  function tri(h) { return h.sort(function (a, b) { return v(a) - v(b) || k(a) - k(b); }); }
  function txt(r) { return r[0] === 's' ? 'suite de ' + r[1] : r[0] === 'c' ? r[1] + ' de même couleur' : r[1] === 2 ? 'paire' : r[1] === 3 ? 'brelan' : 'carré'; }
  function newRound(G) {
    var d = [], c, x; for (c = 0; c < 6; c++) for (x = 1; x <= VM; x++) d.push(c * 100 + x * 2, c * 100 + x * 2 + 1); melange(d);
    var don = G.mem.don == null ? rnd(G.n) : G.mem.don;
    G.R = { phase: 'pioche', turn: (don + 1) % G.n, main: G.seats.map(function () { return tri(d.splice(0, 10)); }), def: G.seats.map(function () { return []; }), pose: [], ok: G.seats.map(function () { return 0; }), pio: d, prise: null, tours: 0 }; G.R.def[don].push(d.pop());
  }
  function attend(G) { return G.R.phase === 'over' ? [] : [G.R.turn]; }
  function tag(r, c, base) { return r === 'i' ? v(c) : k(c); }
  /* Meilleure façon de couvrir les combinaisons demandées : { m: cartes manquantes, l: listes de cartes } */
  function cherche(h, req) {
    if (!req.length) return { m: 0, l: [] };
    var r = req[0], n = r[1], cand = [], g = {}, best = null, i;
    if (r[0] === 's') for (i = 1; i + n - 1 <= VM; i++) { var l = []; for (var x = i; x < i + n; x++) { var q = h.filter(function (c) { return v(c) === x; }); if (q.length) l.push(q[q.length - 1]); } cand.push(l); }
    else { h.forEach(function (c) { var t = tag(r[0], c); (g[t] = g[t] || []).push(c); }); for (i in g) cand.push(g[i].slice(0, n)); }
    cand.sort(function (a, b) { return b.length - a.length; }); if (!cand.length) cand = [[]];
    cand.slice(0, 4).forEach(function (l) { var s = cherche(h.filter(function (c) { return l.indexOf(c) < 0; }), req.slice(1)), m = s.m + n - l.length; if (!best || m < best.m) best = { m: m, l: [l].concat(s.l) }; });
    return best;
  }
  function palier(G, p) { return PA[Math.min(7, G.totals[p])]; }
  function solution(G, p) { var s = cherche(G.R.main[p], palier(G, p)); return s.m === 0 ? s.l : null; }
  function accepte(z, c) { var l = z.l; if (z.k === 'i') return v(c) === v(l[0]); if (z.k === 'c') return k(c) === k(l[0]); return v(c) === v(l[0]) - 1 || v(c) === v(l[l.length - 1]) + 1; }
  function fin(G, p) {
    var R = G.R, vide = serie(G.n).filter(function (q) { return !R.main[q].length; }); G.mem.don = p; G.mem.vide = vide;
    marque(G, R.ok.map(function (o, q) { return !o ? 0 : Math.min(8 - G.totals[q], vide.indexOf(q) >= 0 ? 2 : 1); })); G.over = Math.max.apply(null, G.totals) >= 8;
  }
  function act(G, p, a) {
    var R = G.R, h = R.main[p], s, z; if (!a) return false;
    if (R.phase === 'pioche') {
      if (a.t === 'pio') { if (!R.pio.length) return false; h.push(R.pio.pop()); R.prise = null; G.note = nom(G, p) + ' pioche.'; }
      else if (a.t === 'def') { if (!R.def[a.q] || !R.def[a.q].length) return false; s = R.def[a.q].pop(); h.push(s); G.note = nom(G, p) + ' prend une carte de ' + nom(G, a.q) + '.'; } else return false;
      R.prise = h[h.length - 1]; tri(h); R.phase = 'jeu'; return true;
    }
    if (R.phase !== 'jeu') return false;
    if (a.t === 'palier') {
      if (R.ok[p]) return false; s = solution(G, p); if (!s) return false;
      s.forEach(function (l, i) { R.pose.push({ p: p, k: palier(G, p)[i][0], l: tri(l.slice()) }); l.forEach(function (c) { h.splice(h.indexOf(c), 1); }); }); R.ok[p] = 1; G.note = nom(G, p) + ' franchit le palier ' + (G.totals[p] + 1) + ' !'; if (!h.length) fin(G, p); return true;
    }
    if (a.t === 'ajoute') { z = R.pose[a.z]; if (!R.ok[p] || !z || h.indexOf(a.c) < 0 || !accepte(z, a.c)) return false; z.l.push(a.c); tri(z.l); h.splice(h.indexOf(a.c), 1); G.note = nom(G, p) + ' complète une combinaison.'; if (!h.length) fin(G, p); return true; }
    if (a.t === 'jette') { if (h.indexOf(a.c) < 0) return false; h.splice(h.indexOf(a.c), 1); R.def[p].push(a.c); G.note = nom(G, p) + ' défausse.'; R.prise = null; R.tours++; if (!h.length || !R.pio.length) fin(G, p); else { R.turn = (p + 1) % G.n; R.phase = 'pioche'; } return true; }
    return false;
  }
  function voisins(h, req) {      // bonus pour les cartes encore utiles
    var s = 0; h.forEach(function (c, i) { h.forEach(function (d, j) { if (j <= i) return; req.forEach(function (r) { if (r[0] === 'i' && v(c) === v(d) || r[0] === 'c' && k(c) === k(d)) s += .012 * r[1]; if (r[0] === 's' && Math.abs(v(c) - v(d)) > 0 && Math.abs(v(c) - v(d)) < r[1]) s += .012; }); }); }); return s;
  }
  function note(h, req) { return cherche(h, req).m - voisins(h, req); }
  function bot(G, p) {
    var R = G.R, niv = G.seats[p].bot, h = R.main[p], req = palier(G, p), br = niv === 1 ? 1.1 : niv === 2 ? .4 : .01, b = null, bs = 1e9;
    if (R.phase === 'pioche') {
      if (R.ok[p]) { G.seats.forEach(function (x, q) { var d = R.def[q]; if (d.length && niv > 1 && R.pose.some(function (z) { return accepte(z, d[d.length - 1]); })) b = { t: 'def', q: q }; }); return niv === 3 ? { t: 'pio' } : b && Math.random() < .3 ? b : { t: 'pio' }; }
      var m0 = cherche(h, req).m; G.seats.forEach(function (x, q) { var d = R.def[q]; if (!d.length) return; var s = cherche(h.concat(d[d.length - 1]), req).m + Math.random() * .1; if (s < m0 - .5 && s < bs && (niv > 1 || Math.random() < .6)) { bs = s; b = { t: 'def', q: q }; } }); return b || { t: 'pio' };
    }
    if (!R.ok[p] && solution(G, p)) return { t: 'palier' };
    if (R.ok[p]) { h.forEach(function (c) { R.pose.forEach(function (z, i) { if (accepte(z, c)) b = { t: 'ajoute', c: c, z: i }; }); }); if (b) return b; return { t: 'jette', c: h[niv === 1 ? rnd(h.length) : 0] }; }
    h.forEach(function (c) { var r = h.filter(function (x) { return x !== c; }), s = note(r, req) + Math.random() * br; if (niv === 3) { G.seats.forEach(function (x, q) { if (q !== p && R.ok[q] && R.pose.some(function (z) { return accepte(z, c); })) s += .02; }); } if (s < bs) { bs = s; b = c; } }); return { t: 'jette', c: b };
  }
  return { id: 'paliers', nom: 'Paliers', format: 1, PA: PA, k: k, v: v, txt: txt, palier: palier, solution: solution, accepte: accepte, cherche: cherche, bots: function (m) { return m === 'solo' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]; }, botsDefaut: function (m) { return m === 'solo' ? 2 : 1; },
    texteSolo: '2 à 6 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux', options: [], delai: function (G) { return G.R.phase === 'pioche' ? 700 : 900; }, newRound: newRound, attend: attend, act: act, bot: bot,
    winners: function (G) { var m = Math.max.apply(null, G.totals), l = serie(G.n).filter(function (p) { return G.totals[p] === m; }), w = l.filter(function (p) { return (G.mem.vide || []).indexOf(p) >= 0; }); return w.length ? w : l; } };
});
