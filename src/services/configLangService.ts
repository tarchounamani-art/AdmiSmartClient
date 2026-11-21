import axios from "axios";
import { API_BASE_URL } from "../common/utils";
import type { Config, ConfigLanguage, CreateConfigPayload } from "../entities/Config";




class ConfigLangService {
	private API_URL = `${API_BASE_URL}/test_config`;

	async createConfig(payload: CreateConfigPayload): Promise<Config> {
		try {
			const response = await axios.post<{ config: Config }>(
				this.API_URL,
				payload,
				{
					headers: { "Content-Type": "application/json" },
					withCredentials: true,
				},
			);
			return response.data.config;
		} catch (error: unknown) {
			throw new Error(this.getErrorMessage(error, "Failed to create config"));
		}
	}

	async getAllConfigs(): Promise<Config[]> {
		try {
			const response = await axios.get<Config[]>(`${this.API_URL}/all`, {
				headers: { "Content-Type": "application/json" },
				withCredentials: true,
			});
			return response.data;
		} catch (error: unknown) {
			throw new Error(this.getErrorMessage(error, "Failed to fetch configs"));
		}
	}

	async getActiveConfig(language: ConfigLanguage): Promise<Config> {
		try {
			const response = await axios.post<Config>(`${this.API_URL}/active`, { language }, {
				headers: { "Content-Type": "application/json" },
				withCredentials: true,
			});
			return response.data;
		} catch (error: unknown) {
			throw new Error(this.getErrorMessage(error, "Failed to fetch active config"));
		}
	}

	async setActive(id: number, isActive: boolean): Promise<{ message: string }> {
		try {
			const response = await axios.patch<{ message: string }>(
				`${this.API_URL}/config/${id}/activate`,
				{ isActive },
				{
					headers: { "Content-Type": "application/json" },
					withCredentials: true,
				},
			);
			return response.data;
		} catch (error: unknown) {
			throw new Error(this.getErrorMessage(error, "Failed to update config status"));
		}
	}

	private getErrorMessage(error: unknown, fallback: string): string {
		if (axios.isAxiosError<{ message?: string; error?: string }>(error)) {
			return error.response?.data?.message ?? error.response?.data?.error ?? fallback;
		}
		return fallback;
	}
}

export const configService = new ConfigLangService();
