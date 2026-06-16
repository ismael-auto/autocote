# AutoCôte

Algorithme d'achat/revente voiture d'occasion basé sur les cotes réelles du marché français.

## Structure

```
autocote/
├── server.js          ← Backend Node.js (Express + Anthropic)
├── package.json
├── .env.example       ← Modèle de config
├── .gitignore
└── public/
    └── index.html     ← Front-end servi par Express
```

## Installation

### 1. Installe les dépendances

```bash
npm install
```

### 2. Configure ta clé API

```bash
cp .env.example .env
```

Édite `.env` et remplace la valeur de `ANTHROPIC_API_KEY` par ta vraie clé.
Tu la trouves sur : https://console.anthropic.com/settings/keys

```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxx
PORT=3000
```

### 3. Lance le serveur

```bash
npm start
```

Ouvre ensuite http://localhost:3000 dans ton navigateur.

### Mode développement (rechargement auto)

```bash
npm run dev
```

## Déploiement en ligne

### Option A — Railway (le plus simple, gratuit)

1. Crée un compte sur https://railway.app
2. "New Project" → "Deploy from GitHub repo"
3. Ajoute la variable d'environnement `ANTHROPIC_API_KEY` dans les settings
4. C'est en ligne automatiquement avec un domaine `.railway.app`

### Option B — Render

1. Crée un compte sur https://render.com
2. "New Web Service" → connecte ton repo GitHub
3. Build command : `npm install`
4. Start command : `npm start`
5. Ajoute `ANTHROPIC_API_KEY` dans Environment Variables

### Option C — VPS (OVH, Hetzner...)

```bash
git clone <ton-repo>
cd autocote
npm install
cp .env.example .env
# édite .env avec ta clé
npm install -g pm2
pm2 start server.js --name autocote
pm2 save
```

Configure ensuite Nginx comme reverse proxy vers le port 3000.

## Sécurité

- La clé API reste côté serveur, jamais exposée au navigateur
- Le fichier `.env` est dans `.gitignore` → ne sera jamais committé
- En production, configure `CORS` pour n'autoriser que ton domaine
