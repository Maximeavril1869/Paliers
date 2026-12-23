/* Paliers — affichage. */
(function () {
  'use strict';
  var J = window.Jeu;
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function carte(c, x, at) { var t = at ? 'button' : 'div'; return '<' + t + ' class="c w' + J.k(c) + ' ' + (x || '') + '"' + (at || '') + '>' + J.v(c) + '</' + t + '>'; }
  function besoin(r) { return r.map(J.txt).join(' + '); }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, o = '', t = '', mine = '', ac = '', msg, pi = c.actif && R.phase === 'pioche', jeu = c.actif && R.phase === 'jeu', h = me >= 0 ? R.main[me] : [], sc = S.c != null && h.indexOf(S.c) >= 0 ? S.c : null;
    function def(p) { var d = R.def[p]; return d.length ? carte(d[d.length - 1], pi ? 'can' : '', pi ? A({ t: 'def', q: p }) : '') : '<div class="c vide"></div>'; }
    G.seats.forEach(function (s, p) { if (p !== me) o += '<div class="opp' + (R.turn === p && R.phase !== 'over' ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + (R.ok[p] ? '✓ ' : '') + 'palier ' + Math.min(8, G.totals[p] + 1) + '</em></div><div class="lig"><span class="inf">' + R.main[p].length + ' carte' + (R.main[p].length > 1 ? 's' : '') + '<br>' + besoin(J.palier(G, p)) + '</span>' + def(p) + '</div></div>'; });
    t = '<div class="rang tas"><div class="pose">' + (pi ? '<button class="c dos can" aria-label="Pioche"' + A({ t: 'pio' }) + '>?</button>' : '<div class="c dos"></div>') + '<small>pioche ' + R.pio.length + '</small></div>' + (me >= 0 ? '<div class="pose">' + def(me) + '<small>ta défausse</small></div>' : '') + '</div>';
    if (R.pose.length) t += '<div class="poses">' + R.pose.map(function (z, i) { var ok = jeu && sc != null && R.ok[me] && J.accepte(z, sc); return '<' + (ok ? 'button' : 'div') + ' class="combi' + (ok ? ' can' : '') + '"' + (ok ? A({ t: 'ajoute', c: sc, z: i }) : '') + '>' + z.l.map(function (x) { return carte(x); }).join('') + '<small>' + c.nom(z.p) + '</small></' + (ok ? 'button' : 'div') + '>'; }).join('') + '</div>';
    var sol = jeu && !R.ok[me] && J.solution(G, me);
    if (R.phase === 'over') msg = 'Manche terminée'; else if (!c.actif) msg = 'Au tour de ' + c.nom(R.turn) + '…'; else if (pi) msg = 'Pioche, ou prends le dessus d\'une défausse';
    else msg = sol ? 'Tu peux franchir ton palier !' : sc == null ? (R.ok[me] ? 'Choisis une carte à ajouter ou à défausser' : 'Choisis une carte à défausser') : R.ok[me] && R.pose.some(function (z) { return J.accepte(z, sc); }) ? 'Touche une combinaison, ou défausse' : 'Défausser le ' + J.v(sc) + ' ?';
    if (me >= 0) {
      mine = '<div class="titreMain">' + (R.ok[me] ? '✓ Palier franchi : vide ta main' : 'Palier <b>' + Math.min(8, G.totals[me] + 1) + '</b> : ' + besoin(J.palier(G, me)) + ' · il manque ' + J.cherche(h, J.palier(G, me)).m) + '</div><div class="main">' + h.map(function (x) { return carte(x, (x === R.prise && c.actif ? 'neuf ' : '') + (sc === x ? 'on' : ''), jeu ? Se(x) : ''); }).join('') + '</div>';
      if (jeu) ac = (sol ? '<button class="btn sun"' + A({ t: 'palier' }) + '>Franchir le palier</button>' : '') + (sc != null ? '<button class="btn ' + (sol ? 'ghost' : 'sun') + '"' + A({ t: 'jette', c: sc }) + '>Défausser le ' + J.v(sc) + '</button>' : '');
    }
    return { sous: 'Huit paliers jusqu\'à la lune', opps: o, table: t, msg: msg, mine: mine, actions: ac,
      bilan: R.phase === 'over' ? '<ul>' + G.seats.map(function (s, p) { return '<li>' + c.nom(p) + ' : ' + (R.gain[p] ? '+' + R.gain[p] + ' palier' + (R.gain[p] > 1 ? 's' : '') : 'n\'avance pas') + '</li>'; }).join('') + '</ul>' : '' };
  }
  window.Vue = { rend: rend, sel: function (S, s) { S.c = S.c === +s ? null : +s; }, hero: function () { return [6, 108, 210, 312].map(function (x) { return carte(x); }).join(''); },
    regles: '<h4>But</h4><p>Franchir huit paliers avant les autres. Chaque palier demande une combinaison précise.</p><h4>À ton tour</h4><ul><li><b>Piocher</b> une carte : la pioche, ou le dessus de la défausse de n\'importe quel joueur.</li><li><b>Franchir ton palier</b> si tu as tout : le jeu trouve la combinaison pour toi. Ensuite seulement, tu peux ajouter des cartes à toutes les combinaisons posées.</li><li><b>Défausser</b> une carte devant toi.</li></ul><h4>Fin de manche</h4><p>Quand un joueur vide sa main ou que la pioche est épuisée : main vide, 2 paliers ; palier franchi, 1 palier ; sinon rien.</p><h4>Les paliers</h4><ol>' + J.PA.map(function (r) { return '<li>' + besoin(r) + '</li>'; }).join('') + '</ol><p>Une suite mélange les couleurs. Il n\'y a pas de joker.</p>' };
})();
