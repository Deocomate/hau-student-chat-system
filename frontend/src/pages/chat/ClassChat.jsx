// src/pages/chat/ClassChat.jsx
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react'; // Thêm useRef
import ClassInfoDisplay from './components/ClassChat/ClassInfoDisplay';
import ChatWindow from './components/ChatWindow';
import { classMessageService } from '@/services/classMessage.service';
import { classRelatedService } from '@/services/class.service';
import MessageSocketService from '@/services/messageSocket.service';
import { useStomp } from '@/contexts/StompClientContext'; // Import useStomp
import { cn } from "@/lib/utils";
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

// Nhận isWebSocketConnected từ ChatPage
function ClassChat({ currentUser, isWebSocketConnected }) {
    const [classInfo, setClassInfo] = useState(null);
    const [messages, setMessages] = useState([]);
    const [isLoadingClassInfo, setIsLoadingClassInfo] = useState(true);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);
    const [errorClassInfo, setErrorClassInfo] = useState(null);
    const [errorMessages, setErrorMessages] = useState(null);
    const [isInfoVisibleMobile, setIsInfoVisibleMobile] = useState(true);

    // Lấy stompClient từ context
    const { stompClient } = useStomp();

    // Refs để lưu subscription objects
    const msgSubscriptionRef = useRef(null);
    const notifSubscriptionRef = useRef(null);

    const formatIncomingMessageForState = useCallback((rawMessage) => {
        return MessageSocketService.formatIncomingMessage(rawMessage, currentUser, null); // Class/Group không cần conversationDetails
    }, [currentUser]);

    const fetchClassInfo = useCallback(async () => {
        // ... (fetchClassInfo logic giữ nguyên) ...
        if (!currentUser || (currentUser.loaiTaiKhoan !== 'sinh_vien' && currentUser.loaiTaiKhoan !== 'can_bo_lop')) {
            setErrorClassInfo("Bạn không có quyền truy cập vào kênh chat lớp học.");
            setIsLoadingClassInfo(false);
            return null;
        }
        const lopHocId = currentUser.thongTinSinhVien?.lopHocId;
        if (!lopHocId) {
            setErrorClassInfo("Không thể xác định lớp học cho tài khoản này.");
            setIsLoadingClassInfo(false);
            return null;
        }

        setIsLoadingClassInfo(true);
        setErrorClassInfo(null);
        try {
            // GET /lop-hoc/cua-toi để lấy thông tin lớp của sinh viên/cán bộ lớp hiện tại
            const lopResponse = await classRelatedService.getLopHocById(lopHocId);
            if (lopResponse && lopResponse.status === 200 && lopResponse.result) {
                setClassInfo(lopResponse.result);
                return lopResponse.result;
            } else {
                setErrorClassInfo(lopResponse?.message || 'Không thể tải thông tin lớp học.');
                setClassInfo(null);
                return null;
            }
        } catch (error) {
            console.error("ClassChat: Error fetching class info:", error);
            setErrorClassInfo(error.response?.data?.message || error.message || "Lỗi tải thông tin lớp học.");
            setClassInfo(null);
            return null;
        } finally {
            setIsLoadingClassInfo(false);
        }
    }, [currentUser]);

    const fetchMessages = useCallback(async (currentClassInfo) => {
        // ... (fetchMessages logic giữ nguyên) ...
        if (!currentClassInfo || !currentClassInfo.id || !currentUser) return;
        setIsLoadingMessages(true);
        setErrorMessages(null);
        setMessages([]);
        try {
            // GET /tinnhanlop - backend tự xác định lớp của user
            const apiResponse = await classMessageService.getClassMessages(1, 50);
            if (apiResponse && apiResponse.status === 200 && apiResponse.result?.data) {
                const fetchedMessages = apiResponse.result.data
                    .map(msg => formatIncomingMessageForState(msg))
                    .filter(Boolean)
                    .reverse();
                setMessages(fetchedMessages);
            } else {
                setErrorMessages(apiResponse?.message || "Không thể tải tin nhắn lớp.");
            }
        } catch (error) {
            console.error(`ClassChat: Error fetching messages for class ${currentClassInfo.id}:`, error);
            setErrorMessages(error.response?.data?.message || `Lỗi tải tin nhắn lớp: ${error.message}`);
        } finally {
            setIsLoadingMessages(false);
        }
    }, [currentUser, formatIncomingMessageForState]);

    useEffect(() => {
        fetchClassInfo();
    }, [fetchClassInfo]);

    useEffect(() => {
        if (classInfo && classInfo.id) {
            fetchMessages(classInfo);
        } else {
            setMessages([]); // Clear messages if no class info
        }
    }, [classInfo, fetchMessages]);

    // Xử lý tin nhắn lớp học đến từ WebSocket
    const handleIncomingClassMessage = useCallback((incomingMsg) => {
        // --- START CHANGE: Ignore self-sent messages ---
        const senderId = incomingMsg?.nguoiGuiInfo?.id || incomingMsg?.nguoiGuiId;
        if (senderId === currentUser?.id) {
            console.log("ClassChat: Ignoring self-sent message WebSocket echo.");
            return; // Bỏ qua tin nhắn tự gửi
        }
        // --- END CHANGE ---

        // Chỉ xử lý nếu tin nhắn hợp lệ và thuộc lớp đang xem
        if (!incomingMsg || !incomingMsg.id || !currentUser || !classInfo || incomingMsg.lopHocId !== classInfo.id) return;

        const formattedMsg = formatIncomingMessageForState(incomingMsg);
        if (!formattedMsg) return;

        setMessages(prevMsgs => {
            if (prevMsgs.find(m => m.id === formattedMsg.id)) return prevMsgs; // Tránh trùng lặp
            return [...prevMsgs, formattedMsg];
        });
    }, [currentUser, classInfo, formatIncomingMessageForState]);

    // Xử lý notification lớp học từ WebSocket
    const handleClassNotification = useCallback((notification) => {
        if (!currentUser || !classInfo) return;
        const processed = MessageSocketService.processNotification(notification, currentUser.id);

        // Chỉ xử lý notification xóa tin nhắn cho lớp hiện tại
        if (processed.processed && processed.type === 'CLASS_MESSAGE_DELETED' && processed.classId === classInfo.id) {
            setMessages(prev => prev.filter(msg => msg.id !== processed.messageId));
            // Có thể cần fetch lại messages hoặc cập nhật last message nếu cần
        }
    }, [currentUser, classInfo]);

    // Effect để subscribe/unsubscribe WebSocket topics cho LỚP HỌC
    useEffect(() => {
        // Chỉ subscribe khi đã kết nối, có stompClient, có currentUser và có thông tin lớp học
        if (isWebSocketConnected && stompClient && currentUser && classInfo?.id) {
            const currentClassId = classInfo.id;
            const msgTopic = MessageSocketService.getClassMessagesTopic(currentClassId);
            const notifTopic = MessageSocketService.getClassNotificationsTopic(currentClassId);

            console.log(`ClassChat: Subscribing to ${msgTopic} and ${notifTopic}`);

            // Hủy sub cũ trước khi sub mới
            if (msgSubscriptionRef.current) {
                try { msgSubscriptionRef.current.unsubscribe(); } catch (e) { console.error("Error unsubscribing class msg:", e); }
            }
            if (notifSubscriptionRef.current) {
                try { notifSubscriptionRef.current.unsubscribe(); } catch (e) { console.error("Error unsubscribing class notif:", e); }
            }

            // Sub mới
            try {
                msgSubscriptionRef.current = stompClient.subscribe(msgTopic, (message) => {
                    try { handleIncomingClassMessage(JSON.parse(message.body)); }
                    catch (e) { console.error("Error parsing class message:", e, message.body); }
                });
            } catch (e) { console.error(`Error subscribing to ${msgTopic}:`, e); }

            try {
                notifSubscriptionRef.current = stompClient.subscribe(notifTopic, (message) => {
                    try { handleClassNotification(JSON.parse(message.body)); }
                    catch (e) { console.error("Error parsing class notification:", e, message.body); }
                });
            } catch (e) { console.error(`Error subscribing to ${notifTopic}:`, e); }

            // Cleanup khi component unmount hoặc classInfo thay đổi
            return () => {
                console.log(`ClassChat: Cleaning up subscriptions for class ${currentClassId}`);
                if (msgSubscriptionRef.current) {
                    try { msgSubscriptionRef.current.unsubscribe(); } catch (e) { console.error("Error unsubscribing class msg on cleanup:", e); }
                    msgSubscriptionRef.current = null;
                }
                if (notifSubscriptionRef.current) {
                    try { notifSubscriptionRef.current.unsubscribe(); } catch (e) { console.error("Error unsubscribing class notif on cleanup:", e); }
                    notifSubscriptionRef.current = null;
                }
            };
        } else {
            // Nếu không đủ điều kiện, đảm bảo đã hủy sub
            // console.log("ClassChat: Conditions not met for subscription, ensuring cleanup.");
            if (msgSubscriptionRef.current) {
                try { msgSubscriptionRef.current.unsubscribe(); } catch (e) { /* ignore */ }
                msgSubscriptionRef.current = null;
            }
            if (notifSubscriptionRef.current) {
                try { notifSubscriptionRef.current.unsubscribe(); } catch (e) { /* ignore */ }
                notifSubscriptionRef.current = null;
            }
        }
        // Dependencies: connection status, client instance, user, class info, and callbacks
    }, [isWebSocketConnected, stompClient, currentUser, classInfo, handleIncomingClassMessage, handleClassNotification]);


    // Gửi tin nhắn lớp học (qua HTTP POST)
    const handleSendMessage = async (text, file) => {
        if (!classInfo || !currentUser || (!text?.trim() && !file)) return;

        const optimisticId = `temp-class-${Date.now()}`;
        const tempMessage = {
            id: optimisticId,
            optimisticId: optimisticId, // For key fallback
            senderId: currentUser.id,
            senderName: currentUser.hoTen,
            senderAvatar: MessageSocketService._formatAvatarUrl(currentUser.anhDaiDien),
            text: text || '',
            timestamp: new Date().toISOString(),
            status: 'sending',
            classId: classInfo.id, // ID của lớp học
        };
        if (file) {
            tempMessage.attachmentName = file.name;
            tempMessage.attachmentType = file.type;
            if (file.type.startsWith('image/')) {
                tempMessage.attachmentUrl = URL.createObjectURL(file);
            }
        }
        setMessages(prev => [...prev, tempMessage]);

        try {
            // POST /tinnhanlop (backend tự xác định lớp từ user)
            const response = await classMessageService.sendClassMessage(
                { noiDung: text || '' }, // Chỉ cần nội dung
                file
            );

            if (response && (response.status === 201 || response.status === 200) && response.result) {
                const confirmedMsg = formatIncomingMessageForState(response.result);
                setMessages(prev => prev.map(msg =>
                    // Tìm bằng optimisticId và thay thế bằng tin nhắn đã xác nhận
                    msg.optimisticId === optimisticId ? { ...confirmedMsg, status: 'sent' } : msg
                ));
                // Không cần cập nhật conversation list vì ClassChat chỉ có 1 "conversation"
            } else {
                const failedId = response?.result?.id || optimisticId;
                setMessages(prev => prev.map(msg =>
                    msg.optimisticId === optimisticId ? { ...msg, id: failedId, status: 'failed' } : msg
                ));
                throw new Error(response?.message || "Gửi tin nhắn lớp thất bại");
            }
        } catch (error) {
            console.error("ClassChat: Error sending class message:", error);
            setMessages(prev => prev.map(msg =>
                msg.optimisticId === optimisticId ? { ...msg, status: 'failed' } : msg
            ));
            toast.error("Gửi tin nhắn lớp thất bại", {
                description: error.response?.data?.message || error.message || "Vui lòng thử lại."
            });
        }
    };

    const handleBackToInfo = () => setIsInfoVisibleMobile(true);
    const handleShowChatWindow = () => setIsInfoVisibleMobile(false);

    // Render Loading/Error/Content
    if (isLoadingClassInfo) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (errorClassInfo) {
        return (
            <div className="flex h-full w-full items-center justify-center p-4">
                <p className="text-destructive text-center">{errorClassInfo}</p>
            </div>
        );
    }

    if (!classInfo) {
        // This case might not be reachable if errorClassInfo handles it, but keep as fallback
        return (
            <div className="flex h-full w-full items-center justify-center p-4">
                <p className="text-muted-foreground">Không tìm thấy thông tin lớp học.</p>
            </div>
        );
    }

    // Render chat layout
    return (
        <div className="flex h-full w-full overflow-hidden">
            {/* Class Info Panel */}
            <div className={cn(
                "h-full flex-col border-r md:flex md:w-80 lg:w-96 overflow-y-auto",
                isInfoVisibleMobile ? "flex w-full" : "hidden"
            )}>
                <ClassInfoDisplay
                    classInfo={classInfo}
                    onShowChat={handleShowChatWindow}
                />
            </div>
            {/* Chat Window Panel */}
            <div className={cn(
                "flex-1 flex-col h-full",
                !isInfoVisibleMobile ? "flex w-full" : "hidden md:flex"
            )}>
                <ChatWindow
                    currentUser={currentUser}
                    // Tạo đối tượng conversation giả lập cho ChatHeader và MessageArea
                    selectedConversation={{
                        id: classInfo.id, // Dùng class ID
                        conversationId: `class_${classInfo.id}`, // Tạo ID unique cho context
                        name: classInfo.tenLop,
                        avatar: null, // Lớp không có avatar riêng
                        type: 'class'
                    }}
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    onBack={handleBackToInfo}
                    isLoading={isLoadingMessages}
                    error={errorMessages}
                    chatType="class" // Truyền type để ChatWindow biết ngữ cảnh
                />
            </div>
        </div>
    );
}

export default ClassChat;