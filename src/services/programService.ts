import axios from "axios";
import { API_BASE_URL } from "../common/utils";
import type { CatalogInput, Criterion, Dimension, Program, ProgramInput } from "../entities/Program";

class ProgramService {
  private readonly programsUrl = `${API_BASE_URL}/programs`;
  private readonly dimensionsUrl = `${API_BASE_URL}/dimensions`;
  private readonly criteriaUrl = `${API_BASE_URL}/criteria`;

  async getPrograms(): Promise<Program[]> {
    return this.request(() => axios.get<Program[]>(`${this.programsUrl}/`, { withCredentials: true }), "Could not load programs.");
  }

  async getDimensions(): Promise<Dimension[]> {
    return this.request(() => axios.get<Dimension[]>(`${this.dimensionsUrl}/`, { withCredentials: true }), "Could not load dimensions.");
  }

  async getCriteria(): Promise<Criterion[]> {
    return this.request(() => axios.get<Criterion[]>(`${this.criteriaUrl}/`, { withCredentials: true }), "Could not load criteria.");
  }

  async createProgram(payload: ProgramInput): Promise<Program> {
    return this.request(() => axios.post<Program>(`${this.programsUrl}/create`, payload, { withCredentials: true }), "Could not create program.");
  }

  async updateProgram(id: number, payload: ProgramInput): Promise<Program> {
    return this.request(() => axios.patch<Program>(`${this.programsUrl}/${id}`, payload, { withCredentials: true }), "Could not update program.");
  }

  async deleteProgram(id: number): Promise<void> {
    await this.request(() => axios.delete(`${this.programsUrl}/${id}`, { withCredentials: true }), "Could not delete program.");
  }

  async createDimension(payload: CatalogInput): Promise<Dimension> {
    return this.request(() => axios.post<Dimension>(`${this.dimensionsUrl}/create`, payload, { withCredentials: true }), "Could not create dimension.");
  }

  async updateDimension(id: number, payload: CatalogInput): Promise<Dimension> {
    return this.request(() => axios.patch<Dimension>(`${this.dimensionsUrl}/${id}`, payload, { withCredentials: true }), "Could not update dimension.");
  }

  async deleteDimension(id: number): Promise<void> {
    await this.request(() => axios.delete(`${this.dimensionsUrl}/${id}`, { withCredentials: true }), "Could not delete dimension.");
  }

  async createCriterion(payload: CatalogInput): Promise<Criterion> {
    return this.request(() => axios.post<Criterion>(`${this.criteriaUrl}/create`, payload, { withCredentials: true }), "Could not create criterion.");
  }

  async updateCriterion(id: number, payload: CatalogInput): Promise<Criterion> {
    return this.request(() => axios.patch<Criterion>(`${this.criteriaUrl}/${id}`, payload, { withCredentials: true }), "Could not update criterion.");
  }

  async deleteCriterion(id: number): Promise<void> {
    await this.request(() => axios.delete(`${this.criteriaUrl}/${id}`, { withCredentials: true }), "Could not delete criterion.");
  }

  private async request<T>(request: () => Promise<{ data: T }>, fallback: string): Promise<T> {
    try {
      const response = await request();
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string; error?: string }>(error)) {
        throw new Error(error.response?.data?.message ?? error.response?.data?.error ?? fallback);
      }
      throw new Error(fallback);
    }
  }
}

export const programService = new ProgramService();
