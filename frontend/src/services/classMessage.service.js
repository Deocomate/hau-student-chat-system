import { apiService } from './api';

class ClassMessageService {

    async getClassMessages(pageIndex = 1, pageSize = 50) {
        // GET /tinnhanlop - Fetches messages for the current user's class
        // Backend automatically determines class based on user token/session.
        return apiService.get(`/tinnhanlop?pageIndex=${pageIndex}&pageSize=${pageSize}`);
    }

    async sendClassMessage(messageData, file) {
        // POST /tinnhanlop - Sends a message to the current user's class
        const formData = new FormData();

        // messageData should contain { noiDung: "..." }
        const tinNhanPart = { noiDung: messageData.noiDung || "" };
        formData.append('tinNhan', new Blob([JSON.stringify(tinNhanPart)], { type: 'application/json' }));

        if (file) {
            formData.append('file', file);
        }

        return apiService.post('/tinnhanlop', formData, {
            // Axios interceptor handles multipart/form-data header
        });
    }

    async deleteClassMessage(messageId) {
        // DELETE /tinnhanlop/{id} - Deletes a class message by its ID
        return apiService.delete(`/tinnhanlop/${messageId}`);
    }
}

export const classMessageService = new ClassMessageService(); 