// src/services/messageSocket.service.js
import { useStomp } from "@/contexts/StompClientContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

const MessageSocketService = {
  TOPICS: {
    PRIVATE_MESSAGES: '/user/queue/messages', // Tin nhắn 1-1 cho user hiện tại
    USER_NOTIFICATIONS: '/user/queue/notifications', // Notifications cá nhân (vd: xóa tin nhắn 1-1)
    USER_STATUS: '/user/queue/status', // Trạng thái user (vd: heartbeat response)

    // Prefixes, ID sẽ được thêm vào sau
    GROUP_MESSAGES_TOPIC_PREFIX: '/topic/group/', // vd: /topic/group/{groupId}
    CLASS_MESSAGES_TOPIC_PREFIX: '/topic/class/',   // vd: /topic/class/{classId}

    // Prefixes cho notifications của group và class, ID và "/notifications" sẽ được thêm sau
    GROUP_NOTIFICATIONS_TOPIC_BASE_PREFIX: '/topic/group/',
    CLASS_NOTIFICATIONS_TOPIC_BASE_PREFIX: '/topic/class/',
  },

  DESTINATIONS: {
    HEARTBEAT: '/app/heartbeat', // Gửi heartbeat lên server
    STATUS_UPDATE: '/app/status',   // Gửi cập nhật trạng thái lên server
    // Các destination khác như gửi tin nhắn, đọc tin nhắn,... sẽ được xử lý qua REST API
    // theo thiết kế hiện tại của backend.
  },

  // === Topic Helper Functions ===
  getGroupMessagesTopic: (groupId) =>
    `${MessageSocketService.TOPICS.GROUP_MESSAGES_TOPIC_PREFIX}${groupId}`,

  getClassMessagesTopic: (classId) =>
    `${MessageSocketService.TOPICS.CLASS_MESSAGES_TOPIC_PREFIX}${classId}`,

  getGroupNotificationsTopic: (groupId) =>
    `${MessageSocketService.TOPICS.GROUP_NOTIFICATIONS_TOPIC_BASE_PREFIX}${groupId}/notifications`,

  getClassNotificationsTopic: (classId) =>
    `${MessageSocketService.TOPICS.CLASS_NOTIFICATIONS_TOPIC_BASE_PREFIX}${classId}/notifications`,

  // === Message Formatting ===
  _formatAvatarUrl: (avatarPath) => {
    if (!avatarPath) return null;
    // Nếu avatarPath đã là URL đầy đủ hoặc blob URL (cho preview file) thì giữ nguyên
    if (avatarPath.startsWith('http') || avatarPath.startsWith('blob:')) return avatarPath;
    // Ngược lại, thêm prefix API_URL
    return `${API_URL}${avatarPath.startsWith('/') ? avatarPath : '/' + avatarPath}`;
  },

  formatIncomingMessage: (rawMessage, currentUser, conversationDetails = null) => {
    try {
      if (!rawMessage || !rawMessage.id) { // Kiểm tra rawMessage và id của nó
        console.warn('Invalid rawMessage received for formatting:', rawMessage);
        return null;
      }

      // Thông tin người gửi: ưu tiên từ nguoiGuiInfo nếu có (cho tin nhắn lớp/nhóm)
      // Nếu không, dùng nguoiGuiId (cho tin nhắn 1-1 hoặc khi nguoiGuiInfo không đầy đủ)
      const senderInfo = rawMessage.nguoiGuiInfo || {};
      const senderId = senderInfo.id || rawMessage.nguoiGuiId;

      if (senderId === undefined || senderId === null) {
        console.warn('Sender ID is undefined in rawMessage:', rawMessage);
        return null; // Bỏ qua nếu không có senderId
      }

      const isCurrentUserSender = senderId === currentUser?.id;
      let senderName, senderAvatar;

      if (isCurrentUserSender) {
        senderName = currentUser?.hoTen;
        senderAvatar = MessageSocketService._formatAvatarUrl(currentUser?.anhDaiDien);
      } else {
        // Tin nhắn 1-1 (private): thông tin người kia từ conversationDetails (nếu có) hoặc rawMessage.otherUser
        if (rawMessage.cuocTroChuyenId) {
          senderName = conversationDetails?.name || rawMessage.otherUser?.hoTen || 'Người lạ';
          senderAvatar = MessageSocketService._formatAvatarUrl(conversationDetails?.avatar || rawMessage.otherUser?.anhDaiDien);
        }
        // Tin nhắn nhóm hoặc lớp: thông tin người gửi từ senderInfo
        else {
          senderName = senderInfo.hoTen || 'Thành viên';
          senderAvatar = MessageSocketService._formatAvatarUrl(senderInfo.anhDaiDien);
        }
      }

      const formatted = {
        id: rawMessage.id,
        senderId: senderId,
        senderName: senderName,
        senderAvatar: senderAvatar,
        text: rawMessage.noiDung || '',
        timestamp: rawMessage.thoiGianGui, // ISO string
        status: isCurrentUserSender ? 'sent' : 'received', // Trạng thái ban đầu
      };

      // Xử lý file đính kèm
      if (rawMessage.dinhKemUrl) {
        formatted.attachmentUrl = MessageSocketService._formatAvatarUrl(rawMessage.dinhKemUrl);
        formatted.attachmentType = rawMessage.dinhKemLoai;
        formatted.attachmentName = rawMessage.dinhKemTenGoc;
      }

      // Thêm ID ngữ cảnh cho tin nhắn (để lọc hoặc xử lý ở UI)
      if (rawMessage.cuocTroChuyenId) formatted.conversationId = rawMessage.cuocTroChuyenId;
      if (rawMessage.nhomId) formatted.groupId = rawMessage.nhomId;
      if (rawMessage.lopHocId) formatted.classId = rawMessage.lopHocId;

      return formatted;
    } catch (error) {
      console.error('Error formatting incoming message:', error, rawMessage);
      return null;
    }
  },

  processNotification: (notification, currentUserId) => {
    if (!notification || !notification.type) {
      return { type: 'UNKNOWN', processed: false, originalData: notification };
    }

    const result = {
      type: notification.type,
      processed: true,
      originalData: notification,
      // Các trường chung có thể có
      timestamp: notification.timestamp || new Date().toISOString(),
    };

    switch (notification.type) {
      case 'MESSAGE_DELETED': // Cho tin nhắn 1-1
        result.messageId = notification.messageId;
        result.conversationId = notification.conversationId;
        // Backend không gửi deleterId, client tự kiểm tra
        break;
      case 'GROUP_MESSAGE_DELETED': // Cho tin nhắn nhóm
        result.messageId = notification.messageId;
        result.groupId = notification.nhomId;
        break;
      case 'CLASS_MESSAGE_DELETED': // Cho tin nhắn lớp
        result.messageId = notification.messageId;
        result.classId = notification.lopHocId;
        break;
      // Thêm các loại notification khác nếu có, ví dụ:
      // case 'USER_JOINED_GROUP':
      //   result.userId = notification.userId;
      //   result.groupId = notification.groupId;
      //   result.userName = notification.userName;
      //   break;
      default:
        result.processed = false; // Loại notification không xác định
        console.warn('Received unknown notification type:', notification);
    }
    return result;
  },

  // Các hàm gửi message qua STOMP như sendHeartbeat, updateStatus
  // Chúng sẽ được gọi từ StompClientContext hoặc nơi khác khi cần.
  sendHeartbeat: (stompClient) => {
    if (!stompClient || !stompClient.active) {
      console.warn(`Cannot send heartbeat: WebSocket not connected`);
      return false;
    }
    try {
      stompClient.publish({
        destination: MessageSocketService.DESTINATIONS.HEARTBEAT,
        body: JSON.stringify({ status: 'connected', timestamp: new Date().toISOString() })
      });
      return true;
    } catch (error) {
      console.error(`Error sending heartbeat:`, error);
      return false;
    }
  },

  updateStatus: (stompClient, status) => {
    if (!stompClient || !stompClient.active) {
      console.warn(`Cannot update status: WebSocket not connected`);
      return false;
    }
    try {
      stompClient.publish({
        destination: MessageSocketService.DESTINATIONS.STATUS_UPDATE,
        body: JSON.stringify({ status, timestamp: new Date().toISOString() })
      });
      return true;
    } catch (error) {
      console.error(`Error updating status:`, error);
      return false;
    }
  },
};

export default MessageSocketService;