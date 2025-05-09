import { apiService } from './api';

class GroupMessageService {

    async getGroupConversations() {
        // GET /tinnhannhom - Fetches list of group conversations for the current user
        return apiService.get('/tinnhannhom');
    }

    async getGroupMessages(groupId, pageIndex = 1, pageSize = 50) {
        // GET /tinnhannhom/{nhom_id} - Fetches messages for a specific group
        return apiService.get(`/tinnhannhom/${groupId}?pageIndex=${pageIndex}&pageSize=${pageSize}`);
    }

    async sendGroupMessage(groupId, messageData, file) {
        // POST /tinnhannhom/{nhom_id} - Sends a message to a specific group
        const formData = new FormData();

        // messageData should contain { noiDung: "..." }
        const tinNhanPart = { noiDung: messageData.noiDung || "" };
        formData.append('tinNhan', new Blob([JSON.stringify(tinNhanPart)], { type: 'application/json' }));

        if (file) {
            formData.append('file', file);
        }

        return apiService.post(`/tinnhannhom/${groupId}`, formData, {
            // Axios interceptor handles multipart/form-data header
        });
    }

    async deleteGroupMessage(messageId) {
        // DELETE /tinnhannhom/{id} - Deletes a group message by its ID
        // Note: The API doc mentions /tinnhannhom/{id} for delete. Assuming {id} is messageId.
        return apiService.delete(`/tinnhannhom/${messageId}`);
    }
}

export const groupMessageService = new GroupMessageService(); 