import axios from "axios";
import { API_BASE_URL } from "../common/utils";
import type { ConfigMain, CreateConfigMainPayload } from "../entities/ConfigMain";

class ConfigMainService {
	private API_URL = `${API_BASE_URL}/config_main`;

	async createConfigMain(payload: CreateConfigMainPayload): Promise<ConfigMain> {
		try {
			const response = await axios.post<{ configMain: ConfigMain }>(
				`${this.API_URL}/create`,
				payload,
				{
					headers: { "Content-Type": "application/json" },
					withCredentials: true,
				},
			);
			return response.data.configMain;
		} catch (error: unknown) {
			throw new Error(this.getErrorMessage(error, "Failed to create main config"));
		}
	}

	async getAllConfigMains(): Promise<ConfigMain[]> {
		try {
			const response = await axios.get<ConfigMain[]>(`${this.API_URL}/all`, {
				headers: { "Content-Type": "application/json" },
				withCredentials: true,
			});
			return response.data;
		} catch (error: unknown) {
			throw new Error(this.getErrorMessage(error, "Failed to fetch main configs"));
		}
	}

	async getActiveConfigMain(): Promise<ConfigMain> {
		try {
			const response = await axios.get<ConfigMain>(`${this.API_URL}/active`, {
				headers: { "Content-Type": "application/json" },
				withCredentials: true,
			});
			return response.data;
		} catch (error: unknown) {
			throw new Error(this.getErrorMessage(error, "Failed to fetch active main config"));
		}
	}

	async setConfigMainActive(id: number, isActive: boolean): Promise<{ message: string }> {
		try {
			const response = await axios.patch<{ message: string }>(
				`${this.API_URL}/${id}/activate`,
				{ isActive },
				{
					headers: { "Content-Type": "application/json" },
					withCredentials: true,
				},
			);
			return response.data;
		} catch (error: unknown) {
			throw new Error(this.getErrorMessage(error, "Failed to update main config status"));
		}
	}

	private getErrorMessage(error: unknown, fallback: string): string {
		if (axios.isAxiosError<{ message?: string; error?: string }>(error)) {
			return error.response?.data?.message ?? error.response?.data?.error ?? fallback;
		}
		return fallback;
	}
}

export const configMainService = new ConfigMainService();