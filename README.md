# Boussole · Jonathan

Compagnon quotidien personnel dans le style de *Cue*, réunissant **numérologie** (pythagoricienne, chaldéenne, 3-6-9 & cycles), **astrologie** (occidentale, ésotérique Alice Bailey & chinoise), **chiromancie & synthèse croisée**, **météo du jour**, **prévisions**, **filtre de discipline trading intraday** et **bibliothèque d'étude** + **Guide IA**.

## Télécharger l'application Android (`.apk`)

- **[Télécharger directement Boussole-Jonathan-v1.0.0.apk (4,4 Mo)](https://github.com/jobrochu84/Num-rologie-/raw/v1.0.0/releases/Boussole-Jonathan-v1.0.0.apk)**
- Ou consultez la page **[Releases GitHub](https://github.com/jobrochu84/Num-rologie-/releases/tag/v1.0.0)** :

1. Appuyez sur le lien de téléchargement ci-dessus depuis votre téléphone Android.
2. Ouvrez le fichier **`Boussole-Jonathan-v1.0.0.apk`** téléchargé et appuyez sur **Installer** (si Android le demande pour votre navigateur, autorisez *l'installation d'applications depuis cette source*).

### Fonctionnalités incluses (100 % fonctionnel hors-ligne)
- **Aujourd'hui** : Calcul automatique de votre Année, Mois et Jour personnel, couleurs d'ancrage, priorités, rituels, points de vigilance et bilan du soir.
- **Prévisions** : Vue des prochains jours personnels et graphique annuel interactif.
- **Profil complet** : Numérologie complète, roues astrologiques natales, chiromancie, synthèse croisée, multi-profils et analyse de compatibilité (personnes & projets/entreprises).
- **Filtre Trading Intraday** : Vérification en 3 étapes chronologiques (calendrier macro & pause 23 déc.–3 janv., statut Jour personnel + Mardi/Jeudi, fenêtres horaires EST en direct) et garde-fous fixes.
- **Bibliothèque** : 4 fiches d'étude débloquées avec prise de notes locales, 4 dossiers sources intégrés et accès rapide à Google Drive.
- **Guide IA** : Coach stratégique autonome intégré hors-ligne (avec possibilité optionnelle d'ajouter une clé API Gemini personnelle dans l'icône clé du Guide IA).

---

## Développement local (Web)

```bash
bun install
bun run dev
```

## Recompiler l'APK Android

Prérequis : JDK 17+, Gradle 8.7+, Android SDK (`compileSdk 35`).

```bash
./scripts/build-android.sh
```

Le fichier signé `Boussole-Jonathan-v1.0.0.apk` est généré à la racine du projet.
