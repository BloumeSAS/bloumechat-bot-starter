import type { BloumeChat, Interaction } from "@bloume/chat";
import type { BotEvent } from "../types";
import { logger } from "../util/logger";
import { slashCommands } from "../util/slash";

/** Le `customId` des boutons, menus et formulaires commence par le nom de la commande : « poll:2 ». */
async function dispatch(i: Interaction): Promise<void> {
    if (i.isCommand()) return slashCommands.get(i.commandName)?.execute(i);
    if (i.isButton() || i.isSelect()) return slashCommands.get(i.customId.split(":")[0])?.onComponent?.(i);
    if (i.isModal()) return slashCommands.get(i.customId.split(":")[0])?.onModal?.(i);
}

const event: BotEvent<[Interaction]> = {
    name: "interactionCreate",
    async execute(_client: BloumeChat, i: Interaction) {
        try {
            await dispatch(i);
        } catch (err) {
            logger.error("Error in interaction:", err);
            const answer = { content: "❌ Une erreur est survenue.", ephemeral: true };
            await (i.answered ? i.followUp(answer) : i.reply(answer)).catch(() => {});
        }
    },
};

export default event;
