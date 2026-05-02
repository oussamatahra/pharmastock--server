# PharmaStock - Serveur de synchronisation

## 🚀 Déploiement sur Railway (gratuit)

### Étape 1 — Mettre sur GitHub
1. Va sur github.com → connecte-toi
2. Clique le "+" en haut à droite → "New repository"
3. Nom : `pharmastock-server` → clique "Create repository"
4. Sur la page qui s'ouvre, clique "uploading an existing file"
5. Glisse les 3 fichiers : server.js, package.json, .gitignore
6. Clique "Commit changes" → c'est sur GitHub ✅

### Étape 2 — Déployer sur Railway
1. Va sur railway.app
2. Clique "Login" → "Login with GitHub"
3. Clique "New Project" → "Deploy from GitHub repo"
4. Choisis "pharmastock-server"
5. Railway lance tout seul ✅
6. Clique sur le projet → "Settings" → "Networking" → "Generate Domain"
7. Tu obtiens une URL comme : https://pharmastock-server-xxxx.up.railway.app

### Étape 3 — Connecter l'application
1. Ouvre PharmaStock sur ton téléphone
2. Clique sur ton nom en haut à droite → Paramètres
3. Dans "URL du serveur", colle l'URL Railway
4. Clique "Enregistrer le serveur"
5. L'application se reconnecte → mode EN LIGNE ✅

## 🎨 Déploiement sur Render (gratuit)

### Étape 1 — Même chose que Railway pour GitHub

### Étape 2 — Déployer sur Render
1. Va sur render.com
2. Clique "Get Started" → connecte avec GitHub
3. Clique "New" → "Web Service"
4. Choisis "pharmastock-server"
5. Build Command : `npm install`
6. Start Command : `node server.js`
7. Clique "Create Web Service"
8. Attends 2 minutes → tu as une URL comme : https://pharmastock-server.onrender.com

### Étape 3 — Même chose que Railway pour l'app

## 🔑 Connexion par défaut
- Identifiant : admin
- Mot de passe : admin123
- ⚠️ Change le mot de passe après la première connexion !
