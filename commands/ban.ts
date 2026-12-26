import type { Command, CommandContext } from "../types";

const command: Command = {
    name: "ban",
    description: "Bannit un membre du serveur.",
    aliases: ["bannir"],
    usage: "<@utilisateur|id> [raison]",
    examples: ["ban @User Spam répété", "ban abc123 Comportement toxique"],
    cooldown: 5,
    guildOnly: true,
    async execute({ client, message, args }: CommandContext) {
        if (!message.serverId) return;

        if (!args[0]) {
            await message.reply(`❌ Usage : \`!ban @utilisateur [raison]\``);
            return;
        }

        // Extract ID from mention <@id> / <@!id> or raw ID
        const userId = args[0].replace(/^<@!?/, "").replace(/>$/, "");
        if (!userId) {
            await message.reply("❌ Mention ou ID invalide.");
            return;
        }

        // Prevent self-ban
        if (userId === message.author.id) {
            await message.reply("❌ Vous ne pouvez pas vous bannir vous-même.");
            return;
        }

        const reason = args.slice(1).join(" ") || "Aucune raison fournie";

        try {
            const member = await client.members.fetch(message.serverId, userId);
            await member.ban({ reason });

            await message.reply(`✅ <@${userId}> a été banni. Raison : **${reason}**`);
        } catch {
            await message.reply("❌ Impossible de bannir cet utilisateur (permissions manquantes ?).");
        }
    },
};

export default command;
