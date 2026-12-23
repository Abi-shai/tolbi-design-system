# Brief de prise en main — Tolbi Mobile Design System dans l'app mobile

> Pour un agent qui travaille dans le dépôt de l'app mobile (`tolbi-os`). Ce document dit ce que le kit
> contient, d'où il vient, comment l'installer, et dans quel ordre l'appliquer à ce qui existe déjà.
> Source de vérité : le dépôt `tolbi-design-system` (`packages/native`, `docs/adr/`). Quand ce brief et
> le code divergent, **le code du kit a raison**.

## 0. Où en est l'app aujourd'hui (branche `design`, relevé du 20 déc. 2026)

**Le constat** : l'app est déjà à moitié dans le design system. Elle **copie les jetons du web** avec
`scripts/sync-ds-tokens.mjs` vers `src/theme/tokens/native.{js,d.ts}`, puis les adapte en `theme.ds`
(environ 3 600 références dans 259 fichiers). Elle a aussi **ses propres composants** dans
`src/components/`, en plus des copies locales faites dans les fonctionnalités. L'adoption consiste donc à
**passer d'une copie à un paquet** et à **remplacer les composants maison par ceux du kit**. Il n'y a pas
de refonte à faire.

- **Stack** :
  - Expo 57, React Native 0.86.3 (nouvelle architecture), React 19.2 ;
  - React Navigation 7 (pile native et onglets) ;
  - styles `ThemedStyle` / `themed()` / `useAppTheme()` à la façon d'Ignite ;
  - i18next avec une seule langue, `fr.ts` (`tx=` / `translate()`) ;
  - npm.
- **Déjà en place**, compatible avec le kit :
  - `react-native-svg` 15, `react-native-safe-area-context` 5 et `SafeAreaProvider` ;
  - `@expo-google-fonts/poppins`, **chargé sous les noms du kit** (`Poppins_400Regular`…), donc rien à
    changer de ce côté.
- **Ce qui avait bloqué l'installation d'un paquet** (`sync-ds-tokens.mjs` le dit) :
  - « GitHub Packages, Vue, `import` seul que Jest ne résout pas » : **ces trois raisons visaient le kit
    web**. Le kit mobile n'a pas de Vue et expose `import` **et** `require` (CommonJS compilé dans
    `lib/commonjs`).
  - Reste l'authentification GitHub Packages, à traiter au §2.
- **Mode sombre** : coupé dans l'app (`DARK_MODE_ENABLED = false`). On passe donc `mode="light"` au
  `ThemeProvider` du kit, relié plus tard au même interrupteur.
- **Icônes** : 66 glyphes maison de style Feather (`src/components/icons/iconRegistry.tsx`). Le kit en a
  209 en Lucide. 55 noms sont identiques. **11 noms n'existent pas sous ce nom dans le kit** :

  | App | Kit |
  |---|---|
  | `alert-triangle` | `triangle-alert` |
  | `alert-circle` | `circle-alert` |
  | `check-circle` | `circle-check` |
  | `edit` | `pencil` (ou `square-pen`) |
  | `help-circle` | `circle-question-mark` |
  | `home` | `house` |
  | `plus-circle` | `circle-plus` |
  | `grid` | `layout-grid` |
  | `scan-frame` | `scan` (ou `scan-line`) |
  | `switch-horizontal` | `arrow-left-right` |
  | `file-edit` | **absent du kit** (`file-pen` serait à ajouter) |

  Un glyphe qui manque **s'ajoute au manifeste du design system** (`packages/tokens/icons.manifest.txt`,
  puis une nouvelle version). On ne le dessine pas dans l'app.

### ⚠️ Deux pièges à connaître avant de toucher quoi que ce soit

1. **Les échelles d'espacement portent les mêmes noms, mais pas les mêmes valeurs.**

   | Nom | `theme.spacing` (app) | `spacing` (kit) |
   |---|---|---|
   | `xxs` | 4 | 2 |
   | `xs` | 8 | 4 |
   | `sm` | 12 | 6 |
   | `md` | 16 | 8 |
   | `lg` | 24 | 12 |
   | `xl` | 32 | 16 |

   **Ne jamais remplacer l'un par l'autre en gardant le nom.** On convertit par **la valeur** : `md` de
   l'app devient `xl` du kit. Ou on garde `theme.spacing` pour la mise en page de l'app, comme le dit son
   `CLAUDE.md`. Les composants du kit portent leurs propres marges internes.
2. **Le tutoiement de `auth`.** L'espace de noms `auth` de `fr.ts` dit « tu » (« Crée ton code PIN »,
   « Active ton compte »). La règle validée pour l'app est le **vouvoiement partout**, par exemple
   « Saisissez votre code PIN pour continuer ». Ces textes sont à reprendre mot pour mot des maquettes
   d'inscription validées dans Figma (fichier mobile, ✅ 01–04), pas à reformuler.


