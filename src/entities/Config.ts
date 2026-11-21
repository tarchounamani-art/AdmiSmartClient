import type { User } from "./User";

export type ConfigLanguage = "EN" | "FR";
export type ConfigLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type ConfigDifficulty = "1" | "2" | "3";

export interface CreateConfigPayload {
	language: ConfigLanguage;
	description: string;
	questionsPerLevel: Record<ConfigLevel, number>;
	questionsPerDifficulty: Record<ConfigDifficulty, number>;
	difficultyWeights: Record<ConfigDifficulty, number>;
	levelWeights: Record<ConfigLevel, number>;
	levelPercentageThresholds: Record<ConfigLevel, number>;
	duration: number;
}

export interface Config {
	id: number;
	createdBy: User | null;
	description: string | null;
	language: ConfigLanguage;
	questionsPerLevel: Partial<Record<ConfigLevel, number>> | null;
	questionsPerDifficulty: Record<string, number> | null;
	difficultyWeights: Record<string, number> | null;
	numberOfQuestions?: number;
	levelWeights: Partial<Record<ConfigLevel, number>> | null;
	levelPercentageThresholds: Partial<Record<ConfigLevel, number>> | null;
	duration: number;
	version: number;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}
