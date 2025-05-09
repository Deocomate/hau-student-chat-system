// src/services/privateMessage.service.js
import {apiService} from './api';

class PrivateMessageService {

    async getConversations() {
        // GET /tinnhan - Fetches list of 1-1 conversations for the current user [cite: 17, 18]
        return apiService.get('/tinnhan');
    }

    async getPrivateMessages(conversationId, pageIndex = 1, pageSize = 50) {
        // GET /tinnhan/{cuoc_tro_chuyen_id} [cite: 18, 19, 20, 21]
        return apiService.get(`/tinnhan/${conversationId}?pageIndex=${pageIndex}&pageSize=${pageSize}`);
    }

    async sendPrivateMessage(recipientId, messageData, file) {
        const formData = new FormData();

        // messageData should contain { noiDung: "..." }
        const tinNhanPart = {noiDung: messageData.noiDung || ""};
        formData.append('tinNhan', new Blob([JSON.stringify(tinNhanPart)], {type: 'application/json'}));

        if (file) {
            formData.append('file', file);
        }

        return apiService.post(`/tinnhan/${recipientId}`, formData, {
            // Axios interceptor handles multipart/form-data header
        });
    }

    async deletePrivateMessage(messageId) {
        // DELETE /tinnhan/{id} [cite: 15, 16, 17]
        return apiService.delete(`/tinnhan/${messageId}`);
    }
}

export const privateMessageService = new PrivateMessageService();