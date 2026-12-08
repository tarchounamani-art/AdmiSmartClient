export type TestLanguage = "EN" | "FR" | "AR";
export type TestCategory = "CECRL" | "MAIN_TEST";
export type SessionStatus = "IN_PROGRESS" | "COMPLETED" | "ABANDONED" | "EXPIRED";
export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface CandidateProfile {
  userId: number;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
  };
  educationLevel: string | null;
  interest: string | null;
  CECRL_EN_LEVEL: string | null;
  CECRL_EN_SCORE: number | null;
  CECRL_FR_LEVEL: string | null;
  CECRL_FR_SCORE: number | null;
  AI_SCORE: number | null;
  JURY_SCORE: number | null;
  FINAL_SCORE: number | null;
  CECRL_EN_COMPLETED: boolean;
  CECRL_FR_COMPLETED: boolean;
  MAIN_TEST_COMPLETED: boolean;
  CREATED_AT: string;
  UPDATED_AT: string;
  sessions: Array<{
    id: number;
    testCategory: TestCategory;
    language: TestLanguage | null;
    completed: boolean;
    status: SessionStatus;
    score: number | null;
    level: CefrLevel | null;
    createdAt: string;
    updatedAt: string;
  }>;
}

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
  duration?: number;
}

export interface CandidateTestSession {
  id: number;
  language: TestLanguage | null;
  testCategory: TestCategory;
  completed: boolean;
  status: SessionStatus;
  startedAt: string | null;
  expiresAt: string | null;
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
  selectedOptionIds?: number[];
  textAnswer?: string | null;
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

export type MainTestRecordingMode = "AUDIO" | "VIDEO";

export interface MainTestRecordingConfig {
  mode: MainTestRecordingMode;
  minDurationSeconds: number;
  maxDurationSeconds: number;
}

/** Flat question shape returned by the MAIN_TEST session endpoint. */
export interface MainTestMediaQuestion {
  sessionQuestionId: number;
  id: number;
  order: number;
  text: string;
  language: TestLanguage;
  instructions?: string | null;
  questionType: "MEDIA";
  recordingConfig: MainTestRecordingConfig;
  hasRecording: boolean;
  mediaType: MainTestRecordingMode | null;
  mediaDuration: number | null;
  transcriptionStatus: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | null;
  transcription?: string | null;
  transcriptionPrecision?: number | null;
}

export type MainTestQuestionType = "QCM" | "QROC" | "WRITING" | "MEDIA";

export interface MainTestSessionQuestion extends Omit<MainTestMediaQuestion, "recordingConfig" | "questionType"> {
  questionType: MainTestQuestionType;
  questionCategory: TestCategory;
  options: SessionQuestionOption[];
  selectedOptionIds: number[];
  textAnswer: string | null;
  minLength: number | null;
  maxLength: number | null;
  recordingConfig?: MainTestRecordingConfig;
}

export interface MainTestSessionQuestionsResult {
  sessionId: number;
  testCategory: TestCategory;
  language: TestLanguage | null;
  completed: boolean;
  status: SessionStatus;
  startedAt: string | null;
  expiresAt: string | null;
  questions: MainTestSessionQuestion[];
}

export type MainTestEvaluationStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "PARTIAL" | "FAILED";

export interface MainTestCriterionEvaluation {
  criterionId: number;
  criterionName: string;
  score: number | null;
  weight: number;
  status: string;
  feedback: string | null;
  evidence?: string[];
}

export interface MainTestEvaluationQuestionResult {
  sessionQuestionId: number;
  candidateAnswerId: number | null;
  questionType: MainTestQuestionType;
  score: number | null;
  questionWeight?: number | null;
  feedback: string | null;
  evidence: string[];
  criterionEvaluations: MainTestCriterionEvaluation[];
  strengths?: string[];
  improvements?: string[];
  evaluationStatus: MainTestEvaluationStatus;
  questionOrder: number | null;
  questionStatement: string | null;
  candidateAnswer: string | null;
  referenceAnswer: string | null;
  transcription: string | null;
  mediaType: MainTestRecordingMode | null;
  mediaDuration: number | null;
}

export interface MainTestDimensionScore {
  dimensionId: number;
  dimensionName: string;
  score: number | null;
  weight: number;
  criterionScores: MainTestCriterionEvaluation[];
}

export interface MainTestEvaluationResult {
  sessionId: number;
  evaluationStatus: MainTestEvaluationStatus;
  evaluatedAt: string | null;
  globalScore: number | null;
  questionResults: MainTestEvaluationQuestionResult[];
  criterionScores: MainTestCriterionEvaluation[];
  dimensionScores: MainTestDimensionScore[];
  strengths: string[];
  improvements: string[];
  juryStatus: string;
  juryScore: number | null;
  juryComment: string | null;
}

export type MainTestJuryEvaluationRequest =
  | { action: "VALIDATE"; comment?: string }
  | { action: "EVALUATE"; score: number; comment?: string };

export interface ProgramSummary {
  id: number;
  name: string;
  description: string | null;
}

export interface ValidatedMediaRecording {
  blob: Blob;
  mode: MainTestRecordingMode;
  mimeType: string;
  durationMs: number;
}

export interface SubmitTestAnswer {
  questionId: number;
  selectedOptionsIds: number[];
  textAnswer?: string | null;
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