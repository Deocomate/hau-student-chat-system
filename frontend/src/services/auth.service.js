// src/services/auth.service.js
import {apiService} from './api'; // Import instance đã tạo

/**
 * Service quản lý các API liên quan đến Authentication.
 */
class AuthService {
    /**
     * Đăng nhập người dùng.
     * @param {object} credentials - Thông tin đăng nhập.
     * @param {string} credentials.maDangNhap - Mã đăng nhập.
     * @param {string} credentials.matKhau - Mật khẩu.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async login({maDangNhap, matKhau}) {
        try {
            // Sử dụng axiosInstance trực tiếp từ apiService để không bị interceptor xử lý refresh token khi login
            const response = await apiService.axiosInstance.post('/auth/login', {maDangNhap, matKhau});

            // Kiểm tra response thành công và có token
            if (response.data && response.data.status === 200 && response.data.result?.token) {
                const token = response.data.result.token;
                // Lưu cả accessToken và refreshToken (giả sử token trả về dùng được cho cả hai)
                // Trong thực tế, API login nên trả về cả hai loại token riêng biệt nếu cần
                localStorage.setItem('accessToken', token);
                localStorage.setItem('refreshToken', token); // Lưu ý: Backend này chỉ trả 1 token
                console.log("Login successful, tokens stored.");
            } else {
                console.error("Login response invalid:", response.data);
                // Xóa token nếu login không thành công hoặc response không hợp lệ
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                throw new Error(response.data?.message || 'Login failed due to invalid response.');
            }
            return response.data; // Trả về toàn bộ data từ backend
        } catch (error) {
            console.error('Login failed:', error.response?.data || error.message);
            // Đảm bảo xóa token khi login thất bại
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            throw error; // Ném lỗi để component xử lý
        }
    }

    /**
     * Đăng xuất người dùng.
     * @returns {Promise<void>}
     */
    async logout() {
        const token = localStorage.getItem('refreshToken'); // Sử dụng refresh token hoặc access token tùy API yêu cầu
        if (token) {
            try {
                // Gọi API logout, truyền token vào body
                await apiService.post('/auth/logout', {token});
                console.log("Logout API call successful.");
            } catch (error) {
                // Có thể bỏ qua lỗi logout vì dù sao cũng sẽ xóa token ở client
                console.error('Logout API call failed:', error.response?.data || error.message);
            }
        }
        // Luôn xóa token ở client sau khi gọi API (hoặc nếu không có token)
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        console.log("Tokens removed from local storage.");
        // Chuyển hướng có thể thực hiện ở component hoặc context sau khi gọi logout()
    }

    /**
     * Đổi mật khẩu người dùng hiện tại.
     * @param {object} data - Dữ liệu đổi mật khẩu.
     * @param {string} data.matKhauCu - Mật khẩu cũ.
     * @param {string} data.matKhauMoi - Mật khẩu mới.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async changePassword({matKhauCu, matKhauMoi}) {
        // Backend dùng PATCH cho đổi mật khẩu
        return apiService.patch('/users/password', {matKhauCu, matKhauMoi});
    }

    /**
     * Kiểm tra tính hợp lệ của token hiện tại (gọi API introspect).
     * @returns {Promise<boolean>} True nếu token hợp lệ, False nếu không.
     */
    async introspectToken() {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            return false;
        }
        try {
            // Gọi API introspect, không cần truyền token trong body nếu đã có interceptor
            // Backend API /auth/introspect yêu cầu token trong body
            const response = await apiService.post('/auth/introspect', {token});
            // Kiểm tra kết quả từ response
            return response && response.status === 200 && response.result?.valid === true;
        } catch (error) {
            console.error('Introspect error:', error.response?.data || error.message);
            return false;
        }
    }

    /**
     * Kiểm tra xem người dùng đã đăng nhập hay chưa (dựa vào sự tồn tại của token).
     * @returns {boolean} True nếu đã đăng nhập, False nếu chưa.
     */
    isAuthenticated() {
        // Nên kiểm tra cả hai token nếu có
        return !!localStorage.getItem('accessToken') && !!localStorage.getItem('refreshToken');
    }

    /**
     * Lấy access token hiện tại.
     * @returns {string | null} Access token hoặc null.
     */
    getToken() {
        return localStorage.getItem('accessToken');
    }

    /**
     * Lấy refresh token hiện tại.
     * @returns {string | null} Refresh token hoặc null.
     */
    getRefreshToken() {
        return localStorage.getItem('refreshToken');
    }
}

// Xuất instance duy nhất của AuthService
export const authService = new AuthService();
