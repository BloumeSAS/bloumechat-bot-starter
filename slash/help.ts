import { EmbedBuilder } from "@bloume/chat";
import type { SlashCommand } from "../types";
import { slashCommands } from "../util/slash";

const command: SlashCommand = {
    data: { name: "help", description: "Affiche les commandes du bot" },
    async execute(i) {
        const embed = new EmbedBuilder()
            .setTitle("📋 Commandes du bot")
            .setColor("#5E72E4")
            .setDescription([...slashCommands.values()].map(({ data }) => `**/${data.name}** : ${data.description}`).join("\n"));
        // Visible seulement par la personne qui a demandé l'aide.
        await i.reply({ embeds: [embed], ephemeral: true });
    },
};

export default command;
