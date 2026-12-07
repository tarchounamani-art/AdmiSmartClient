import type { User } from "./User";

export type MainQuestionType = "QCM" | "QROC" | "WRITING" | "MEDIA";
export type MainRecordingType = "AUDIO" | "VIDEO";
export type ConfigMainLanguage = "FR" | "EN";
export type QuestionsPerType = Record<MainQuestionType, number>;

export interface CreateConfigMainPayload {
	language: ConfigMainLanguage;
	programId: number;
	description?: string;
	questionsPerType: QuestionsPerType;
	questionsPrompt?: string;
	mediaQuestionPrompt?: string;
	mediaType: MainRecordingType;
	minDurationSeconds: number;
	maxDurationSeconds: number;
	duration: number;
	version?: number;
	isActive?: boolean;
}

export interface ConfigMain {
	id: number;
	language: ConfigMainLanguage | null;
	program: { id: number; name: string } | null;
	description: string | null;
	questionsPerType: QuestionsPerType | null;
	questionsPrompt: string | null;
	mediaQuestionPrompt: string | null;
	mediaType: MainRecordingType;
	minDurationSeconds: number;
	maxDurationSeconds: number;
	createdBy: User | null;
	createdAt: string;
	updatedAt: string;
	duration: number;
	version: number;
	isActive: boolean;
}