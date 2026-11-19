import { describe, expect, it } from "vitest";
import {
  AdventureGame,
  ENEMIES,
  ENEMY_TYPES,
  GameError,
  HEAL_AMOUNT,
  PLAYER_MAX_HEALTH,
  type Action,
  type AdventureOptions,
  type EnemyType,
} from "../src/game.js";

function sequence(...values: number[]): () => number {
  let index = 0;
  return () => values[Math.min(index++, values.length - 1)] ?? 0;
}

function createGame(overrides: Partial<AdventureOptions> = {}): AdventureGame {
  return new AdventureGame({
    playerName: "Afaq",
    enemyType: "Skeleton",
    rng: () => 0,
    ...overrides,
  });
}

describe("AdventureGame setup", () => {
  it("starts with full player health and the enemy's health", () => {
    const game = createGame();

    expect(game.playerHealth).toBe(PLAYER_MAX_HEALTH);
    expect(game.enemyHealth).toBe(ENEMIES.Skeleton.health);
    expect(game.outcome).toBe("ongoing");
    expect(game.isOver).toBe(false);
  });

  it("supports every enemy type", () => {
    for (const enemyType of ENEMY_TYPES) {
      const game = createGame({ enemyType });
      expect(game.enemyHealth).toBe(ENEMIES[enemyType].health);
    }
  });

  it("rejects invalid configuration", () => {
    expect(() => createGame({ playerName: "A" })).toThrow(GameError);
    expect(() => createGame({ playerHealth: 0 })).toThrow(GameError);
    expect(() => createGame({ playerHealth: PLAYER_MAX_HEALTH + 1 })).toThrow(GameError);
    expect(() => createGame({ enemyType: "Dragon" as EnemyType })).toThrow(/unknown enemy/i);
  });
});

describe("attacking", () => {
  it("damages the enemy and takes a counterattack", () => {
    const game = createGame();
    const result = game.act("attack");

    expect(result.message).toContain("hits Skeleton for 20 damage");
    expect(game.enemyHealth).toBe(40);
    expect(game.playerHealth).toBe(PLAYER_MAX_HEALTH - ENEMIES.Skeleton.damage);
    expect(game.outcome).toBe("ongoing");
  });

  it("wins after enough hits without taking the final counterattack", () => {
    const game = createGame();

    game.act("attack");
    game.act("attack");
    const final = game.act("attack");

    expect(final.outcome).toBe("victory");
    expect(game.enemyHealth).toBe(0);
    expect(game.playerHealth).toBe(PLAYER_MAX_HEALTH - ENEMIES.Skeleton.damage * 2);
    expect(game.isOver).toBe(true);
  });

  it("misses when the roll is high and still takes damage", () => {
    const game = createGame({ rng: sequence(0.9) });
    const result = game.act("attack");

    expect(result.message).toContain("misses Skeleton");
    expect(game.enemyHealth).toBe(ENEMIES.Skeleton.health);
    expect(game.playerHealth).toBe(PLAYER_MAX_HEALTH - ENEMIES.Skeleton.damage);
  });

  it("can be defeated", () => {
    const game = createGame({ playerHealth: 10 });
    const result = game.act("attack");

    expect(result.outcome).toBe("defeat");
    expect(game.playerHealth).toBe(0);
    expect(result.message).toContain("has been defeated");
  });
});

describe("healing", () => {
  it("restores health and still takes a counterattack", () => {
    const game = createGame({ playerHealth: 50 });
    const result = game.act("heal");

    expect(result.message).toContain(`restores ${HEAL_AMOUNT} health`);
    expect(game.playerHealth).toBe(80 - ENEMIES.Skeleton.damage);
  });

  it("caps healing at the maximum health", () => {
    const game = createGame({ playerHealth: 90 });
    const result = game.act("heal");

    expect(result.message).toContain("restores 10 health");
    expect(game.playerHealth).toBe(PLAYER_MAX_HEALTH - ENEMIES.Skeleton.damage);
  });
});

describe("fleeing", () => {
  it("ends the battle immediately", () => {
    const game = createGame();
    const result = game.act("flee");

    expect(result.outcome).toBe("fled");
    expect(game.isOver).toBe(true);
    expect(game.playerHealth).toBe(PLAYER_MAX_HEALTH);
  });
});

describe("guard rails", () => {
  it("refuses actions after the battle ends", () => {
    const game = createGame();
    game.act("flee");
    expect(() => game.act("attack")).toThrow(/already over/i);
  });

  it("rejects unknown actions and bad random sources", () => {
    const game = createGame();
    expect(() => game.act("dance" as Action)).toThrow(/unknown action/i);

    const broken = createGame({ rng: () => Number.NaN });
    expect(() => broken.act("attack")).toThrow(/finite number/i);
  });
});
