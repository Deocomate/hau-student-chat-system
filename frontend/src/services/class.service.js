// src/services/class.service.js
import {apiService} from './api';

/**
 * Service quản lý các API liên quan đến Lớp học, Ngành, Khoa, Sinh viên.
 */
class ClassRelatedService {

    // === Khoa ===

    /**
     * Lấy danh sách Khoa (phân trang và lọc).
     * @param {object} params - Parameters for filtering and pagination.
     * @param {number} [params.pageIndex=1] - Page number starting from 1.
     * @param {number} [params.pageSize=10] - Items per page.
     * @param {string} [params.maKhoa] - Filter by maKhoa (like).
     * @param {string} [params.tenKhoa] - Filter by tenKhoa (like).
     * @returns {Promise<any>} API response data.
     */
    async getKhoas({pageIndex = 1, pageSize = 10, maKhoa, tenKhoa} = {}) {
        const queryParams = new URLSearchParams({pageIndex, pageSize});
        if (maKhoa) queryParams.append('maKhoa', maKhoa);
        if (tenKhoa) queryParams.append('tenKhoa', tenKhoa);
        return apiService.get(`/khoa?${queryParams.toString()}`);
    }

    /**
     * Lấy thông tin chi tiết Khoa theo ID.
     * @param {number} id - Khoa ID.
     * @returns {Promise<any>} API response data.
     */
    async getKhoaById(id) {
        return apiService.get(`/khoa/${id}`);
    }

    // === Ngành ===

    /**
     * Lấy danh sách Ngành (phân trang và lọc).
     * @param {object} params - Parameters for filtering and pagination.
     * @param {number} [params.pageIndex=1] - Page number starting from 1.
     * @param {number} [params.pageSize=10] - Items per page.
     * @param {string} [params.maNganh] - Filter by maNganh (like).
     * @param {string} [params.tenNganh] - Filter by tenNganh (like).
     * @param {string} [params.tenKhoa] - Filter by tenKhoa (like).
     * @returns {Promise<any>} API response data.
     */
    async getNganhs({pageIndex = 1, pageSize = 10, maNganh, tenNganh, tenKhoa} = {}) {
        const queryParams = new URLSearchParams({pageIndex, pageSize});
        if (maNganh) queryParams.append('maNganh', maNganh);
        if (tenNganh) queryParams.append('tenNganh', tenNganh);
        if (tenKhoa) queryParams.append('tenKhoa', tenKhoa); // Lọc theo tên khoa
        return apiService.get(`/nganh?${queryParams.toString()}`);
    }

    /**
     * Lấy thông tin chi tiết Ngành theo ID.
     * @param {number} id - Ngành ID.
     * @returns {Promise<any>} API response data.
     */
    async getNganhById(id) {
        return apiService.get(`/nganh/${id}`);
    }

    // === Lớp học ===

    /**
     * Lấy danh sách Lớp học (phân trang và lọc).
     * @param {object} params - Parameters for filtering and pagination.
     * @param {number} [params.pageIndex=1] - Page number starting from 1.
     * @param {number} [params.pageSize=10] - Items per page.
     * @param {string} [params.maLop] - Filter by maLop (like).
     * @param {string} [params.tenLop] - Filter by tenLop (like).
     * @param {string} [params.nienKhoa] - Filter by nienKhoa (like).
     * @param {number} [params.nganhId] - Filter by nganhId (exact match).
     * @returns {Promise<any>} API response data.
     */
    async getLopHocs({pageIndex = 1, pageSize = 10, maLop, tenLop, nienKhoa, nganhId} = {}) {
        const queryParams = new URLSearchParams({pageIndex, pageSize});
        if (maLop) queryParams.append('maLop', maLop);
        if (tenLop) queryParams.append('tenLop', tenLop);
        if (nienKhoa) queryParams.append('nienKhoa', nienKhoa);
        if (nganhId !== undefined && nganhId !== null) queryParams.append('nganhId', nganhId);
        return apiService.get(`/lop-hoc?${queryParams.toString()}`);
    }

    /**
     * Lấy thông tin chi tiết Lớp học theo ID.
     * @param {number} id - Lớp học ID.
     * @returns {Promise<any>} API response data.
     */
    async getLopHocById(id) {
        return apiService.get(`/lop-hoc/${id}`);
    }

    // === Sinh viên ===

    /**
     * Lấy danh sách Sinh viên (phân trang và lọc).
     * @param {object} params - Parameters for filtering and pagination.
     * @param {number} [params.pageIndex=1] - Page number starting from 1.
     * @param {number} [params.pageSize=10] - Items per page.
     * @param {string} [params.maSinhVien] - Filter by maSinhVien (like).
     * @param {number} [params.nguoiDungId] - Filter by nguoiDungId (exact match).
     * @param {number} [params.lopHocId] - Filter by lopHocId (exact match).
     * @returns {Promise<any>} API response data.
     */
    async getSinhViens({pageIndex = 1, pageSize = 10, maSinhVien, nguoiDungId, lopHocId} = {}) {
        const queryParams = new URLSearchParams({pageIndex, pageSize});
        if (maSinhVien) queryParams.append('maSinhVien', maSinhVien);
        if (nguoiDungId !== undefined && nguoiDungId !== null) queryParams.append('nguoiDungId', nguoiDungId);
        if (lopHocId !== undefined && lopHocId !== null) queryParams.append('lopHocId', lopHocId);
        return apiService.get(`/sinh-vien?${queryParams.toString()}`);
    }

    /**
     * Lấy thông tin chi tiết Sinh viên theo ID.
     * @param {number} id - Sinh viên ID.
     * @returns {Promise<any>} API response data.
     */
    async getSinhVienById(id) {
        return apiService.get(`/sinh-vien/${id}`);
    }

    // === Các API CRUD khác cho Khoa, Ngành, Lớp, Sinh viên chưa có trong backend ===
    // async createKhoa(data) { ... }
    // async updateKhoa(id, data) { ... }
    // async deleteKhoa(id) { ... }
    // Tương tự cho Ngành, Lớp, Sinh viên
}

// Xuất instance duy nhất của ClassRelatedService
// Đổi tên export để tránh trùng với classService cũ (nếu có)
export const classRelatedService = new ClassRelatedService();

// Giữ lại export cũ nếu vẫn cần dùng đâu đó, nhưng nên migrate sang tên mới
export const classService = classRelatedService; // Alias for backward compatibility
