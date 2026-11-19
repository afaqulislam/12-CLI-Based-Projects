export const ENEMY_TYPES = ["Skeleton", "Alien", "Zombie"] as const;

export type EnemyType = (typeof ENEMY_TYPES)[number];

export interface EnemyProfile {
  readonly health: number;
  readonly damage: number;
  readonly description: string;
}

export const ENEMIES: Record<EnemyType, EnemyProfile> = {
  Skeleton: { health: 60, damage: 15, description: "a rattling skeleton" },
  Alien: { health: 80, damage: 20, description: "a hostile alien" },
  Zombie: { health: 100, damage: 25, description: "a shambling zombie" },
};

export const PLAYER_MAX_HEALTH = 100;
export const HEAL_AMOUNT = 30;
export const PLAYER_ATTACK_MIN = 20;
export const PLAYER_ATTACK_SPREAD = 16;
export const PLAYER_HIT_CHANCE = 0.8;

export type Action = "attack" | "heal" | "flee";
export type Outcome = "ongoing" | "victory" | "defeat" | "fled";

export interface AdventureOptions {
  playerName: string;
  enemyType: EnemyType;
  rng?: () => number;
  playerHealth?: number;
}

export interface TurnResult {
  readonly action: Action;
  readonly outcome: Outcome;
  readonly message: string;
  readonly playerHealth: number;
  readonly enemyHealth: number;
}

export class GameError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GameError";
  }
}

function normalizePlayerName(name: string): string {
  if (typeof name !== "string") {
    throw new GameError("Player name must be text.");
  }

  const trimmed = name.trim();

  if (trimmed.length < 2) {
    throw new GameError("Player name must be at least 2 characters long.");
  }

  if (trimmed.length > 40) {
    throw new GameError("Player name cannot exceed 40 characters.");
  }

  return trimmed;
}

export class AdventureGame {
  readonly playerName: string;
  readonly enemyType: EnemyType;
  readonly enemyProfile: EnemyProfile;

  private readonly rng: () => number;
  private playerHealthValue: number;
  private enemyHealthValue: number;
  private result: Outcome = "ongoing";
  private lastMessage: string;

  constructor(options: AdventureOptions) {
    this.playerName = normalizePlayerName(options.playerName);

    if (!Object.hasOwn(ENEMIES, options.enemyType)) {
      throw new GameError(`Unknown enemy type: ${String(options.enemyType)}`);
    }

    this.enemyType = options.enemyType;
    this.enemyProfile = ENEMIES[options.enemyType];

    const startingHealth = options.playerHealth ?? PLAYER_MAX_HEALTH;

    if (
      !Number.isFinite(startingHealth) ||
      startingHealth <= 0 ||
      startingHealth > PLAYER_MAX_HEALTH
    ) {
      throw new GameError(`Player health must be a number between 1 and ${PLAYER_MAX_HEALTH}.`);
    }

    this.playerHealthValue = Math.round(startingHealth);
    this.enemyHealthValue = this.enemyProfile.health;
    this.rng = options.rng ?? Math.random;
    this.lastMessage = `${this.playerName} faces ${this.enemyProfile.description}!`;
  }

  get playerHealth(): number {
    return this.playerHealthValue;
  }

  get enemyHealth(): number {
    return this.enemyHealthValue;
  }

  get outcome(): Outcome {
    return this.result;
  }

  get isOver(): boolean {
    return this.result !== "ongoing";
  }

  get message(): string {
    return this.lastMessage;
  }

  act(action: Action): TurnResult {
    if (this.isOver) {
      throw new GameError("The battle is already over.");
    }

    switch (action) {
      case "attack":
        return this.attack();
      case "heal":
        return this.heal();
      case "flee":
        return this.flee();
      default:
        throw new GameError(`Unknown action: ${String(action)}`);
    }
  }

  private roll(): number {
    const value = this.rng();

    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new GameError("Random source must return a finite number.");
    }

    return Math.min(0.999999, Math.max(0, value));
  }

  private attack(): TurnResult {
    const parts: string[] = [];

    if (this.roll() < PLAYER_HIT_CHANCE) {
      const damage = PLAYER_ATTACK_MIN + Math.floor(this.roll() * PLAYER_ATTACK_SPREAD);
      this.enemyHealthValue = Math.max(0, this.enemyHealthValue - damage);
      parts.push(`${this.playerName} hits ${this.enemyType} for ${damage} damage.`);

      if (this.enemyHealthValue === 0) {
        this.result = "victory";
        parts.push(`${this.enemyType} is defeated!`);
        return this.finish("attack", parts);
      }
    } else {
      parts.push(`${this.playerName} misses ${this.enemyType}.`);
    }

    this.enemyRetaliates(parts);
    return this.finish("attack", parts);
  }

  private heal(): TurnResult {
    const parts: string[] = [];
    const healed = Math.min(HEAL_AMOUNT, PLAYER_MAX_HEALTH - this.playerHealthValue);
    this.playerHealthValue = Math.min(PLAYER_MAX_HEALTH, this.playerHealthValue + HEAL_AMOUNT);

    parts.push(
      healed > 0
        ? `${this.playerName} drinks a potion and restores ${healed} health.`
        : `${this.playerName} is already at full health.`,
    );

    this.enemyRetaliates(parts);
    return this.finish("heal", parts);
  }

  private flee(): TurnResult {
    this.result = "fled";
    return this.finish("flee", [`${this.playerName} escapes from ${this.enemyType}.`]);
  }

  private enemyRetaliates(parts: string[]): void {
    if (this.enemyHealthValue === 0) {
      return;
    }

    this.playerHealthValue = Math.max(0, this.playerHealthValue - this.enemyProfile.damage);
    parts.push(`${this.enemyType} strikes back for ${this.enemyProfile.damage} damage.`);

    if (this.playerHealthValue === 0) {
      this.result = "defeat";
      parts.push(`${this.playerName} has been defeated.`);
    }
  }

  private finish(action: Action, parts: string[]): TurnResult {
    this.lastMessage = parts.join(" ");

    return {
      action,
      outcome: this.result,
      message: this.lastMessage,
      playerHealth: this.playerHealthValue,
      enemyHealth: this.enemyHealthValue,
    };
  }
}
