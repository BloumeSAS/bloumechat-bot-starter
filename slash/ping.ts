import type { SlashCommand } from "../types";

const command: SlashCommand = {
    data: { name: "ping", description: "Mesure le temps de réponse du bot" },
    async execute(i) {
        const start = Date.now();
        await i.deferReply();
        await i.editReply(`🏓 **Pong !** ${Date.now() - start} ms`);
    },
};

export default command;
