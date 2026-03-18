import axios from "axios";
import { API_BASE_URL } from "../common/utils";


class AuthService {

    private API_URL = API_BASE_URL + "/auth";


    constructor() { }



    async login(data: any) {
        try {
            const res = await axios.post(`${this.API_URL}/login`, data
                , {
                headers: { "Content-Type": "application/json" },
                withCredentials: true, // important to include cookies in CORS
            });
            console.log("Login response from server in authservice : ", res.data.user);
            return res.data;
        }
        catch (error: any) {
            throw new Error(error.response?.data?.message || "Login failed");
        }
    }

    async register(payload: {
        first_name: string;
        last_name: string;
        email: string;
        password: string;
        phone?: string;
    }) {

        try {
            const res = await axios.post(`${this.API_URL}/register`, payload,
                {
                    headers: { "Content-Type": "application/json" },
                    withCredentials: true, // important to include cookies in CORS
                });
            return res.data;
        }
        catch (error: any) {
            throw new Error(error.response?.data?.message || "Register failed");
        }
    }

    async logout() {
        try {
            const res = await axios.post(`${this.API_URL}/logout`, null, {
                headers: { "Content-Type": "application/json" },
                withCredentials: true, // important to include cookies in CORS
            });
            return res.data;
        }
        catch (error: any) {
            throw new Error(error.response?.data?.message || "Logout failed");
        }
    }

    async getCurrentUser() {
        try {
            const res = await axios.get(`${this.API_URL}/me`, {
                headers: { "Content-Type": "application/json" },
                withCredentials: true, // important to include cookies in CORS
            });
            return res.data;
        }
        catch (error: any) {
            throw new Error(error.response?.data?.message || "Failed to fetch user data");
        }
    }
    requestOtp(data: { email: string }) {
        return axios.post(`${this.API_URL}/request-otp`, data, {
            headers: { "Content-Type": "application/json" },
            withCredentials: true,
        });
    }

    verifyOtp(data: { email: string; otp: string }) {
        return axios.post(`${this.API_URL}/verify-otp`, data, {
            headers: { "Content-Type": "application/json" },
            withCredentials: true,
        });
    }

    // helper to check if user appears authenticated (current cookie exists)
    isAuthenticated(): boolean {
        return document.cookie.split("; ").some((row) => row.startsWith("token="));
    }
}

export const authService = new AuthService();