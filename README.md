<p align="center">
  <img src="https://cdn.bloume.chat/favicon.ico" alt="BloumeChat Logo" width="150"/>
</p>

<h1 align="center">BloumeChat Bot Template v2</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@bloume/chat"><img src="https://img.shields.io/npm/v/@bloume/chat.svg" alt="NPM Version" /></a>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
  <a href="https://bloumechat.com/developers"><img src="https://img.shields.io/badge/Portal-Développeurs-5865F2.svg" alt="Dev Portal" /></a>
</p>

Template de bot **BloumeChat** en TypeScript strict — architecture modulaire, cooldowns par commande, automod et support des alias.

---

## 🚀 Démarrage rapide

```bash
# 1. Cloner / copier ce répertoire
# 2. Installer les dépendances
npm install

# 3. Configurer le token
cp .env.sample .env
# → Éditer .env et renseigner BOT_TOKEN

# 4. Lancer le bot
npm start          # production (tsx)
npm run dev        # hot-reload (tsx watch)
npm run build      # compiler en JS (dist/)
npm run start:prod # exécuter le build
```

---

## 📁 Structure du projet

```
bloumechatbotexemple/
├── index.ts              ← Point d'entrée : charge commandes + events
├── types/
│   └── index.ts          ← Interfaces Command, BotEvent, CommandContext, BotConfig
├── util/
│   ├── logger.ts         ← Logger coloré avec timestamps
│   ├── cooldown.ts       ← CooldownManager (par commande + par utilisateur)
│   ├── settings.ts       ← SettingsManager (JSON par serveur, persistant)
│   └── slash.ts          ← Charge et déclare les commandes « / »
├── slash/                ← Commandes « / », boutons, menus et formulaires
│   ├── help.ts           ← Réponse visible seulement par la personne
│   ├── ping.ts           ← « Réfléchit… », puis la réponse
│   ├── ban.ts            ← Options, permission requise, confirmation par boutons
│   ├── poll.ts           ← Sondage avec des boutons
│   └── feedback.ts       ← Menu puis formulaire
├── events/
│   ├── interactionCreate.ts ← Aiguille commandes, clics et formulaires
│   ├── ready.ts          ← Connexion confirmée, présence initiale
│   ├── messageCreate.ts  ← Dispatcher de commandes (alias, cooldowns, guildOnly)
│   ├── automod.ts        ← Automodération (mots interdits, liens, caps)
│   ├── guildCreate.ts    ← Log lorsque le bot rejoint un nouveau serveur
│   ├── guildMemberAdd.ts ← Log d'arrivée d'un membre
│   └── guildMemberRemove.ts ← Log de départ
└── commands/
    ├── help.ts           ← Liste des commandes / aide détaillée
    ├── ping.ts           ← Latence + uptime
    ├── stats.ts          ← Statistiques du bot
    ├── ban.ts            ← Bannir un membre
    ├── kick.ts           ← Expulser un membre
    ├── warn.ts           ← Avertir un membre
    ├── clear.ts          ← Supprimer des messages en masse
    ├── serverinfo.ts     ← Informations du serveur
    ├── userinfo.ts       ← Informations d'un utilisateur
    ├── embed.ts          ← Envoyer un embed personnalisé
    ├── poll.ts           ← Créer un sondage avec réactions
    ├── suggest.ts        ← Soumettre une suggestion
    ├── say.ts            ← Faire parler le bot
    ├── join.ts           ← Rejoindre un salon vocal
    ├── play.ts           ← Jouer une piste audio (rejoint automatiquement)
    ├── pause.ts          ← Mettre en pause / reprendre la lecture
    ├── stop.ts           ← Arrêter la lecture
    └── leave.ts          ← Quitter le salon vocal
```

> **⚠️ FFmpeg requis pour les commandes vocales** — `play.ts` décode l'audio via **FFmpeg** : installez-le sur la machine qui exécute le bot ([ffmpeg.org/download.html](https://ffmpeg.org/download.html)), ou ajoutez le paquet npm `ffmpeg-static` à ce projet. Voir le guide **[Salons vocaux](https://dev.bloume.chat/guide/voice)** de la documentation du SDK pour le détail.

---

## ⚙️ Ajouter une commande

Créez un fichier dans `commands/` qui exporte un objet `Command` :

```typescript
// commands/macommande.ts
import type { Command, CommandContext } from "../types";

const command: Command = {
    name: "macommande",
    description: "Fait quelque chose d'utile.",
    aliases: ["mc"],           // optionnel
    usage: "<texte>",          // optionnel
    cooldown: 5,               // secondes
    guildOnly: true,           // optionnel
    async execute({ client, message, args, prefix }) {
        await message.reply(`Vous avez dit : ${args.join(" ")}`);
    },
};

export default command;
```

La commande est **automatiquement chargée** au démarrage — aucun import manuel requis.

---

## ⚡ Ajouter une commande « / »

Créez un fichier dans `slash/` : la commande apparaît dans le chat dès que le bot redémarre.

```typescript
// slash/bonjour.ts
import { ActionRowBuilder, ButtonBuilder } from "@bloume/chat";
import type { SlashCommand } from "../types";

const command: SlashCommand = {
    data: { name: "bonjour", description: "Dit bonjour" },
    async execute(i) {
        await i.reply({
            content: `Bonjour ${i.user.username} !`,
            components: [new ActionRowBuilder(new ButtonBuilder({ customId: "bonjour:merci", label: "Merci", style: "success" }))],
        });
    },
    // Le customId commence par le nom de la commande.
    async onComponent(i) {
        await i.reply({ content: "Avec plaisir !", ephemeral: true });
    },
};

export default command;
```

> Le bot a 3 secondes pour donner sa première réponse. S'il lui faut plus de temps : `await i.deferReply()`, puis `await i.editReply("…")`.

---

## ⚙️ Ajouter un événement

```typescript
// events/monEvent.ts
import type { BotEvent } from "../types";

const event: BotEvent = {
    name: "presenceUpdate",
    once: false,
    async execute(client, data) {
        // ...
    },
};

export default event;
```

---

## 🔑 Variables d'environnement

| Variable     | Obligatoire | Défaut | Description                        |
|--------------|:-----------:|--------|------------------------------------|
| `BOT_TOKEN`  | ✅          | —      | Token du bot (portail développeurs)|
| `BOT_PREFIX` | ❌          | `!`    | Préfixe des commandes              |
| `OWNER_ID`   | ❌          | —      | Votre ID utilisateur               |

---

## 📖 Documentation SDK

La documentation complète du SDK `@bloume/chat` est disponible dans le dossier [`docs/`](./docs/).

* 🇫🇷 [Documentation en Français](./docs/README-fr.md)
* 🇬🇧 [Documentation in English](./docs/README-en.md)

---

<p align="center">Fait avec ❤️ par l'équipe BloumeChat</p>
