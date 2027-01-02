# Publier un article du blog

Le blog suit le même format que les autres sites récents : les articles sont décrits dans `deploy/blog-articles.json`, et les pages sont générées. Ne modifiez jamais à la main une page `blog-<slug>.html` ni la liste des articles de `blog.html`.

Un article s'ajoute en trois gestes :

1. ajouter un objet dans `deploy/blog-articles.json` ;
2. lancer `node deploy/build-blog.mjs` depuis la racine du dépôt (aucune dépendance) ;
3. ouvrir une demande de fusion avec le fichier `.json` et les pages générées.

La génération crée `blog-<slug>.html`, remplit la liste de `blog.html`, ajoute l'article au plan du site s'il existe, et s'arrête avec un message clair si un champ manque, si un lien pointe vers une page absente ou si un texte contient un tiret cadratin. Un article daté dans le futur n'est pas généré avant sa date (option `--avec-futurs` pour préparer une demande de fusion la veille).

## Rythme

Deux articles par mois, le 1er et le 15, comme sur les autres sites. Un article par publication, relu par le Relecteur avant toute demande de fusion.

## Champs d'un article

- `slug` : minuscules, chiffres et tirets, unique.
- `date` : date de publication, `AAAA-MM-JJ`. Deux articles ne portent jamais la même date.
- `cat` : une des rubriques de la page blog (Urgences, Prévention, Esthétique, Chirurgie, Prothèses, Orthodontie, Enfants).
- `titre` : le grand titre de l'article. `title` : le titre Google, 50 à 60 caractères, différent du grand titre. `description` : 140 à 160 caractères.
- `resume` : l'extrait affiché sur la carte de la page blog.
- `intro` : le paragraphe d'ouverture.
- `parties` : au moins 3 parties, chacune avec un titre `h` et des paragraphes `p`.
- `conseil` (facultatif) : texte de l'encadré « À savoir », affiché après la première partie.
- `liste` et `apres` (facultatifs) : liste à puces affichée dans la partie d'indice `apres` (0 = la première).
- `appel` : deux textes, le titre et la phrase de l'encart de fin.
- `image` et `alt` (facultatifs) : chemin d'une image déjà présente dans le dépôt, et son texte alternatif.
- Seuls `<strong>`, `<em>` et `<a href="…">` sont permis dans les textes. Les liens internes pointent vers une page existante.

## Contenu de santé

- Chaque fait attribué au cabinet doit figurer sur une page du site ou avoir été donné par le cabinet. Rien n'est inventé.
- Un conseil général ne se présente pas comme une consigne du cabinet.
- Chaque article renvoie vers au moins une page de soin, et rappelle quoi faire en dehors des horaires d'ouverture quand il parle d'un signe d'alerte.

## Sujets annoncés, à écrire

Ces sujets étaient affichés sur la page blog avant sa mise au format. Ils forment la file d'attente, dans l'ordre choisi au moment de la publication :

- Carie sur une dent de lait : faut-il vraiment la soigner ? (Enfants)
- Dents redevenues tordues après un appareil : pourquoi et que faire ? (Orthodontie)
- Couronne descellée : que faire en attendant le cabinet ? (Prothèses)
- Dents jaunes : comprendre l'origine avant de vouloir les blanchir (Esthétique)
- Brossage : les 5 erreurs les plus fréquentes chez l'adulte (Prévention)
- Dent cassée après un choc : les gestes qui sauvent la dent (Urgences)
- Première visite chez le dentiste : à quel âge emmener son enfant ? (Enfants)
- Alignement invisible : pour qui, combien de temps, quel résultat ? (Orthodontie)
- Couronne dentaire : matériaux, durée de vie et remboursement (Prothèses)
- Dents de sagesse : faut-il vraiment les faire retirer ? (Chirurgie)
- Blanchiment des dents : ce qu'il faut savoir avant de se lancer
- Détartrage : à quelle fréquence consulter son dentiste ?
- Rage de dents : que faire en attendant le rendez-vous ?
