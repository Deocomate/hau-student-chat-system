// src/services/department.service.js
import {apiService} from './api';

/**
 * Service quản lý các API liên quan đến Phòng ban và Cán bộ phòng ban.
 */
class DepartmentService {

    // === Phòng ban ===

    /**
     * Lấy danh sách Phòng ban (phân trang và lọc).
     * @param {object} params - Parameters for filtering and pagination.
     * @param {number} [params.pageIndex=1] - Page number starting from 1.
     * @param {number} [params.pageSize=10] - Items per page.
     * @param {string} [params.maPhongBan] - Filter by maPhongBan (like).
     * @param {string} [params.tenPhongBan] - Filter by tenPhongBan (like).
     * @param {string} [params.emailLienHe] - Filter by emailLienHe (like).
     * @param {string} [params.soDienThoaiLienHe] - Filter by soDienThoaiLienHe (like).
     * @returns {Promise<any>} API response data.
     */
    async getDepartments({pageIndex = 1, pageSize = 10, maPhongBan, tenPhongBan, emailLienHe, soDienThoaiLienHe} = {}) {
        const queryParams = new URLSearchParams({pageIndex, pageSize});
        if (maPhongBan) queryParams.append('maPhongBan', maPhongBan);
        if (tenPhongBan) queryParams.append('tenPhongBan', tenPhongBan);
        if (emailLienHe) queryParams.append('emailLienHe', emailLienHe);
        if (soDienThoaiLienHe) queryParams.append('soDienThoaiLienHe', soDienThoaiLienHe);
        return apiService.get(`/phong-ban?${queryParams.toString()}`);
    }

    /**
     * Lấy thông tin chi tiết Phòng ban theo ID.
     * @param {number} id - Department ID.
     * @returns {Promise<any>} API response data.
     */
    async getDepartmentById(id) {
        return apiService.get(`/phong-ban/${id}`);
    }

    // === Cán bộ Phòng ban ===

    /**
     * Lấy danh sách Cán bộ Phòng ban (phân trang và lọc).
     * @param {object} params - Parameters for filtering and pagination.
     * @param {number} [params.pageIndex=1] - Page number starting from 1.
     * @param {number} [params.pageSize=10] - Items per page.
     * @param {string} [params.tenPhongBan] - Filter by tenPhongBan (like).
     * @param {string} [params.vaiTroNhanVien] - Filter by vaiTroNhanVien (exact match).
     * @param {string} [params.maCanBo] - Filter by maCanBo (exact match).
     * @param {boolean} [params.laDauMoiLienLac] - Filter by laDauMoiLienLac (exact match).
     * @returns {Promise<any>} API response data.
     */
    async getDepartmentStaff({
                                 pageIndex = 1, pageSize = 10, tenPhongBan, vaiTroNhanVien, maCanBo, laDauMoiLienLac
                             } = {}) {
        const queryParams = new URLSearchParams({pageIndex, pageSize});
        if (tenPhongBan) queryParams.append('tenPhongBan', tenPhongBan); // Lọc theo tên phòng ban
        if (vaiTroNhanVien) queryParams.append('vaiTroNhanVien', vaiTroNhanVien);
        if (maCanBo) queryParams.append('maCanBo', maCanBo);
        if (laDauMoiLienLac !== undefined && laDauMoiLienLac !== null) queryParams.append('laDauMoiLienLac', laDauMoiLienLac);
        return apiService.get(`/can-bo-phong-ban?${queryParams.toString()}`);
    }

    /**
     * Lấy thông tin chi tiết Cán bộ Phòng ban theo ID (của bản ghi cán bộ).
     * @param {number} id - Department Staff record ID.
     * @returns {Promise<any>} API response data.
     */
    async getDepartmentStaffById(id) {
        return apiService.get(`/can-bo-phong-ban/${id}`);
    }

    // === Các API CRUD khác cho Phòng ban, Cán bộ Phòng ban chưa có trong backend ===
    // async createDepartment(data) { ... }
    // async updateDepartment(id, data) { ... }
    // async deleteDepartment(id) { ... }
    // async addDepartmentStaff(data) { ... } // Cần định nghĩa request body
    // async updateDepartmentStaff(id, data) { ... } // Cần định nghĩa request body
    // async deleteDepartmentStaff(id) { ... }
}

// Xuất instance duy nhất của DepartmentService
export const departmentService = new DepartmentService();
