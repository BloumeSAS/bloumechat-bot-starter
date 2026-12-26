import { readdirSync } from "fs";
import { join } from "path";
import type { BloumeChat } from "@bloume/chat";
import type { SlashCommand } from "../types";
import { logger } from "./logger";

/** Commandes « / » par nom. */
export const slashCommands = new Map<string, SlashCommand>();

/** Charge le dossier `slash/` et déclare ses commandes : elles sont envoyées à BloumeChat pendant la connexion. */
export function loadSlashCommands(client: BloumeChat): void {
    const dir = join(__dirname, "..", "slash");
    for (const file of readdirSync(dir).filter(name => /\.[tj]s$/.test(name))) {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const command: SlashCommand | undefined = require(join(dir, file)).default;
        if (!command?.data?.name) {
            logger.warn(`Skipping slash/${file}: missing data`);
            continue;
        }
        slashCommands.set(command.data.name, command);
    }
    void client.commands.register(...[...slashCommands.values()].map(({ data }) => data));
    logger.success(`${slashCommands.size} slash command(s) declared`);
}
