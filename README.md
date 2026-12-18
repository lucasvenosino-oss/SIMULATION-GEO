# GéoSim — Simulateur d'analyse d'opportunité géothermique

Application web statique, sans serveur ni dépendance, conçue pour être publiée avec **GitHub Pages**.

## Mise en ligne sur GitHub
1. Créer un dépôt GitHub (par exemple `geosim-geothermie`).
2. Ajouter `index.html`, `style.css`, `app.js` et ce `README.md` à la racine.
3. Dans **Settings → Pages**, choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis enregistrer.
4. L'application sera disponible à l'adresse `https://VOTRE-ORGANISATION.github.io/geosim-geothermie/`.

## Fonctions incluses
- Saisie de besoins chauffage, ECS et froid.
- Sélection des méthodes 1 (besoins connus), 2 (factures) et 3 (ratios), avec saisie manuelle des besoins utiles.
- Estimation PAC, COP, énergie électrique, prélèvement/injection sous-sol.
- Pré-dimensionnement simplifié des sondes ou estimation de débit nappe (ΔT 5°C).
- Bilan économique simplifié, temps de retour indicatif.
- Création de variantes, comparaison et export CSV.

## Limites importantes — à valider avant usage opérationnel
Cette version est un **prototype de simulation**, pas une transcription certifiée du classeur V9. La feuille Excel contient des formules matricielles et des bases de données (BDD) qui ne sont pas toutes reproduites ici.
- Méthode 2 : la chaîne complète factures/DJU/rendements/ECS n'est pas automatisée ; entrer des besoins utiles déjà calculés.
- Méthode 3 : les tables de ratios par typologie, année, zone climatique et altitude ne sont pas intégrées ; entrer les besoins estimés.
- Les ratios de sondes sont des paramètres éditables, pas des valeurs automatiquement extraites de la base géologique de l'Excel.
- Le calcul de couverture PAC, les COP, les investissements et le bilan économique sont simplifiés. Le modèle ne remplace pas une étude thermique, hydrogéologique, géologique, réglementaire et financière.
- Aides, émissions CO₂, coût global sur 20 ans, actualisation, hausse annuelle des prix et courbe climatique détaillée restent à intégrer.

## Référence
Classeur source fourni : `Matrice_Analyse_Opportunité_V9 - Calcul.xlsx`, onglets notamment `PAC`, `Sondes`, `Nappe`, `Bilan_ECO`, `SYNTHESE` et `BDD`.