## 1. Ce qu'est le kit, en une page

- **Paquet** : `@abi-shai/tolbi-mobile-design-system`, **0.7.0** sur GitHub Packages (tags `native-v*`).
  La 0.6.0 ajoute `InaCard`, le recto de la carte INA généré depuis Figma, avec son filigrane monochrome.
  **La 0.7.0** reprend `SegmentedControl` pour la ligne « recherche +
  Liste | Carte » d'une collecte :
  - **deux moitiés égales par défaut** — l'écran de saisie INA doit passer `segmentWidths="content"`,
    sinon « Saisir le numéro » est coupé ;
  - `labels={false}` : les glyphes seuls, le mot reste le nom lu ;
  - `size` : la hauteur du champ voisin, `lg` 56 à côté d'une recherche, sur une page comme sur la carte
    (`sm` n'existe plus) ;
  - `surface="map"` : le verre des contrôles de carte.
  Elle ajoute aussi `EmptyState module` : sur l'écran vide d'un module, le dessin du module en noir et
  blanc à la place de la tuile (Collect = `module="Survey"`, « Vous n'avez pas encore fait de
  collecte »). Dans le module Collect, l'app dit **« collecte »**, plus « enregistrement » (« 12
  collectes », « Nouvelle collecte », « Aucune collecte »).
  Sur la carte (ADR-0266) : **tout ce qui flotte fait 56** — `MapButton` passe de 44 à 56 (glyphe 24 ;
  deux boutons empilés à 12, la pile à 24 du bouton principal du pied), le contrôle segmenté prend
  `size="lg"`, la recherche est `SearchField`. Deux composants nouveaux :
  - `MapMarker` : une collecte sur la carte (`status` `sent` | `toFix`, `selected` + `code`,
    `variant="dot"` de loin) ; l'ancrer avec `MAP_MARKER_ANCHOR` — le lieu est le point au sol, pas la
    pointe ;
  - `MapCluster` : un groupe (`count`, `toFix`), le `label` écrit par l'app (« 6 collectes, dont 1 à
    corriger »).
  Le chrome de la carte (ADR-0267) :
  - `MapTopBar` : la barre posée sur la carte, en verre avec son filet, sans fondu — `title`
    (+ `description`), `search` (la recherche de la carte, 56) ou rien ; `leading` / `trailing` nommés ;
  - `MapDownloadFrame` : le cadre de ce qui sera téléchargé, à placer à 16 des bords, sous la barre ; la
    taille estimée s'écrit à côté, par l'écran ;
  - `surface="map"` sur `SearchField`, `ActionFooter` et `ScrollFade`.
  Le hors-ligne et le stockage (ADR-0268) :
  - `DownloadRow` : une chose à emporter hors ligne (`state` `available` | `downloading` | `onDevice`,
    `progress`, `downloaded` + `total` écrits par l'app, sans `total` la taille dit « — ») ;
    `variant="storage"` dans Paramètres › Stockage ;
  - `ProgressRing` : l'anneau seul, si un écran en a besoin hors d'une ligne ;
  - `StorageGauge` : ce qui est sur le téléphone face à ce qui reste (`available` / `remaining` en
    `{ amount, text }`) ;
  - `AvatarStack` : la personne et son organisation, en tête des Paramètres.
  **La prochaine version (pas encore publiée)** :
  - `MapMarker` choisi **grandit** autour de son point au sol (×1.3 sur 200 ms), le code apparaît en
    fondu ; rien à faire côté app ;
  - `AvatarStack` : l'organisation est **toujours un carré** à une lettre — `shape` n'est plus accepté ;
    passer `{ initials: 'T', hue }` ;
  - le réseau sur `MapTopBar` se passe en `trailing` (`IconButton` `wifi-off`, nommé « Pas connecté à internet », comme `TopAppBar`).
  La 0.5.0 répond à l'accueil :
  - `ModuleGrid` ;
  - **un module sans accès n'est pas montré** ;
  - **pas de cloche dans la bande** : les notifications vivent derrière la roue des paramètres ;
  - « Connecté à internet » au masculin, par défaut.
  La 0.4.0 répond à la fin de l'étape 2 :
  - `SegmentedOption.disabled` (un segment indisponible) ;
  - `BottomSheet` `backLabel`, `handleLabel` et `description` (l'objet sous le titre) ;
  - `ActionFooterAction.tone="danger"` (un second choix destructif) ;
  - un titre de page sur deux lignes ;
  - **aucune action dans la barre de page** : « Ouvrir TOLBI xAI » vit dans la page.
  La 0.3.0 répond au lot sur les champs :
  - `Composer` : la zone de saisie d'un chat, avec son disque à l'intérieur ;
  - `Checkbox` et `ListItem end="checkbox"` : le choix multiple ;
  - `SearchField action` : une action en bout de recherche, par exemple scanner ;
  - les réglages du clavier par défaut : la recherche et les e-mails ne prennent plus de majuscule
    automatique.
  La 0.2.0 répond aux neuf premiers retours de l'app : `BlockTitle meta` ; `EmptyState` bloc avec
  `kind`, `framed`, `surface` ; `IconButton` `selected`, `danger`, `xs`, `filled` ; `MapButton selected` ;
  `RemoveButton`. React Native pur : pas d'Expo obligatoire, pas de Vue, pas d'i18n, pas de contexte
  d'app.
- **Même marque que le SaaS, autre matière.** Les jetons viennent des **mêmes sources** que le kit web
  (`packages/tokens/src/**`), résolus pour React Native par `tokens/native.mjs` (ADR-0256). Les composants
  ne sont **pas** partagés avec le web. Leur **vocabulaire** l'est : les props gardent le même sens, mais
  les noms suivent **HIG / Material 3** (ADR-0264 §5). Exemples : `TopAppBar`, `BottomSheet`, `ListItem`,
  `TextField`, `SegmentedControl`.
- **Dessiné dans Figma, codé fidèlement.** Le fichier Figma mobile `ovXOmDH79pH2j8ly1p7I9b` porte les
  composants validés. Chaque composant du kit cite son nœud Figma dans son commentaire (« Figma « Bande »
  12:229 »). Chaque composant est testé contre les valeurs de Figma **dans les deux modes**.
- **Les décisions sont dans les ADR**, sur le dépôt du design system :
  - **ADR-0256** : jetons natifs ;
  - **ADR-0264** : le kit, lot par lot ;
  - **ADR-0265** : le mouvement.
- **Le catalogue** : `npm run storybook:native` dans le dépôt du design system, sur le port 6007. Toutes
  les histoires y sont, en clair et en sombre.

## 2. Installer

```ini
# .npmrc à la racine de l'app
@abi-shai:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}   # jeton avec read:packages, jamais commité
```

```sh
npm install @abi-shai/tolbi-mobile-design-system
# dépendances pairs (à installer dans l'app si elles n'y sont pas)
npx expo install react-native-svg react-native-safe-area-context @expo-google-fonts/poppins
```

- **Pairs** : `react >= 19`, `react-native >= 0.79`, `react-native-svg >= 15`,
  `react-native-safe-area-context >= 5`.
- **Polices** : Poppins 400 / 500 / 600, chargées sous **les noms d'`@expo-google-fonts`**, soit
  `Poppins_400Regular`, `Poppins_500Medium` et `Poppins_600SemiBold`. Un style typographique du kit n'a
  **pas de `fontWeight`**, parce que c'est le fichier qui porte la graisse (sur Android, un `fontWeight`
  à côté d'une famille chargée peut retomber sur la police système).

  ```tsx
  import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins'
  const [loaded] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold })
  ```

- **Racine de l'app** :

  ```tsx
  import { SafeAreaProvider } from 'react-native-safe-area-context'
  import { ThemeProvider } from '@abi-shai/tolbi-mobile-design-system'

  <SafeAreaProvider>
    <ThemeProvider mode="light">{/* l'app */}</ThemeProvider>
  </SafeAreaProvider>
  ```

  - **Le mode est celui de l'app, jamais celui du système.** Si l'app veut suivre le système, elle lit
    `useColorScheme()` et passe le résultat à `mode`.
  - **La zone sûre est lue, pas passée.** `TopAppBar` prend la hauteur du haut, `BottomSheet` et
    `ActionFooter` celle du bas. `topInset` / `bottomInset` ne servent qu'à forcer une autre valeur.
    Sans `SafeAreaProvider`, tout vaut 0.
  - Hors `ThemeProvider`, un composant se dessine en clair : rien ne casse, mais le sombre ne suit pas.

## 3. Les jetons — ce qui remplace les valeurs écrites à la main

Tout s'importe du paquet. Dans un composant, on passe par `useTheme()`, qui renvoie le thème du mode
courant. Dans un style statique, on importe le jeton directement : `import { spacing, radius } from '…'`.

| Groupe | Contenu | Remplace |
|---|---|---|
| `colors[mode]` (via `useTheme().colors`) | `text.*`, `bg.*`, `border.*` — rôles, jamais des teintes | tout hex dans l'app |
| `typography` (via `<Text variant>`) | 17 rôles : `headingXl` 22/28 · `headingLg` 20/28 · `headingMd` 17/24 · `headingSm` 15/20 · `bodyLg` 17/24 · `bodyMd` 15/24 · `bodySm` 14/20 · `bodyMdEmphasis` · `bodySmEmphasis` · `labelXlStrong` 17/24 · `labelLg` / `labelLgStrong` 16/24 · `labelMd` / `labelMdStrong` 14/20 · `labelSmStrong` 12/18 · `metricLg` 28/32 · `metric2xl` 40/44 | `fontSize` / `lineHeight` / `fontWeight` à la main |
| `spacing` | `xxs` 2 · `xs` 4 · `sm` 6 · `md` 8 · `lg` 12 · `xl` 16 · `2xl` 20 · `3xl` 24 · `4xl` 32 · `5xl` 40 · `6xl` 48 · `7xl` 64 … | marges et écarts littéraux |
| `radius` | `innerSm` 4 · `inner` 6 · `control` 8 · `surfaceSm` 10 · `surface` 12 · `surfaceLg` 16 · `block` 20 · `sheet` 24 · `pill` | `borderRadius` littéraux |
| `control` | hauteurs `sm` 36 · `md` 48 · `lg` 56 ; courbes 10 / 14 / 16 | tailles de boutons et champs |
| `borderWidth` | `default` 1 · `strong` 2 | `borderWidth: 1` |
| `elevation[mode]` | `control`, `surface`, `raised`, `overlay`, `mapGlass`… en chaînes `boxShadow` (RN ≥ 0.76) | `shadow*` / `elevation` Android |
| `motion` | durées `instant` 50 · `quick` 100 · `moderate` 150 · `enter` 200 · `exit` 100 · `process` 300 · `considered` 400 · `ambient` 600 ; courbes `easing.*` (tuples pour `Easing.bezier`) ; `spring.fast` / `spring.default` | durées et courbes d'`Animated` |
| `display` | les teintes **catégorielles** (avatars, badges de catégorie) | — à n'utiliser que pour une catégorie, jamais pour un rôle |

**Règles qui ne se discutent pas** (ADR-0009 / 0010) :
- **Un fond a son encre.** Sur `bg.brandSolid`, on écrit en `text.onBrandSolid`. Sur `bg.brandSubtle`,
  en `text.onBrandSubtle`. Sur `bg.inverse`, en `text.onInverse` (le fond inverse est clair en sombre :
  jamais de blanc écrit en dur).
- **Le vert de marque est interactif** (`brand`) : il ne sert pas à décorer.
- **Une tonalité n'est jamais seule** : elle choisit aussi l'icône (`error` → `circle-alert`…).
- Le fond de page mobile est **`bg.ground`** (gris), et les blocs sont en `bg.default` dessus.

## 4. Les composants (une soixantaine)

Chaque composant se lit **tel qu'il est**. On ne le recompose pas avec des styles par-dessus. Le `style`
qu'on lui passe ne sert qu'à le placer (marges, `flex`), jamais à le repeindre.

**Fondations**
- `Text` : `variant` = un rôle typographique, `color` = une clé de `text.*`.
- `Icon` : Lucide, 209 glyphes générés, tailles 16 / 20 / 24 / 32, et `weight` **absolu** de 1,5, 2
  ou 2,5 px.
- `useTheme`, `ThemeProvider`, `createTheme`.

**Actions**
- `Button` : `primary | secondary | text | danger-secondary | danger` en tailles `sm | md | lg`, avec
  `loading` (la largeur est tenue) et `fullWidth`.
- `IconButton` : `standard | tonal | filled` en `xs` (32 dessiné, 48 touché) / `sm` (44 dessiné, 48
  touché) / `md` / `lg`. Son `label` est obligatoire : c'est son nom pour le lecteur d'écran. Depuis la
  0.2.0 :
  - `selected` donne l'état activé (lampe torche, suivi GPS, vote) ;
  - `tone="danger"` met la corbeille en rouge ;
  - `filled` est le disque d'un composeur (envoyer, micro, arrêt).
- `MapButton` : le bouton rond posé sur une carte, avec `selected` depuis la 0.2.0.
- `RemoveButton` : le ✕ posé sur une miniature pour retirer une photo d'un champ (0.2.0). Il se place
  lui-même à cheval sur le coin ; la miniature ne doit pas rogner.
- `ActionFooter` : **le seul** pied d'actions fixe d'une page ou d'une feuille. L'action principale est
  en haut ; `emphasis` vaut `primary | neutral | danger`.

**Saisie**
- `Composer` (0.3.0) : la zone de saisie d'un chat. Elle grandit d'une ligne à cinq, puis défile ; le
  disque `filled` est à l'intérieur (micro, envoyer ou arrêt). Elle ne se vide pas elle-même.
- `TextField keyboardType="phone-pad"` pour une question « téléphone » qui garde le texte tel que
  saisi. `PhoneField` est fait pour un numéro avec son pays et son groupage.
- `FormField` porte le libellé, « (facultatif) », l'aide, l'erreur et le compteur (ADR-0008). Les
  contrôles ne dessinent **que leur boîte** et le lisent via `useFormField()`.
- Les contrôles qui vont dedans : `TextField`, `TextArea`, `DropdownField` (la boîte ; la liste est une
  `PickerSheet`), `SearchField` et `PhoneField`.
- **Sans `FormField`** :
  - `VerificationCode` : code SMS, un seul `TextInput` caché pour le remplissage automatique, une ligne
    d'état à 5 s / 15 s ;
  - `PinDots`, `Keypad` et `KeypadKey` : PIN, pavé dessiné dans l'app ;
  - `CodeCell` ;
  - `RadioButton` : une marque, c'est la ligne qui porte le rôle ;
  - `Chip` et `ChipGroup` ;
  - `SegmentedControl` ;
  - `Flag`.
- **L'invalidité vient de la présence d'`error`**, jamais d'un booléen.

**Listes et contenu**
- `ListItem` :
  - `end` vaut `radio | check | checkbox | chevron` (`checkbox` pour un choix multiple, depuis la 0.3.0), `leading` est un emplacement libre, `selected` donne
    `bg.selected` ;
  - **toute la ligne est la cible**.
- `ListGroup` : des lignes en un bloc segmenté, 3 d'écart, coins de 20.
- `SectionHeader` : le nom d'un groupe de lignes.
- `BlockTitle` : le titre d'un bloc sur le gris, avec un compteur ou un lien.
- `AccountCard`, `ActivityRow`, `ResumeCard`.
- `ModuleTile` et `ModuleIcon` : 13 modules, `illustration | logo`, **générés depuis les dessins du web**.
- `ModuleGrid` : la grille de l'accueil. **Un module sans accès n'est pas montré** : il n'y a pas de
  tuile verrouillée, l'app filtre avant de remplir la grille. Sous 30, un dessin de module va toujours
  avec son nom à côté.
- `InaCard` : le recto de la carte INA, généré depuis Figma, avec des barres à la place des données
  (le repère au-dessus de la saisie manuelle). Le filigrane est la silhouette ID en blanc à 5 % ; il
  remplace le dégradé et le dessin ID en couleur de l'app.
- **Orchestration se dessine avec `Finance`**, comme dans le SaaS (`ORCHESTRATION: 'Finance'` dans
  `module-logo.vue`). Jamais `Trace`, dont le dessin dit « EUDR ».
- `IconBadge`, `IconTile`, `Avatar` :
  - `Avatar` va de 32 à 56, prend 7 `hue`, et `shape="square"` pour une organisation ;
  - **la teinte d'une identité ne change jamais avec l'état**.
- `Badge` : `tone` sémantique ou `color` catégoriel.
- `ProfileIllustration` et `ProfileThumbnail` : les 4 profils.

**Retour et attente**
- `Banner` : sous l'en-tête. Cinq sortes (`pending | sending | sent | failed | action`), un seul bouton
  par bande, et elle ne se ferme jamais d'elle-même.
- `Callout` : un état qui dure, dans le flux de la page. Teinte et encre exacte, sans bordure.
- `EmptyState` : une seule recette à deux tailles (`block` ou écran). `kind` vaut
  `empty | done | noResults | offline`.
- `LoadingIndicator` : attente plein écran. Le signe seul, puis une phrase à 5 s, puis « Toujours en
  cours… » et « Réessayer » à 15 s. **Pas d'écran de succès** : l'écran suivant arrive directement.
- `ProgressBar` : toujours segmentée ; `surface="header"` sur la bande.
- `ProgressStep` : une étape d'un fil vertical. Le marqueur porte l'état, le texte dit pourquoi.
- `ScrollFade` : le fondu qui dit qu'il y a encore du contenu.

**Structure et superposition**
- `TopAppBar` a trois formes :
  - `home` : l'organisation, les paramètres, et la ligne réseau avec la rassurance hors ligne ;
  - `page` : retour, titre, description et `progress`. `network="icon"` pour les pages internes ;
    `onClose` ajoute le ✕ ;
  - `flow` : un passage à étapes comme l'inscription. Pas de bande, « Retour », la progression segmentée
    et « Quitter ».
- La bande est **verte en ligne, grise hors ligne**, sur `offline`.
- `BottomSheet` : **la** feuille du bas. Sans dépendance (`Modal` + `Animated` + `PanResponder`), avec
  ✕, retour et glisser pour fermer. **Le voile ne ferme pas.**
- `BottomSheetHeader` : l'en-tête de toute feuille, toujours un titre.
- `PickerSheet` : une liste à choisir, avec recherche et sections. **Le choix en cours vient en tête, et
  choisir ferme.**

**Carte et appareil photo**
- `MapButton`, `MapInstruction`, `MeasurementCard`, `MeasurementMarker`.
- `LocationMarker` : 5 états, dont le centre est la position.
- `BasemapTile`, `BasemapPicker`.
- `ShutterButton`, `ViewfinderFrame` : blancs dans les deux modes.

**Mouvement** (ADR-0265)
- `MarkTransition` : une coche « tamponne ».
- `SwapTransition` : un contenu passe la main à un autre.
- `RevealTransition` : un bloc ouvre sa place.
- **Les composants n'animent pas leur propre arrivée.** C'est l'app qui enveloppe ce qu'elle montre et
  cache, par exemple un `Banner` ou un `Callout` qui apparaît : `<RevealTransition show={…}>`.

## 5. Le mouvement, déjà compris dedans

- **Ce qui voyage prend un ressort sans rebond** : le curseur du `SegmentedControl`, la `BottomSheet`.
  **Ce qui change garde une durée** : coches, fondus, couleurs.
- **Un appui = un voile**, le même partout (`bg.veilHover`, entrée en 50 ms, sortie en 100 ms). Il est
  déjà dans les composants. Pour un `Pressable` maison, ne pas inventer un autre retour : soit le
  remplacer par un composant du kit, soit signaler le manque au design system.
- **Mouvement réduit** : rien ne voyage et rien ne se perd. Ce qui arrive apparaît en fondu sur place.
  Les composants le lisent eux-mêmes.
- **Pas de retour haptique** pour l'instant, sauf `Keypad` (`haptics`).
- **Les transitions entre écrans sont celles du navigateur** (pile native) : le kit ne les dessine pas.

## 6. Les règles d'écriture qui viennent avec

- **Vouvoiement**, toujours. Jamais de « tu ».
- **Les textes de l'interface ne s'inventent pas.** Ce sont des props avec des valeurs françaises par
  défaut, relevées sur les maquettes validées. Un nouveau texte se reprend mot pour mot de la maquette
  Figma, ou du SaaS pour un champ de formulaire. Il ne se rédige pas au fil du code.
- Pour un formulaire mobile, ce sont **les champs, libellés, défauts et règles du web**, et rien d'autre.
- Un nom accessible est obligatoire là où le kit le demande : `IconButton label`, `ProgressBar
  accessibilityLabel`, etc.

## 7. Plan d'application à l'app existante

**Méthode, à chaque étape** :
1. Une capture avant et une capture après sur l'émulateur (Maestro + adb, le flux déjà en place).
2. Remplacer aux endroits d'appel, puis **supprimer la version locale** une fois qu'elle n'a plus
   d'utilisateur.
3. Ne jamais garder deux composants pour un même rôle.

### Étape 1 — installer, sans aucun changement visuel

- Installer le paquet (§2). Ajouter `@abi-shai:registry=…` dans `.npmrc`, à côté de
  `legacy-peer-deps=true`.
- Créer un secret EAS avec un jeton `read:packages`, lu par `.npmrc` via `${GITHUB_TOKEN}`, pour les
  builds EAS et la CI.
- Envelopper l'app dans le `ThemeProvider` du kit, à l'intérieur de `SafeAreaProvider`, avec
  `mode="light"` relié à l'interrupteur du mode sombre.
- **Retirer la copie des jetons** :
  - `src/theme/tokens/native.{js,d.ts}` réexporte les jetons du paquet (le kit exporte
    `colors`, `elevation`, `typography`, `spacing`, `radius`, `motion`, etc. depuis sa racine) ;
  - `scripts/sync-ds-tokens.mjs` est supprimé.
  - **Ce n'est pas un échange neutre pour la typographie.** La copie de l'app date d'avant ADR-0264 :
    elle porte **23 rôles**, le kit **17** (les rôles que le mobile dessine). Huit rôles de l'app n'y
    sont plus : `codeMd`, `metricXl`, `bodyLgEmphasis`, `labelXl`, `label2xl`, `label2xlStrong`,
    `displayLg` et `displayMd`. En revanche, `metric2xl` et `labelSmStrong` sont nouveaux.
  - Avant de supprimer la copie :
    1. lister les usages de ces huit rôles (directs et via `textVariants.ts`) ;
    2. pour chacun, prendre le rôle du kit que la maquette dessine ;
    3. si aucun ne convient, **le remonter au design system**, où un rôle s'ajoute quand un dessin
       mobile l'utilise.
  - Couleurs, rayons, ombres et mouvement : comparer `theme.ds` avant et après. L'écart doit être nul
    ou expliqué. Le kit apporte en plus des couleurs propres au mobile : `bg.ground`, `bg.header`, les
    couleurs de carte et de viseur.
- Vérifier que Jest résout le paquet. En cas d'erreur de transformation, ajouter
  `@abi-shai/tolbi-mobile-design-system` aux exceptions de `transformIgnorePatterns`.

### Étape 2 — les composants partagés de `src/components/`

L'ordre suit le principe « le plus petit d'abord, le plus utilisé ensuite ». Les nombres entre crochets
sont les imports relevés.

| App (`src/components/…`) | Kit | Ce qui change |
|---|---|---|
| `Text` [184] | `Text` | Garder le `Text` de l'app comme **enveloppe i18n** (`tx`), mais qu'il rende le `Text` du kit avec `variant`. Le kit a 17 rôles, l'app 23 plus `caption` (voir l'étape 1) : un rôle absent du kit se remonte, il ne s'invente pas |
| `icons/Icon` | `Icon` | Lucide, avec l'épaisseur `weight` absolue (1,5 / 2 / 2,5) ; voir le tableau des 11 noms au §0 |
| `display/Badge` [26] | `Badge` | `gray` → `tone="neutral"`, `blue` → `color="blue"` (catégoriel), le reste en `tone` |
| `display/Avatar` [9] | `Avatar` | `hue` vient de l'identité, jamais de l'état ; `shape="square"` pour une organisation |
| `actions/Button` [34] | `Button` | `primary` / `secondary` / `danger` correspondent directement. **`ghost`** : cas par cas (`variant="text"` est un bouton texte avec un chevron, ce n'est pas un fantôme), à vérifier sur la maquette. Le kit apporte `size`, `icon`, `loading` et `fullWidth` |
| `display/ProgressBar` [2] | `ProgressBar` | Celle du kit est **toujours segmentée** (des étapes). Un pourcentage n'est pas une barre : c'est un chiffre à l'écran |
| `form/TextField` [22] | `FormField` + `TextField` / `TextArea` / `PhoneField` | Le libellé, l'aide et l'erreur passent dans `FormField`. Le préfixe téléphone devient `PhoneField`, `multiline` devient `TextArea`, `leftIcon` devient `icon` |
| `form/SearchField` | `SearchField` | — |
| `form/fields/Select` | `DropdownField` + `PickerSheet` | La boîte, puis la liste dans une feuille ; choisir ferme |
| `form/fields/Radio` | `ListItem end="radio"` dans un `ListGroup` | Toute la ligne est la cible |
| `form/Tag` (filtre) | — | `Chip` est un **choix unique** (groupe radio), pas un filtre multiple : à remonter si c'en est un |
| `navigation/SegmentedControl`, `yield/YieldSegmented` | `SegmentedControl` | Un seul composant, avec un curseur à ressort |
| `navigation/ProgressSteps` | `ProgressStep` | Une étape par ligne d'un fil vertical |
| `layout/ListRow` | `ListItem` | `leading` libre, `end` vaut `radio | check | chevron` |
| `layout/SectionTitle` [11] | `SectionHeader` (dans une liste) ou `BlockTitle` (au-dessus d'un bloc) | Pas de capitales |
| `layout/Card` | — | Pas encore dans le kit (en attente d'un dessin) ; garder l'existant |
| `overlays/BottomSheet` + `SheetHeader` | `BottomSheet` (+ `BottomSheetHeader`) | Le voile ne ferme pas, il y a un seul en-tête, et `ActionFooter` sert de pied |
| `feedback/InfoBox` [19] | `Callout` | `tone` vaut `neutral | warning | success | error` |
| `feedback/EmptyState` [12] | `EmptyState` | `kind` vaut `empty | done | noResults | offline` ; `block` dans un bloc |
| `feedback/LoadingState`, `AsyncContent` | `LoadingIndicator` | La phrase à 5 s, puis « Réessayer » à 15 s, comportement compris |
| `feedback/ErrorState` | — | Rien d'équivalent dans le kit : garder l'existant et le remonter |
| `feedback/Toast` | — | Le kit n'a pas de toast ; garder celui de l'app |
| `navigation/OverlayHeader` [12] | `IconButton` (retour rond) ou `TopAppBar page` | À trancher écran par écran : sur une carte, `MapButton` |
| `Screen` | — | Reste à l'app : c'est de la mise en page, pas un composant du kit |

### Étape 3 — les copies locales dans `src/features/`

| Endroit | Kit |
|---|---|
| `main/components/AppHeader` | `TopAppBar variant="home"` |
| `main/components/OfflineBanner` | **disparaît** : le hors-ligne, c'est la bande du `TopAppBar` qui passe au gris, avec « Pas connecté à internet » et la rassurance sur l'accueil |
| `main/components/ModuleRail` + `assets/svg/modules/*` | `ModuleTile` / `ModuleIcon` (13 modules, mêmes dessins que le web) |
| `auth/components/AuthHeader`, `IndeterminateBar` | `TopAppBar variant="flow"` avec `progress` segmenté |
| `auth/components/PinPad` | `Keypad` + `PinDots` |
| `auth/components/OtpBoxes` | `VerificationCode` (remplissage automatique du SMS, ligne d'état à 5 s / 15 s) |
| `orchestration/components/SectionHeader`, `ProducerRow`, `HistoryRow`, `ListCard` | `SectionHeader`, `ListItem` / `ActivityRow`, `ListGroup` |
| `orchestration/components/BottomBar` | `ActionFooter` |
| `orchestration/delivery/DeliveryHeader` (bouton rond) | `IconButton` / `TopAppBar page` |
| `procurement/fields/DateChipsField`, `TextChipsField`, `onboarding/LanguageChips` | `ChipGroup` |
| `procurement/fields/ChoiceListField` | `ListGroup` de `ListItem end="radio"` |
| `yield/components/ProjectBanner`, `ScanIssueBanner`, `YieldSyncStatus` | `Banner` (envoi, en attente, échec) ou `Callout`, selon que l'état concerne l'action ou qu'il dure |
| `yield/map/MapLayersSheet` | `BottomSheet` + `BasemapPicker` |
| `yield/map/GpsAccuracyPill`, boutons et marqueurs de carte en ligne | `MeasurementCard` / `MeasurementMarker`, `MapButton`, `LocationMarker` |
| `main/tabs/ScannerViewport`, `procurement/…/ScanFields`, `devicecheck/steps/CamTestStep` | `ViewfinderFrame` (+ `ShutterButton` quand on prend une photo) |
| `devicecheck/components/CheckUi` | `ProgressStep`, `MeasurementCard`, `ViewfinderFrame`, `ShutterButton`. Les écrans de vérification ont été dessinés pour ces composants |
| `ina/InaManualEntry`, `orchestration/identify/InaCodeBoxes` | **attendre** : la « Carte INA » n'est pas encore dans le kit (`SegmentedControl` « Scanner / Saisir le numéro » l'est) |
| `QuantityKeypad`, `NumberStepperField`, `SignatureField`, `FileUpload`, `DynamicForm` | Pas dans le kit : les garder, puis les remonter s'ils doivent changer d'allure |

**Hors périmètre** : `src/features/collect/**` (l'ancien module, avec Paper et vector-icons). On n'y
touche pas tant qu'il n'est pas refait.

### Étape 4 — les textes

- Les composants du kit ont des **textes français par défaut**, déjà validés (« Réessayer »,
  « Pas connecté à internet », « Toujours en cours… »…).
- L'app garde `fr.ts` comme source : pour chaque texte visible qu'elle porte déjà, elle passe
  `translate(…)` à la prop correspondante.
- Les clés qui n'existent pas encore prennent **la valeur par défaut du kit**, mot pour mot.
- Corriger le tutoiement de `auth` (voir §0).


## 8. Ce que le kit ne fait pas — à ne pas « combler » dans l'app

- **Pas de composant maison qui imite un composant du kit** (ADR-0001). S'il manque quelque chose, on le
  note et on le remonte au design system : il sera dessiné, décidé par une ADR, puis codé dans le kit.
- **Pas d'animation d'arrivée** dans les composants : c'est l'app qui enveloppe.
- **Pas de navigation**, pas de transitions d'écran, pas de toasts.
- **Pas encore dans le kit** (en attente de leurs parcours) : « Ligne d'avancement », « Carte INA »,
  `Tag`, `Card`.
- **Pas vu sur un téléphone réel** pour le mouvement. Les lots 1 et 2 sont testés en Jest et dans le
  catalogue web. **Tout défaut vu sur l'appareil est un retour à remonter**, pas à rapiécer dans l'app.

## 9. Mettre le kit à jour

- Le kit a sa propre ligne de versions (`native-vX.Y.Z`), indépendante du kit web.
- Une version se publie depuis le dépôt du design system : on augmente la version dans
  `packages/native/package.json`, on commite, puis on pose l'étiquette `native-vX.Y.Z`.
- Pour l'app : `npm update @abi-shai/tolbi-mobile-design-system`.
