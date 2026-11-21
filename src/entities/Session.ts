export type TestLanguage = "EN" | "FR" | "AR";
export type TestCategory = "CECRL" | "MAIN_TEST";
export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface StartTestPayload {
  language: TestLanguage;
  testCategory: TestCategory;
  programId?: number;
}

export interface SessionConfigSummary {
  id: number;
  version: number;
  description: string | null;
  language?: TestLanguage;
}

export interface CandidateTestSession {
  id: number;
  language: TestLanguage | null;
  testCategory: TestCategory;
  completed: boolean;
  CECRL_Score: number | null;
  CECRL_LEVEL: CefrLevel | null;
  createdAt: string;
  updatedAt: string;
  config: SessionConfigSummary | null;
  configMain: SessionConfigSummary | null;
}

export interface SessionQuestionOption {
  id: number;
  text: string;
}

export interface SessionQuestionForTest {
  id: number;
  sessionId: number;
  order: number;
  question: {
    id: number;
    text: string;
    language: TestLanguage;
    languageLevel: CefrLevel;
    questionType: string;
    questionCategory: TestCategory;
    difficulty: number;
    options: SessionQuestionOption[];
  };
}

export interface SubmitTestAnswer {
  questionId: number;
  selectedOptionsIds: number[];
}

export interface SubmitTestResult {
  sessionId: number;
  language: TestLanguage;
  testCategory: TestCategory;
  completed: boolean;
  CECRL_Score: number;
  CECRL_LEVEL: CefrLevel | null;
  totalScore: number;
  maxScore: number;
  levelScores: Record<string, { earned: number; max: number }>;
  levelPercentages: Record<string, number>;
}

export interface StartedTestSession extends CandidateTestSession {
  config: SessionConfigSummary | null;
}