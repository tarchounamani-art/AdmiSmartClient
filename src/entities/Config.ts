import type { User } from "./User";

export type ConfigLanguage = "EN" | "FR" | "AR";
export type ConfigLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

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
