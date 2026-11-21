import type { User } from "./User";

export type MainQuestionType = "QCM" | "QROC" | "WRITING";
export type QuestionsPerType = Record<MainQuestionType, number>;

export interface CreateConfigMainPayload {
	description?: string;
	questionsPerType: QuestionsPerType;
	questionsPrompt?: string;
	duration: number;
	version?: number;
	isActive?: boolean;
}

export interface ConfigMain {
	id: number;
	description: string | null;
	questionsPerType: QuestionsPerType | null;
	questionsPrompt: string | null;
	createdBy: User | null;
	createdAt: string;
	updatedAt: string;
	duration: number;
	version: number;
	isActive: boolean;
}