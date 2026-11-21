import axios from "axios";
import { API_BASE_URL } from "../common/utils";
import type {
  CandidateTestSession,
  SessionQuestionForTest,
  StartedTestSession,
  SubmitTestAnswer,
  SubmitTestResult,
  StartTestPayload,
} from "../entities/Session";

class TestSessionService {
  private readonly API_URL = `${API_BASE_URL}/test_CECRL`;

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