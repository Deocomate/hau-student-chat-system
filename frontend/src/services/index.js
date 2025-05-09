// src/services/index.js
import { apiService } from './api';
import { authService } from './auth.service';
import { userService } from './user.service';
import { messageService } from './message.service';
import { groupService } from './group.service';
import { classRelatedService } from './class.service'; // Đã đổi tên export trong file
import { departmentService } from './department.service'; // Service mới
import { privateMessageService } from './privateMessage.service'; // Service mới

export {
    apiService, authService, userService, messageService, groupService, classRelatedService, // Có thể export với tên cũ để tương thích ngược
    departmentService,
    privateMessageService,
};
