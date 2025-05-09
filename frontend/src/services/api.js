// src/services/api.js
import axios from 'axios';

// Lấy API URL từ biến môi trường hoặc dùng giá trị mặc định
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

/**
 * Class quản lý việc gọi API và xử lý interceptor cho token.
 */
class ApiService {
    constructor() {
        this.axiosInstance = axios.create({
            baseURL: API_URL, headers: {
                'Content-Type': 'application/json',
            },
        });

        // Interceptor cho request: Tự động thêm Authorization header nếu có token
        this.axiosInstance.interceptors.request.use((config) => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            // Quan trọng: Đặt Content-Type phù hợp cho FormData
            if (config.data instanceof FormData) {
                // Axios tự động set Content-Type là multipart/form-data khi data là FormData
                // Nhưng ta cần xóa Content-Type mặc định 'application/json' nếu có
                delete config.headers['Content-Type'];
            }
            return config;
        }, (error) => {
            console.error("Request error:", error);
            return Promise.reject(error);
        });

        // Interceptor cho response: Xử lý lỗi 401 (Unauthorized) và thử refresh token
        this.axiosInstance.interceptors.response.use((response) => {
            // Trả về toàn bộ response để các service khác có thể truy cập status, message nếu cần
            return response;
        }, async (error) => {
            const originalRequest = error.config;

            // Kiểm tra lỗi 401 và chưa thử retry
            if (error.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true; // Đánh dấu đã thử retry

                try {
                    const refreshTokenValue = localStorage.getItem('refreshToken');
                    if (!refreshTokenValue) {
                        console.log("No refresh token found, redirecting to login.");
                        this.redirectToLogin();
                        return Promise.reject(error); // Từ chối promise gốc
                    }

                    console.log("Attempting to refresh token...");
                    // Gọi API refresh token (không dùng interceptor của instance này để tránh vòng lặp)
                    const refreshResponse = await axios.post(`${API_URL}/auth/refresh-token`, {
                        token: refreshTokenValue
                    });

                    // Kiểm tra cấu trúc response refresh token từ backend
                    if (refreshResponse.data && refreshResponse.data.status === 200 && refreshResponse.data.result?.token) {
                        const newAccessToken = refreshResponse.data.result.token;
                        console.log("Token refreshed successfully.");

                        // Lưu token mới (Backend này chỉ trả về access token mới)
                        localStorage.setItem('accessToken', newAccessToken);
                        // Giả sử refresh token không thay đổi hoặc backend không trả về refresh token mới
                        // Nếu backend trả về refresh token mới, bạn cần cập nhật localStorage.setItem('refreshToken', newRefreshToken);

                        // Cập nhật header của request gốc và thử gọi lại
                        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                        return this.axiosInstance(originalRequest);
                    } else {
                        console.error("Refresh token response invalid:", refreshResponse.data);
                        this.redirectToLogin();
                        return Promise.reject(error); // Từ chối promise gốc
                    }

                } catch (refreshError) {
                    console.error("Unable to refresh token:", refreshError.response?.data || refreshError.message);
                    this.redirectToLogin();
                    return Promise.reject(refreshError); // Từ chối promise gốc
                }
            }

            // Trả về lỗi nếu không phải 401 hoặc đã retry
            return Promise.reject(error);
        });
    }

    /**
     * Lấy instance duy nhất của ApiService (Singleton pattern).
     * @returns {ApiService} Instance của ApiService.
     */
    static getInstance() {
        if (!ApiService.instance) {
            ApiService.instance = new ApiService();
        }
        return ApiService.instance;
    }

    /**
     * Xử lý chuyển hướng về trang login và xóa token.
     */
    redirectToLogin() {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        // Chỉ thực hiện chuyển hướng ở client-side
        if (typeof window !== 'undefined') {
            window.location.href = '/login';
        }
    }

    /**
     * Gửi GET request.
     * @param {string} url - Endpoint URL.
     * @param {object} [config] - Axios request config.
     * @returns {Promise<any>} Dữ liệu từ response (response.data).
     */
    async get(url, config) {
        const response = await this.axiosInstance.get(url, config);
        return response.data; // Trả về toàn bộ data object từ backend
    }

    /**
     * Gửi POST request.
     * @param {string} url - Endpoint URL.
     * @param {any} data - Dữ liệu gửi đi.
     * @param {object} [config] - Axios request config.
     * @returns {Promise<any>} Dữ liệu từ response (response.data).
     */
    async post(url, data, config) {
        const response = await this.axiosInstance.post(url, data, config);
        return response.data; // Trả về toàn bộ data object từ backend
    }

    /**
     * Gửi PUT request.
     * @param {string} url - Endpoint URL.
     * @param {any} data - Dữ liệu gửi đi.
     * @param {object} [config] - Axios request config.
     * @returns {Promise<any>} Dữ liệu từ response (response.data).
     */
    async put(url, data, config) {
        const response = await this.axiosInstance.put(url, data, config);
        return response.data; // Trả về toàn bộ data object từ backend
    }

    /**
     * Gửi PATCH request.
     * @param {string} url - Endpoint URL.
     * @param {any} data - Dữ liệu gửi đi.
     * @param {object} [config] - Axios request config.
     * @returns {Promise<any>} Dữ liệu từ response (response.data).
     */
    async patch(url, data, config) {
        const response = await this.axiosInstance.patch(url, data, config);
        return response.data; // Trả về toàn bộ data object từ backend
    }

    /**
     * Gửi DELETE request.
     * @param {string} url - Endpoint URL.
     * @param {object} [config] - Axios request config.
     * @returns {Promise<any>} Dữ liệu từ response (response.data).
     */
    async delete(url, config) {
        const response = await this.axiosInstance.delete(url, config);
        return response.data; // Trả về toàn bộ data object từ backend
    }

    // Hàm refreshToken không cần thiết ở đây nữa vì đã xử lý trong interceptor
    // async refreshToken(refreshToken) { ... }
}

// Xuất instance duy nhất của ApiService
export const apiService = ApiService.getInstance();
