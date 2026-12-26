import { ActionRowBuilder, BloumeChatGatewayError, ButtonBuilder, PermissionFlags } from "@bloume/chat";
import type { SlashCommand } from "../types";

const command: SlashCommand = {
    data: {
        name: "ban",
        description: "Bannit un membre du serveur",
        // Les personnes sans cette permission ne voient pas la commande.
        requiredPermissions: PermissionFlags.BAN_MEMBERS,
        dmAllowed: false,
        options: [
            { name: "membre", description: "La personne à bannir", type: "user", required: true },
            { name: "raison", description: "Pourquoi", type: "string", maxLength: 60 },
        ],
    },

    async execute(i) {
        const target = i.options.getUser("membre");
        if (!target) return;
        if (target.id === i.user.id) {
            await i.reply({ content: "❌ Vous ne pouvez pas vous bannir vous-même.", ephemeral: true });
            return;
        }
        const reason = i.options.getString("raison") ?? "Aucune raison donnée";
        await i.reply({
            content: `Bannir **${target.name}** ? Raison : ${reason}`,
            ephemeral: true,
            components: [
                new ActionRowBuilder(
                    // Le customId revient au clic : il porte ce dont on a besoin (100 caractères au plus).
                    new ButtonBuilder({ customId: `ban:yes:${target.id}:${reason}`, label: "Bannir", style: "danger" }),
                    new ButtonBuilder({ customId: "ban:no", label: "Annuler" })
                ),
            ],
        });
    },

    async onComponent(i) {
        const [, choice, userId, ...reason] = i.customId.split(":");
        if (choice !== "yes" || !userId || !i.serverId) {
            await i.update({ content: "Bannissement annulé.", components: [] });
            return;
        }
        if (!i.hasPermission(PermissionFlags.BAN_MEMBERS)) {
            await i.update({ content: "❌ Vous n'avez plus la permission de bannir.", components: [] });
            return;
        }
        try {
            const member = await i.client.members.fetch(i.serverId, userId);
            await member.ban({ reason: reason.join(":") });
            await i.update({ content: `✅ **${member.user.username}** a été banni.`, components: [] });
        } catch (error) {
            const detail = error instanceof BloumeChatGatewayError ? ` (${error.code})` : "";
            await i.update({ content: `❌ Le bannissement a été refusé${detail}.`, components: [] });
        }
    },
};

export default command;
