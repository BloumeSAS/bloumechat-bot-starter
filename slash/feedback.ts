import { ActionRowBuilder, ModalBuilder, SelectMenuBuilder } from "@bloume/chat";
import type { SlashCommand } from "../types";

const TOPICS = { bug: "🐛 Un problème", idea: "💡 Une idée", other: "💬 Autre chose" } as const;

const command: SlashCommand = {
    data: { name: "feedback", description: "Donne votre avis avec un menu et un formulaire" },

    async execute(i) {
        const menu = new SelectMenuBuilder({ customId: "feedback:topic", placeholder: "De quoi s'agit-il ?" });
        menu.addOptions(...Object.entries(TOPICS).map(([value, label]) => ({ value, label })));
        await i.reply({ content: "Choisissez un sujet :", components: [new ActionRowBuilder(menu)], ephemeral: true });
    },

    async onComponent(i) {
        if (!i.isSelect()) return;
        await i.showModal(
            new ModalBuilder({ customId: `feedback:${i.values[0]}`, title: "Votre avis" }).addFields(
                { customId: "title", label: "Titre", maxLength: 80 },
                { customId: "text", label: "Détails", style: "paragraph", required: false, maxLength: 1000 }
            )
        );
    },

    async onModal(i) {
        const topic = TOPICS[i.customId.split(":")[1] as keyof typeof TOPICS] ?? TOPICS.other;
        console.log(`[feedback] ${topic} / ${i.user.username} : ${i.getField("title")} : ${i.getField("text")}`);
        await i.update({ content: `✅ Merci **${i.user.username}**, votre avis est bien arrivé.`, components: [] });
    },
};

export default command;
