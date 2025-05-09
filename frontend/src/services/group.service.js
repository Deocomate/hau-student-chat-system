// src/services/group.service.js
import {apiService} from './api';

/**
 * Service quản lý các API liên quan đến Nhóm và Thành viên nhóm.
 */
class GroupService {

    // === Nhóm (Group) ===

    /**
     * Lấy danh sách Nhóm (phân trang và lọc).
     * @param {object} params - Parameters for filtering and pagination.
     * @param {number} [params.pageIndex=1] - Page number starting from 1.
     * @param {number} [params.pageSize=10] - Items per page.
     * @param {string} [params.tenNhom] - Filter by tenNhom (like).
     * @param {string} [params.loaiNhom] - Filter by loaiNhom (exact match).
     * @param {number} [params.nguoiTaoId] - Filter by nguoiTaoId (exact match).
     * @returns {Promise<any>} API response data.
     */
    async getGroups({pageIndex = 1, pageSize = 10, tenNhom, loaiNhom, nguoiTaoId} = {}) {
        const queryParams = new URLSearchParams({pageIndex, pageSize});
        if (tenNhom) queryParams.append('tenNhom', tenNhom);
        if (loaiNhom) queryParams.append('loaiNhom', loaiNhom);
        if (nguoiTaoId !== undefined && nguoiTaoId !== null) queryParams.append('nguoiTaoId', nguoiTaoId);
        return apiService.get(`/nhom?${queryParams.toString()}`);
    }

    /**
     * Lấy thông tin chi tiết Nhóm theo ID.
     * @param {number} id - Group ID.
     * @returns {Promise<any>} API response data.
     */
    async getGroupById(id) {
        return apiService.get(`/nhom/${id}`);
    }

    // === Các API CRUD khác cho Nhóm chưa có trong backend ===
    // async createGroup(data) { ... } // Cần định nghĩa request body
    // async updateGroup(id, data) { ... } // Cần định nghĩa request body
    // async deleteGroup(id) { ... }

    // === Thành viên Nhóm (Group Member) ===

    /**
     * Lấy danh sách Thành viên của một Nhóm (phân trang và lọc).
     * @param {object} params - Parameters for filtering and pagination.
     * @param {number} [params.pageIndex=1] - Page number starting from 1.
     * @param {number} [params.pageSize=10] - Items per page.
     * @param {number} [params.nhomId] - Filter by nhomId (exact match).
     * @param {number} [params.nguoiDungId] - Filter by nguoiDungId (exact match).
     * @param {string} [params.vaiTroTrongNhom] - Filter by vaiTroTrongNhom (exact match).
     * @returns {Promise<any>} API response data.
     */
    async getGroupMembers({pageIndex = 1, pageSize = 10, nhomId, nguoiDungId, vaiTroTrongNhom} = {}) {
        const queryParams = new URLSearchParams({pageIndex, pageSize});
        if (nhomId !== undefined && nhomId !== null) queryParams.append('nhomId', nhomId);
        if (nguoiDungId !== undefined && nguoiDungId !== null) queryParams.append('nguoiDungId', nguoiDungId);
        if (vaiTroTrongNhom) queryParams.append('vaiTroTrongNhom', vaiTroTrongNhom);
        return apiService.get(`/thanh-vien-nhom?${queryParams.toString()}`);
    }

    /**
     * Lấy thông tin chi tiết Thành viên Nhóm theo ID (của bản ghi thành viên).
     * @param {number} id - Group Member record ID.
     * @returns {Promise<any>} API response data.
     */
    async getGroupMemberById(id) {
        return apiService.get(`/thanh-vien-nhom/${id}`);
    }

    // === Các API CRUD khác cho Thành viên Nhóm chưa có trong backend ===
    // async addGroupMember(groupId, userId, role) { ... } // Cần định nghĩa request body/params
    // async updateGroupMemberRole(memberId, newRole) { ... } // Cần định nghĩa request body/params
    // async removeGroupMember(memberId) { ... }
}

// Xuất instance duy nhất của GroupService
export const groupService = new GroupService();
