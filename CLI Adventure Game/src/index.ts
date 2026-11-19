#!/usr/bin/env node
import inquirer from "inquirer";
import {
  AdventureGame,
  ENEMIES,
  ENEMY_TYPES,
  GameError,
  HEAL_AMOUNT,
  PLAYER_MAX_HEALTH,
  type Action,
  type EnemyType,
} from "./game.js";

function healthBar(value: number, max: number, width = 20): string {
  const filled = Math.round((Math.max(0, value) / max) * width);
  return `[${"#".repeat(filled)}${"-".repeat(width - filled)}]`;
}

function renderStatus(game: AdventureGame): void {
  console.log(
    `\n${game.playerName}: ${healthBar(game.playerHealth, PLAYER_MAX_HEALTH)} ${game.playerHealth}/${PLAYER_MAX_HEALTH}`,
  );
  console.log(
    `${game.enemyType}: ${healthBar(game.enemyHealth, game.enemyProfile.health)} ${game.enemyHealth}/${game.enemyProfile.health}\n`,
  );
}

async function main(): Promise<void> {
  console.log("\n=== CLI Adventure Game ===");
  console.log("Defeat the enemy before it defeats you!\n");

  let playing = true;

  while (playing) {
    const { playerName } = await inquirer.prompt<{ playerName: string }>([
      {
        name: "playerName",
        type: "input",
        message: "Enter your hero's name:",
        validate: (input: unknown) =>
          typeof input === "string" && input.trim().length >= 2
            ? true
            : "Enter a name with at least 2 characters.",
      },
    ]);

    const { enemyType } = await inquirer.prompt<{ enemyType: EnemyType }>([
      {
        name: "enemyType",
        type: "list",
        message: "Choose your enemy:",
        loop: false,
        choices: ENEMY_TYPES.map((type) => ({
          name: `${type} — ${ENEMIES[type].description} (${ENEMIES[type].health} HP, ${ENEMIES[type].damage} damage)`,
          value: type,
        })),
      },
    ]);

    const game = new AdventureGame({ playerName, enemyType });

    console.log(`\n${game.message}`);
    renderStatus(game);

    while (!game.isOver) {
      const { action } = await inquirer.prompt<{ action: Action }>([
        {
          name: "action",
          type: "list",
          message: "What will you do?",
          loop: false,
          choices: [
            { name: "Attack", value: "attack" },
            { name: `Drink potion (+${HEAL_AMOUNT} HP)`, value: "heal" },
            { name: "Flee", value: "flee" },
          ],
        },
      ]);

      try {
        const result = game.act(action);
        console.log(`\n${result.message}`);
        renderStatus(game);
      } catch (error) {
        if (error instanceof GameError) {
          console.error(`\n${error.message}\n`);
        } else {
          throw error;
        }
      }
    }

    const outcomes: Record<string, string> = {
      victory: `Victory! ${game.playerName} defeated the ${game.enemyType}.`,
      defeat: `Defeat... ${game.playerName} fell to the ${game.enemyType}.`,
      fled: `${game.playerName} fled from the ${game.enemyType}.`,
      ongoing: "The battle continues.",
    };

    console.log(`\n${outcomes[game.outcome] ?? ""}\n`);

    const { again } = await inquirer.prompt<{ again: boolean }>([
      {
        name: "again",
        type: "confirm",
        message: "Play again?",
        default: true,
      },
    ]);

    playing = again;
  }

  console.log("Thanks for playing. Goodbye!\n");
}

main().catch((error: unknown) => {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.log("\nGoodbye!\n");
    process.exit(0);
  }
  console.error("Unexpected error:", error);
  process.exit(1);
});
