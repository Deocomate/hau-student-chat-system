// src/pages/chat/GroupChat.jsx
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react'; // Thêm useRef
import GroupChatList from './components/GroupChat/GroupChatList';
import ChatWindow from './components/ChatWindow';
import { groupMessageService } from '@/services/groupMessage.service';
import MessageSocketService from '@/services/messageSocket.service';
import { useStomp } from '@/contexts/StompClientContext'; // Import useStomp
import { cn } from "@/lib/utils";
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

// Nhận isWebSocketConnected từ ChatPage
function GroupChat({ currentUser, isWebSocketConnected }) {
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [isChatListVisibleMobile, setIsChatListVisibleMobile] = useState(true);
    const [isLoadingConversations, setIsLoadingConversations] = useState(true);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);
    const [errorConversations, setErrorConversations] = useState(null);
    const [errorMessages, setErrorMessages] = useState(null);

    // Lấy stompClient từ context
    const { stompClient } = useStomp();

    // Refs để lưu subscription objects, dùng Map cho group chat vì có thể sub nhiều group
    const groupSubscriptionsRef = useRef({}); // { [groupId]: { msgSub: obj, notifSub: obj } }

    const formatIncomingMessageForState = useCallback((rawMessage) => {
        return MessageSocketService.formatIncomingMessage(rawMessage, currentUser, null); // Group chat không cần conversationDetails
    }, [currentUser]);

    const fetchConversations = useCallback(async () => {
        // ... (fetchConversations logic giữ nguyên) ...
        if (!currentUser) return;
        setIsLoadingConversations(true);
        setErrorConversations(null);
        try {
            const apiResponse = await groupMessageService.getGroupConversations();
            if (apiResponse && apiResponse.status === 200 && Array.isArray(apiResponse.result)) {
                // Keep existing unread counts
                const existingUnreadCounts = conversations.reduce((acc, conv) => {
                    if (conv.id) { // Group uses 'id' for the group ID
                        acc[conv.id] = conv.unreadCount;
                    }
                    return acc;
                }, {});

                const formattedConversations = apiResponse.result.map(conv => {
                    if (!conv.groupInfo) {
                        console.error("GroupChat: Missing groupInfo in conversation data:", conv);
                        return null;
                    }
                    const lastMsg = conv.lastMessage;
                    const avatarUrl = MessageSocketService._formatAvatarUrl(conv.groupInfo.anhDaiDienNhom);

                    return {
                        id: conv.groupInfo.id, // ID của group
                        // conversationId không dùng trực tiếp ở đây, nhưng có thể tạo nếu cần
                        name: conv.groupInfo.tenNhom || 'Nhóm không tên',
                        avatar: avatarUrl,
                        type: 'group', // Loại chat
                        lastMessageSenderId: lastMsg?.nguoiGuiInfo?.id,
                        lastMessageSenderName: lastMsg?.nguoiGuiInfo?.hoTen,
                        lastMessageContent: lastMsg?.noiDung || (lastMsg?.dinhKemTenGoc ? `Tệp: ${lastMsg.dinhKemTenGoc}` : (lastMsg?.dinhKemLoai ? 'Tệp đính kèm' : '')),
                        lastMessageAttachmentType: lastMsg?.dinhKemLoai,
                        timestamp: lastMsg?.thoiGianGui ? new Date(lastMsg.thoiGianGui).toLocaleTimeString([], {
                            hour: '2-digit', minute: '2-digit'
                        }) : '',
                        unreadCount: existingUnreadCounts[conv.groupInfo.id] || 0,
                        createdAt: conv.lastMessageTime || conv.groupInfo.id?.toString(), // Dùng ID group làm fallback cho sort
                    };
                }).filter(Boolean)
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // Sắp xếp theo hoạt động mới nhất

                setConversations(formattedConversations);
            } else {
                setErrorConversations(apiResponse?.message || "Không thể tải danh sách nhóm chat.");
                setConversations([]);
            }
        } catch (error) {
            console.error("GroupChat: Error fetching group conversations:", error);
            setErrorConversations(error.response?.data?.message || `Lỗi tải nhóm chat: ${error.message}`);
            setConversations([]);
        } finally {
            setIsLoadingConversations(false);
        }
    }, [currentUser]); // Bỏ conversations dependency

    const fetchMessages = useCallback(async (conversation) => {
        // ... (fetchMessages logic giữ nguyên) ...
        if (!conversation || !conversation.id || !currentUser) return;
        setIsLoadingMessages(true);
        setErrorMessages(null);
        setMessages([]);
        try {
            // GET /tinnhannhom/{nhom_id}
            const apiResponse = await groupMessageService.getGroupMessages(conversation.id, 1, 50);
            if (apiResponse && apiResponse.status === 200 && apiResponse.result?.data) {
                const fetchedMessages = apiResponse.result.data
                    .map(msg => formatIncomingMessageForState(msg))
                    .filter(Boolean)
                    .reverse();
                setMessages(fetchedMessages);
            } else {
                setErrorMessages(apiResponse?.message || "Không thể tải tin nhắn nhóm.");
            }
        } catch (error) {
            console.error(`GroupChat: Error fetching messages for group ${conversation.id}:`, error);
            setErrorMessages(error.response?.data?.message || `Lỗi tải tin nhắn nhóm: ${error.message}`);
        } finally {
            setIsLoadingMessages(false);
        }
    }, [currentUser, formatIncomingMessageForState]);

    useEffect(() => {
        fetchConversations();
    }, [fetchConversations]);

    useEffect(() => {
        if (selectedConversation) {
            fetchMessages(selectedConversation);
            // Reset unread count for the selected group
            setConversations(prev => prev.map(c =>
                c.id === selectedConversation.id ? { ...c, unreadCount: 0 } : c
            ));
        } else {
            setMessages([]); // Clear messages if no group selected
        }
        // Subscribe/Unsubscribe logic is handled in the next useEffect based on selectedConversation.id
    }, [selectedConversation, fetchMessages]);

    // Xử lý tin nhắn nhóm đến từ WebSocket
    const handleIncomingGroupMessage = useCallback((incomingMsg) => {
        // --- START CHANGE: Ignore self-sent messages ---
        const senderId = incomingMsg?.nguoiGuiInfo?.id || incomingMsg?.nguoiGuiId;
        if (senderId === currentUser?.id) {
            console.log("GroupChat: Ignoring self-sent message WebSocket echo.");
            return;
        }
        // --- END CHANGE ---

        if (!incomingMsg || !incomingMsg.id || !currentUser || incomingMsg.nhomId === undefined) return;

        const formattedMsg = formatIncomingMessageForState(incomingMsg);
        if (!formattedMsg) return;

        const currentGroupId = selectedConversation?.id;
        const messageGroupId = incomingMsg.nhomId;

        // Add to messages state ONLY if it belongs to the currently open group
        if (currentGroupId && messageGroupId === currentGroupId) {
            setMessages(prevMsgs => {
                if (prevMsgs.find(m => m.id === formattedMsg.id)) return prevMsgs;
                return [...prevMsgs, formattedMsg];
            });
        }

        // Update conversations list
        setConversations(prevConvs => {
            const convIndex = prevConvs.findIndex(c => c.id === messageGroupId);
            if (convIndex === -1) {
                // If group not in list, refetch conversations to get its info
                console.log("GroupChat: New group activity detected, refetching list.");
                fetchConversations();
                return prevConvs;
            }

            const existingConv = prevConvs[convIndex];
            const unreadIncrement = (messageGroupId !== currentGroupId) ? 1 : 0; // Increment if group not open

            const updatedConv = {
                ...existingConv,
                lastMessageSenderId: formattedMsg.senderId,
                lastMessageSenderName: formattedMsg.senderName,
                lastMessageContent: formattedMsg.text || (formattedMsg.attachmentName ? `Tệp: ${formattedMsg.attachmentName}` : 'Tệp đính kèm'),
                lastMessageAttachmentType: formattedMsg.attachmentType,
                timestamp: new Date(formattedMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                unreadCount: (existingConv.unreadCount || 0) + unreadIncrement,
                createdAt: formattedMsg.timestamp, // Update timestamp for sorting
            };

            const newConvs = [...prevConvs];
            newConvs.splice(convIndex, 1);
            newConvs.unshift(updatedConv); // Move updated conv to top
            return newConvs;
        });

    }, [currentUser, selectedConversation, formatIncomingMessageForState, fetchConversations]);

    // Xử lý notification nhóm từ WebSocket
    const handleGroupNotification = useCallback((notification) => {
        if (!currentUser) return;
        const processed = MessageSocketService.processNotification(notification, currentUser.id);

        // Handle group message deletion notification
        if (processed.processed && processed.type === 'GROUP_MESSAGE_DELETED') {
            // If the deleted message belongs to the currently selected group, remove it from messages
            if (processed.groupId === selectedConversation?.id) {
                setMessages(prev => prev.filter(msg => msg.id !== processed.messageId));
            }
            // Refresh conversations list to update the last message preview
            fetchConversations();
        }
        // Handle other group notifications (e.g., user joined/left) if needed
    }, [currentUser, selectedConversation, fetchConversations]);

    // Effect để subscribe/unsubscribe WebSocket topics cho NHÓM ĐANG CHỌN
    useEffect(() => {
        // Cleanup function to unsubscribe from the previous group
        const unsubscribeFromPreviousGroup = () => {
            const previousGroupId = selectedConversation?.id; // Get ID before potential change
            if (previousGroupId && groupSubscriptionsRef.current[previousGroupId]) {
                const { msgSub, notifSub } = groupSubscriptionsRef.current[previousGroupId];
                console.log(`GroupChat: Unsubscribing from previous group ${previousGroupId}`);
                if (msgSub) {
                    try { msgSub.unsubscribe(); } catch (e) { console.error("Error unsubscribing group msg:", e); }
                }
                if (notifSub) {
                    try { notifSub.unsubscribe(); } catch (e) { console.error("Error unsubscribing group notif:", e); }
                }
                delete groupSubscriptionsRef.current[previousGroupId]; // Remove from ref
            }
        };

        // Subscribe to the new selected group
        if (isWebSocketConnected && stompClient && currentUser && selectedConversation?.id) {
            const currentGroupId = selectedConversation.id;

            // Unsubscribe from the *previous* group before subscribing to the new one
            // This should ideally happen *before* the state change fully propagates,
            // but putting it here ensures cleanup if the selection changes rapidly.
            // Note: This might briefly unsubscribe/resubscribe if fetchMessages causes a state change
            // that triggers this effect again for the *same* selectedConversation.
            // A more robust solution might involve tracking the *previous* selected ID.
            // However, for simplicity, let's unsubscribe all potential old ones from the ref.
            Object.keys(groupSubscriptionsRef.current).forEach(groupId => {
                if (groupId !== currentGroupId.toString()) { // Keep the current one if already subscribed
                    const { msgSub, notifSub } = groupSubscriptionsRef.current[groupId];
                    console.log(`GroupChat: Cleaning up old subscription for group ${groupId}`);
                    if (msgSub) try { msgSub.unsubscribe(); } catch (e) { }
                    if (notifSub) try { notifSub.unsubscribe(); } catch (e) { }
                    delete groupSubscriptionsRef.current[groupId];
                }
            });


            // Only subscribe if not already subscribed to this group
            if (!groupSubscriptionsRef.current[currentGroupId]) {
                const msgTopic = MessageSocketService.getGroupMessagesTopic(currentGroupId);
                const notifTopic = MessageSocketService.getGroupNotificationsTopic(currentGroupId);

                console.log(`GroupChat: Subscribing to ${msgTopic} and ${notifTopic}`);

                let msgSub = null;
                let notifSub = null;

                try {
                    msgSub = stompClient.subscribe(msgTopic, (message) => {
                        try { handleIncomingGroupMessage(JSON.parse(message.body)); }
                        catch (e) { console.error("Error parsing group message:", e, message.body); }
                    });
                } catch (e) { console.error(`Error subscribing to ${msgTopic}:`, e); }

                try {
                    notifSub = stompClient.subscribe(notifTopic, (message) => {
                        try { handleGroupNotification(JSON.parse(message.body)); }
                        catch (e) { console.error("Error parsing group notification:", e, message.body); }
                    });
                } catch (e) { console.error(`Error subscribing to ${notifTopic}:`, e); }

                // Store the new subscriptions in the ref
                groupSubscriptionsRef.current[currentGroupId] = { msgSub, notifSub };
            }
        } else {
            // If disconnected or no group selected, unsubscribe all
            unsubscribeFromPreviousGroup(); // Call cleanup for the last selected group
        }

        // Cleanup function for when the component unmounts or selectedConversation changes
        return () => {
            // Unsubscribe from the group that was selected when this effect instance ran
            const groupIdToUnsubscribe = selectedConversation?.id;
            if (groupIdToUnsubscribe && groupSubscriptionsRef.current[groupIdToUnsubscribe]) {
                const { msgSub, notifSub } = groupSubscriptionsRef.current[groupIdToUnsubscribe];
                console.log(`GroupChat: Cleaning up subscriptions for group ${groupIdToUnsubscribe}`);
                if (msgSub) try { msgSub.unsubscribe(); } catch (e) { }
                if (notifSub) try { notifSub.unsubscribe(); } catch (e) { }
                delete groupSubscriptionsRef.current[groupIdToUnsubscribe];
            }
        };
        // Depend on connection, client, user, and importantly, selectedConversation to trigger sub/unsub
    }, [isWebSocketConnected, stompClient, currentUser, selectedConversation, handleIncomingGroupMessage, handleGroupNotification]);


    const handleSelectConversation = (conversation) => {
        // ... (handleSelectConversation logic giữ nguyên) ...
        setSelectedConversation(conversation);
        if (window.innerWidth < 768) {
            setIsChatListVisibleMobile(false);
        }
    };

    const handleBackToList = () => setIsChatListVisibleMobile(true);

    const handleSendMessage = async (text, file) => {
        // ... (handleSendMessage logic giữ nguyên, nhưng cập nhật key) ...
        if (!selectedConversation || !currentUser || (!text?.trim() && !file)) return;

        const optimisticId = `temp-group-${Date.now()}`;
        const tempMessage = {
            id: optimisticId,
            optimisticId: optimisticId, // For key fallback
            senderId: currentUser.id,
            senderName: currentUser.hoTen,
            senderAvatar: MessageSocketService._formatAvatarUrl(currentUser.anhDaiDien),
            text: text || '',
            timestamp: new Date().toISOString(),
            status: 'sending',
            groupId: selectedConversation.id, // ID của group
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
            // POST /tinnhannhom/{nhom_id}
            const response = await groupMessageService.sendGroupMessage(
                selectedConversation.id, // groupId
                { noiDung: text || '' },
                file
            );

            if (response && (response.status === 201 || response.status === 200) && response.result) {
                const confirmedMsg = formatIncomingMessageForState(response.result);
                setMessages(prev => prev.map(msg =>
                    msg.optimisticId === optimisticId ? { ...confirmedMsg, status: 'sent' } : msg
                ));

                // Cập nhật conversation list ngay lập tức cho người gửi
                setConversations(prevConvs => {
                    const convIndex = prevConvs.findIndex(c => c.id === selectedConversation.id);
                    if (convIndex === -1) return prevConvs;

                    const updatedConv = {
                        ...prevConvs[convIndex],
                        lastMessageSenderId: currentUser.id, // Là người gửi
                        lastMessageSenderName: currentUser.hoTen, // Tên người gửi
                        lastMessageContent: confirmedMsg.text || (confirmedMsg.attachmentName ? `Tệp: ${confirmedMsg.attachmentName}` : 'Tệp đính kèm'),
                        lastMessageAttachmentType: confirmedMsg.attachmentType,
                        timestamp: new Date(confirmedMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        createdAt: confirmedMsg.timestamp, // Cập nhật thời gian hoạt động
                    };
                    const newConvs = [...prevConvs];
                    newConvs.splice(convIndex, 1);
                    newConvs.unshift(updatedConv);
                    return newConvs;
                });
            } else {
                const failedId = response?.result?.id || optimisticId;
                setMessages(prev => prev.map(msg =>
                    msg.optimisticId === optimisticId ? { ...msg, id: failedId, status: 'failed' } : msg
                ));
                throw new Error(response?.message || "Gửi tin nhắn nhóm thất bại");
            }
        } catch (error) {
            console.error("GroupChat: Error sending group message:", error);
            setMessages(prev => prev.map(msg =>
                msg.optimisticId === optimisticId ? { ...msg, status: 'failed' } : msg
            ));
            toast.error("Gửi tin nhắn nhóm thất bại", {
                description: error.response?.data?.message || error.message || "Vui lòng thử lại."
            });
        }
    };

    // Render UI
    return (
        <div className="flex h-full w-full overflow-hidden">
            {/* Group Chat List Panel */}
            <div className={cn(
                "h-full flex-col border-r md:flex md:w-80 lg:w-96 overflow-y-auto",
                isChatListVisibleMobile ? "flex w-full" : "hidden"
            )}>
                {isLoadingConversations && (
                    <div className="flex items-center justify-center h-full p-4">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        <span className="ml-2 text-muted-foreground">Đang tải nhóm chat...</span>
                    </div>
                )}
                {errorConversations && !isLoadingConversations && (
                    <div className="p-4 text-center text-sm text-destructive">{errorConversations}</div>
                )}
                {!isLoadingConversations && !errorConversations && (
                    <GroupChatList
                        conversations={conversations}
                        selectedConversationId={selectedConversation?.id}
                        onSelectConversation={handleSelectConversation}
                        // Pass loading/error if list component needs them
                        // isLoading={isLoadingConversations}
                        // error={errorConversations} 
                        currentUser={currentUser}
                        onRefresh={fetchConversations} // Optional: if list needs a manual refresh button
                    />
                )}
            </div>

            {/* Chat Window Panel */}
            <div className={cn(
                "flex-1 flex-col h-full",
                !isChatListVisibleMobile ? "flex w-full" : "hidden md:flex"
            )}>
                <ChatWindow
                    currentUser={currentUser}
                    selectedConversation={selectedConversation} // Chứa id, name, avatar, type='group'
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    onBack={handleBackToList}
                    isLoading={isLoadingMessages}
                    error={errorMessages}
                    chatType="group" // Quan trọng: để MessageItem hiển thị tên người gửi khác
                />
            </div>
        </div>
    );
}

export default GroupChat; 