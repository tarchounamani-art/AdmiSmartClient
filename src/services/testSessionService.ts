import axios from "axios";
import { API_BASE_URL } from "../common/utils";
import type {
  CandidateTestSession,
  SessionQuestionForTest,
  StartedTestSession,
  SubmitTestAnswer,
  SubmitTestResult,
  StartTestPayload,
  MainTestSessionQuestionsResult,
  MainTestEvaluationResult,
  MainTestJuryEvaluationRequest,
  ProgramSummary,
  CandidateProfile,
} from "../entities/Session";

class TestSessionService {
  private readonly API_URL = `${API_BASE_URL}/test_CECRL`;

  async getCandidateProfile(): Promise<CandidateProfile> {
    try {
      const response = await axios.get<CandidateProfile>(
        `${API_BASE_URL}/users/profile`,
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to fetch candidate profile"));
    }
  }

  async getTestsByCandidat(): Promise<CandidateTestSession[]> {
    try {
      const response = await axios.get<CandidateTestSession[]>(
        `${this.API_URL}/my-sessions`,
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to fetch your test sessions"));
    }
  }

  async startTest(payload: StartTestPayload): Promise<StartedTestSession> {
    try {
      const response = await axios.post<StartedTestSession>(
        `${this.API_URL}/start-test`,
        payload,
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to start the language assessment"));
    }
  }

  async getSessionQuestions(sessionId: number): Promise<SessionQuestionForTest[]> {
    try {
      const response = await axios.get<SessionQuestionForTest[]>(
        `${this.API_URL}/questions/${sessionId}`,
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to fetch questions for this session"));
    }
  }

  async getMainTestSessionQuestions(sessionId: number): Promise<MainTestSessionQuestionsResult> {
    try {
      const response = await axios.get<MainTestSessionQuestionsResult>(
        `${API_BASE_URL}/main-test/sessions/${sessionId}/questions`,
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to fetch questions for this main assessment"));
    }
  }

  async getMainTestEvaluation(sessionId: number): Promise<MainTestEvaluationResult> {
    try {
      const response = await axios.get<MainTestEvaluationResult>(
        `${API_BASE_URL}/main-test/sessions/${sessionId}/evaluation`,
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to load the MAIN_TEST evaluation"));
    }
  }

  async evaluateMainTestSession(sessionId: number): Promise<MainTestEvaluationResult> {
    try {
      const response = await axios.post<MainTestEvaluationResult>(
        `${API_BASE_URL}/main-test/sessions/${sessionId}/evaluate`,
        {},
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to evaluate the MAIN_TEST session"));
    }
  }

  async retryMainTestEvaluation(sessionId: number): Promise<MainTestEvaluationResult> {
    try {
      const response = await axios.post<MainTestEvaluationResult>(
        `${API_BASE_URL}/main-test/sessions/${sessionId}/evaluation/retry`,
        {},
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to retry the MAIN_TEST evaluation"));
    }
  }

  async submitMainTestJuryEvaluation(
    sessionId: number,
    request: MainTestJuryEvaluationRequest,
  ): Promise<MainTestEvaluationResult> {
    try {
      const response = await axios.post<MainTestEvaluationResult>(
        `${API_BASE_URL}/main-test/sessions/${sessionId}/evaluation/jury`,
        request,
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to save the jury evaluation"));
    }
  }

  async getPrograms(): Promise<ProgramSummary[]> {
    try {
      const response = await axios.get<ProgramSummary[]>(
        `${API_BASE_URL}/programs/`,
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to load programs"));
    }
  }

  async getMainTestQuestionMedia(sessionId: number, sessionQuestionId: number, signal?: AbortSignal): Promise<Blob> {
    try {
      const response = await axios.get<Blob>(
        `${API_BASE_URL}/main-test/sessions/${sessionId}/questions/${sessionQuestionId}/media`,
        { withCredentials: true, responseType: "blob", signal },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to load the recording"));
    }
  }

  async retryMainTestTranscription(sessionId: number, sessionQuestionId: number): Promise<{
    transcriptionStatus: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
    failureReason?: string;
  }> {
    try {
      const response = await axios.post<{
        transcriptionStatus: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
        failureReason?: string;
      }>(
        `${API_BASE_URL}/main-test/sessions/${sessionId}/questions/${sessionQuestionId}/transcription/retry`,
        {},
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to retry transcription"));
    }
  }

  async uploadMainTestQuestionMedia(
    sessionId: number,
    sessionQuestionId: number,
    recording: Blob,
    mediaType: "AUDIO" | "VIDEO",
    mediaDuration: number,
  ): Promise<{
    transcriptionStatus: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
    failureReason?: string;
  }> {
    const formData = new FormData();
    formData.append("file", recording, "response.webm");
    formData.append("mediaType", mediaType);
    formData.append("mediaDuration", String(mediaDuration));

    try {
      const response = await axios.post<{
        transcriptionStatus: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
        failureReason?: string;
      }>(
        `${API_BASE_URL}/main-test/sessions/${sessionId}/questions/${sessionQuestionId}/media`,
        formData,
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to upload the recording"));
    }
  }

  async getSessionStatus(sessionId: number): Promise<{
    sessionId: number;
    status: "IN_PROGRESS" | "COMPLETED" | "ABANDONED" | "EXPIRED";
    completed: boolean;
    startedAt: string | null;
    expiresAt: string | null;
  }> {
    try {
      const response = await axios.get(
        `${this.API_URL}/sessions/${sessionId}/status`,
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to fetch the assessment status"));
    }
  }

  async saveSessionProgress(sessionId: number, answers: SubmitTestAnswer[]): Promise<{ sessionId: number; savedAnswers: number }> {
    try {
      const response = await axios.post(
        `${this.API_URL}/sessions/${sessionId}/progress`,
        { answers },
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to save assessment progress"));
    }
  }

  async abandonSession(sessionId: number, answers: SubmitTestAnswer[] = []): Promise<{ sessionId: number; status: string }> {
    try {
      const response = await axios.post(
        `${this.API_URL}/sessions/${sessionId}/abandon`,
        { answers },
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to abandon the assessment"));
    }
  }

  async completeMainTestSession(sessionId: number): Promise<{ sessionId: number; completed: boolean; status: string }> {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/main-test/sessions/${sessionId}/submit`,
        {},
        { withCredentials: true },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to submit the main assessment"));
    }
  }

  async submitTest(sessionId: number, answers: SubmitTestAnswer[]): Promise<SubmitTestResult> {
    try {
      const response = await axios.post<SubmitTestResult>(
        `${this.API_URL}/submit`,
        { sessionId, answers },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      );
      return response.data;
    } catch (error: unknown) {
      throw new Error(this.getErrorMessage(error, "Failed to submit your assessment"));
    }
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ message?: string; error?: string }>(error)) {
      return error.response?.data?.message ?? error.response?.data?.error ?? fallback;
    }
    return fallback;
  }
}

export const testSessionService = new TestSessionService();