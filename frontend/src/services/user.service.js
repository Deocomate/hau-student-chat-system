// src/services/user.service.js
import {apiService} from './api';

/**
 * Service quản lý các API liên quan đến Người dùng (User).
 */
class UserService {
    /**
     * Lấy danh sách người dùng (phân trang).
     * @param {number} [pageIndex=1] - Số trang bắt đầu từ 1.
     * @param {number} [pageSize=10] - Số lượng mục trên mỗi trang.
     * @returns {Promise<any>} Dữ liệu response từ API (bao gồm cả pagination info và data).
     */
    async getUsers(pageIndex = 1, pageSize = 10) {
        // API backend nhận pageIndex và pageSize
        return apiService.get(`/users?pageIndex=${pageIndex}&pageSize=${pageSize}`);
    }

    /**
     * Lấy thông tin người dùng hiện tại đang đăng nhập.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async getCurrentUserInfo() {
        return apiService.get('/users/info');
    }

    /**
     * Lấy thông tin người dùng qua email.
     * @param {string} email - Email của người dùng cần tìm.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async getUserByEmail(email) {
        return apiService.get(`/users/${email}`);
    }

    /**
     * Tạo người dùng mới (đăng ký).
     * @param {object} data - Dữ liệu người dùng mới (NguoiDungCreateRequest).
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async createUser(data) {
        // API đăng ký là /users/register
        return apiService.post('/users/register', data);
    }

    /**
     * Cập nhật thông tin người dùng theo ID.
     * @param {number} userId - ID của người dùng cần cập nhật.
     * @param {object} data - Dữ liệu cập nhật (NguoiDungUpdateRequest from OpenAPI spec, e.g., { hoTen, email, soDienThoai, diaChi }).
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async updateUser(data) {
        // Ensure data matches NguoiDungUpdateRequest schema if strictly following
        // For now, it accepts { hoTen, soDienThoai } as used in ProfilePage
        return apiService.put(`/users`, data);
    }

    /**
     * Cập nhật ảnh đại diện cho người dùng hiện tại.
     * @param {File} profileImage - File ảnh đại diện.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async updateUserProfileImage(profileImage) {
        const formData = new FormData();
        formData.append('profileImage', profileImage);
        return apiService.put('/users/profile-image', formData, {
            // Content-Type header for multipart/form-data is typically set automatically by Axios
            // when FormData is used, and our apiService interceptor handles removing default JSON one.
        });
    }

    /**
     * Đổi mật khẩu người dùng hiện tại.
     * @param {object} data - Dữ liệu đổi mật khẩu (ChangePasswordRequest from OpenAPI spec).
     * @param {string} data.matKhauCu - Mật khẩu cũ.
     * @param {string} data.matKhauMoi - Mật khẩu mới.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async changePassword({matKhauCu, matKhauMoi}) {
        return apiService.patch('/users/password', {matKhauCu, matKhauMoi});
    }

    /**
     * Xóa người dùng (chưa có API này trong backend).
     * @param {number} id - ID của người dùng cần xóa.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    // async deleteUser(id) {
    //   return apiService.delete(`/users/${id}`); // API này chưa tồn tại theo docs
    // }
}

// Xuất instance duy nhất của UserService
export const userService = new UserService();
