// src/services/message.service.js
import {apiService} from './api';

/**
 * Service quản lý các API liên quan đến Tin nhắn.
 */
class MessageService {

    // === Tin nhắn 1-1 (Private Messages) ===

    /**
     * Gửi tin nhắn 1-1.
     * @param {object} messageData - Dữ liệu tin nhắn.
     * @param {number} messageData.nguoiNhanId - ID người nhận.
     * @param {string} [messageData.noiDung] - Nội dung text.
     * @param {File} [file] - File đính kèm (tùy chọn).
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async sendPrivateMessage({nguoiNhanId, noiDung}, file) {
        const formData = new FormData();

        // Tạo object tinNhan theo yêu cầu của @RequestPart("tinNhan")
        const tinNhanPart = {nguoiNhanId, noiDung: noiDung || ""}; // Đảm bảo noiDung không phải undefined/null
        formData.append('tinNhan', new Blob([JSON.stringify(tinNhanPart)], {type: 'application/json'}));

        // Thêm file nếu có
        if (file) {
            formData.append('file', file); // Tên field phải khớp @RequestPart("file")
        }

        // Gửi POST request với FormData
        return apiService.post('/messages', formData, {
            // headers đã được xử lý trong interceptor của api.js
        });
    }

    /**
     * Lấy danh sách tin nhắn 1-1 theo ID cuộc trò chuyện (phân trang).
     * @param {string} conversationId - ID cuộc trò chuyện (vd: user1Id_user2Id).
     * @param {number} [pageIndex=1] - Số trang bắt đầu từ 1.
     * @param {number} [pageSize=20] - Số lượng mục trên mỗi trang.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async getPrivateMessages(conversationId, pageIndex = 1, pageSize = 20) {
        return apiService.get(`/messages/${conversationId}?pageIndex=${pageIndex}&pageSize=${pageSize}`);
    }

    /**
     * Xóa tin nhắn 1-1 theo ID tin nhắn.
     * @param {number} messageId - ID của tin nhắn cần xóa.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async deletePrivateMessage(messageId) {
        return apiService.delete(`/messages/${messageId}`);
    }

    // === Tin nhắn Lớp học (Class Messages) ===

    /**
     * Gửi tin nhắn vào lớp học.
     * @param {object} messageData - Dữ liệu tin nhắn.
     * @param {number} messageData.lopHocId - ID lớp học.
     * @param {string} [messageData.noiDung] - Nội dung text.
     * @param {File} [file] - File đính kèm (tùy chọn).
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async sendClassMessage({lopHocId, noiDung}, file) {
        const formData = new FormData();
        const tinNhanPart = {lopHocId, noiDung: noiDung || ""};
        formData.append('tinNhan', new Blob([JSON.stringify(tinNhanPart)], {type: 'application/json'}));

        if (file) {
            formData.append('file', file);
        }
        return apiService.post('/class-messages', formData, {
            // headers handled by interceptor
        });
    }

    /**
     * Lấy danh sách tin nhắn của lớp học (phân trang).
     * @param {number} classId - ID của lớp học.
     * @param {number} [pageIndex=1] - Số trang bắt đầu từ 1.
     * @param {number} [pageSize=20] - Số lượng mục trên mỗi trang.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async getClassMessages(classId, pageIndex = 1, pageSize = 20) {
        return apiService.get(`/class-messages/${classId}?pageIndex=${pageIndex}&pageSize=${pageSize}`);
    }

    /**
     * Xóa tin nhắn lớp học theo ID tin nhắn.
     * @param {number} messageId - ID của tin nhắn lớp học cần xóa.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async deleteClassMessage(messageId) {
        return apiService.delete(`/class-messages/${messageId}`);
    }

    // === Tin nhắn Nhóm (Group Messages) ===

    /**
     * Gửi tin nhắn vào nhóm.
     * @param {object} messageData - Dữ liệu tin nhắn.
     * @param {number} messageData.nhomId - ID nhóm.
     * @param {string} [messageData.noiDung] - Nội dung text.
     * @param {File} [file] - File đính kèm (tùy chọn).
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async sendGroupMessage({nhomId, noiDung}, file) {
        const formData = new FormData();
        const tinNhanPart = {nhomId, noiDung: noiDung || ""};
        formData.append('tinNhan', new Blob([JSON.stringify(tinNhanPart)], {type: 'application/json'}));

        if (file) {
            formData.append('file', file);
        }
        return apiService.post('/group-messages', formData, {
            // headers handled by interceptor
        });
    }

    /**
     * Lấy danh sách tin nhắn của nhóm (phân trang).
     * @param {number} groupId - ID của nhóm.
     * @param {number} [pageIndex=1] - Số trang bắt đầu từ 1.
     * @param {number} [pageSize=20] - Số lượng mục trên mỗi trang.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async getGroupMessages(groupId, pageIndex = 1, pageSize = 20) {
        return apiService.get(`/group-messages/${groupId}?pageIndex=${pageIndex}&pageSize=${pageSize}`);
    }

    /**
     * Xóa tin nhắn nhóm theo ID tin nhắn.
     * @param {number} messageId - ID của tin nhắn nhóm cần xóa.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async deleteGroupMessage(messageId) {
        return apiService.delete(`/group-messages/${messageId}`);
    }

    // === File Handling (Có thể tách ra FileService riêng nếu cần) ===

    /**
     * Tải file lên server (API này không có trong backend, file được gửi kèm tin nhắn).
     * File được gửi cùng lúc với tin nhắn qua các hàm send...Message.
     */

    // async uploadFile(file) { ... } // Không cần thiết nếu file gửi kèm tin nhắn

    /**
     * Lấy URL để tải file xuống.
     * Lưu ý: Backend API `/file/download/{fileName}` trả về trực tiếp file content,
     * không phải JSON. Cần xử lý khác ở component (ví dụ: dùng thẻ <a>).
     * Hàm này chỉ trả về URL để component sử dụng.
     * @param {string} fileName - Tên file trên server.
     * @returns {string} URL đầy đủ để tải file.
     */
    getDownloadFileUrl(fileName) {
        // Lấy base URL từ instance axios hoặc biến môi trường
        const baseUrl = apiService.axiosInstance.defaults.baseURL || API_URL;
        return `${baseUrl}/file/download/${fileName}`;
    }

    /**
     * Xóa file trên server.
     * @param {string} fileName - Tên file cần xóa.
     * @returns {Promise<any>} Dữ liệu response từ API.
     */
    async deleteFile(fileName) {
        return apiService.delete(`/file/${fileName}`);
    }
}

// Xuất instance duy nhất của MessageService
export const messageService = new MessageService();
