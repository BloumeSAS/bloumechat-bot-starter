import { ActionRowBuilder, ButtonBuilder } from "@bloume/chat";
import type { SlashCommand } from "../types";

interface Vote {
    question: string;
    options: string[];
    /** id de la personne → numéro de sa réponse */
    choices: Map<string, number>;
    ownerId: string;
}

/** Votes par message. En mémoire : ils repartent de zéro quand le bot redémarre. */
const votes = new Map<string, Vote>();

function render({ question, options, choices }: Vote, isClosed = false) {
    const total = choices.size;
    const lines = options.map((option, index) => {
        const count = [...choices.values()].filter(choice => choice === index).length;
        const filled = total ? Math.round((count / total) * 10) : 0;
        return `${option}\n${"🟦".repeat(filled)}${"⬜".repeat(10 - filled)} ${count}`;
    });
    return {
        content: `📊 **${question}**\n\n${lines.join("\n\n")}\n\n${total} vote${total > 1 ? "s" : ""}${isClosed ? " · Terminé" : ""}`,
        components: [
            new ActionRowBuilder(...options.map((label, index) => new ButtonBuilder({ customId: `poll:${index}`, label, style: "primary", disabled: isClosed }))),
            ...(isClosed ? [] : [new ActionRowBuilder(new ButtonBuilder({ customId: "poll:close", label: "Terminer", style: "danger" }))]),
        ],
    };
}

const command: SlashCommand = {
    data: {
        name: "poll",
        description: "Crée un sondage avec des boutons",
        options: [
            { name: "question", description: "Ce que vous demandez", type: "string", required: true, maxLength: 200 },
            ...[1, 2, 3, 4].map(n => ({ name: `choix${n}`, description: `Réponse ${n}`, type: "string" as const, required: n <= 2, maxLength: 60 })),
        ],
    },

    async execute(i) {
        const options = [1, 2, 3, 4].map(n => i.options.getString(`choix${n}`)).filter((text): text is string => !!text);
        const vote: Vote = { question: i.options.getString("question") ?? "", options, choices: new Map(), ownerId: i.user.id };
        const messageId = await i.reply(render(vote));
        if (messageId) votes.set(messageId, vote);
    },

    async onComponent(i) {
        const vote = i.message && votes.get(i.message.id);
        if (!vote) {
            await i.reply({ content: "Ce sondage est terminé.", ephemeral: true });
            return;
        }
        const choice = i.customId.split(":")[1];
        if (choice === "close") {
            if (i.user.id !== vote.ownerId) {
                await i.reply({ content: "Seule la personne qui a créé le sondage peut le terminer.", ephemeral: true });
                return;
            }
            votes.delete(i.message!.id);
            await i.update(render(vote, true));
            return;
        }
        vote.choices.set(i.user.id, Number(choice));
        await i.update(render(vote));
    },
};

export default command;
