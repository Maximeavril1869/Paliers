# Paliers

Huit combinaisons, huit marches jusqu'à la lune.

Application web (PWA) pour iPhone et iPad : huit paliers de combinaisons à franchir. Mécanique inspirée de Level Up ; nom, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur**, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Écarts avec le jeu d'origine

- La répartition des 108 cartes n'est pas publiée : 6 couleurs × 1 à 9, en double, sans joker.
- Le jeu trouve seul la combinaison du palier dans la main.
- La manche s'arrête aussi quand la pioche est vide.
- Variante rapide non faite.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/moteur.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
