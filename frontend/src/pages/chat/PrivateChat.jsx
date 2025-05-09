// src/pages/chat/PrivateChat.jsx
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import PrivateChatList from './components/PrivateChat/PrivateChatList';
import ChatWindow from './components/ChatWindow';
import { privateMessageService } from '@/services/privateMessage.service';
import MessageSocketService from '@/services/messageSocket.service';
import { useStomp } from '@/contexts/StompClientContext';
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Loader2 } from 'lucide-react';

function PrivateChat({ currentUser, isWebSocketConnected }) {
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [isChatListVisibleMobile, setIsChatListVisibleMobile] = useState(true);
    const [isLoadingConversations, setIsLoadingConversations] = useState(true);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);
    const [errorConversations, setErrorConversations] = useState(null);
    const [errorMessages, setErrorMessages] = useState(null);

    const { stompClient } = useStomp();

    const msgSubscriptionRef = useRef(null);
    const notifSubscriptionRef = useRef(null);

    const formatIncomingMessageForState = useCallback((rawMessage) => {
        return MessageSocketService.formatIncomingMessage(rawMessage, currentUser, selectedConversation);
    }, [currentUser, selectedConversation]);

    const fetchConversations = useCallback(async () => {
        // ... (fetchConversations logic - Keep the existing implementation) ...
        if (!currentUser) return;
        setIsLoadingConversations(true);
        setErrorConversations(null);
        try {
            const apiResponse = await privateMessageService.getConversations();
            if (apiResponse && apiResponse.status === 200 && Array.isArray(apiResponse.result)) {
                const existingUnreadCounts = conversations.reduce((acc, conv) => {
                    if (conv.conversationId) {
                        acc[conv.conversationId] = conv.unreadCount;
                    }
                    return acc;
                }, {});

                const formattedConversations = apiResponse.result.map(conv => {
                    if (!conv.otherUser) {
                        console.error("PrivateChat: Missing otherUser in conversation data:", conv);
                        return null;
                    }
                    const lastMsg = conv.lastMessage;
                    const avatarUrl = MessageSocketService._formatAvatarUrl(conv.otherUser.anhDaiDien);

                    return {
                        id: conv.otherUser.id,
                        conversationId: conv.cuocTroChuyenId,
                        name: conv.otherUser.hoTen || 'Người dùng ẩn',
                        avatar: avatarUrl,
                        type: 'private',
                        lastMessageSenderId: lastMsg?.nguoiGuiId,
                        lastMessageContent: lastMsg?.noiDung || (lastMsg?.dinhKemTenGoc ? `Tệp: ${lastMsg.dinhKemTenGoc}` : (lastMsg?.dinhKemLoai ? 'Tệp đính kèm' : '')),
                        lastMessageAttachmentType: lastMsg?.dinhKemLoai,
                        timestamp: lastMsg?.thoiGianGui ? new Date(lastMsg.thoiGianGui).toLocaleTimeString([], {
                            hour: '2-digit', minute: '2-digit'
                        }) : '',
                        unreadCount: existingUnreadCounts[conv.cuocTroChuyenId] || 0,
                        createdAt: conv.lastMessageTime || conv.cuocTroChuyenId,
                    };
                }).filter(Boolean)
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

                setConversations(formattedConversations);
            } else {
                setErrorConversations(apiResponse?.message || "Không thể tải danh sách cuộc trò chuyện.");
                setConversations([]);
            }
        } catch (error) {
            console.error("PrivateChat: Error fetching conversations:", error);
            setErrorConversations(error.response?.data?.message || `Lỗi tải cuộc trò chuyện: ${error.message}`);
            setConversations([]);
        } finally {
            setIsLoadingConversations(false);
        }
    }, [currentUser]); // Removed conversations dependency

    const fetchMessages = useCallback(async (conversation) => {
        // ... (fetchMessages logic - Keep the existing implementation) ...
        if (!conversation || !conversation.conversationId || !currentUser) return;
        setIsLoadingMessages(true);
        setErrorMessages(null);
        setMessages([]);
        try {
            const apiResponse = await privateMessageService.getPrivateMessages(conversation.conversationId, 1, 50);
            if (apiResponse && apiResponse.status === 200 && apiResponse.result?.data) {
                const fetchedMessages = apiResponse.result.data
                    .map(msg => formatIncomingMessageForState(msg))
                    .filter(Boolean)
                    .reverse();
                setMessages(fetchedMessages);
            } else {
                setErrorMessages(apiResponse?.message || "Không thể tải tin nhắn.");
            }
        } catch (error) {
            console.error(`PrivateChat: Error fetching messages for ${conversation.conversationId}:`, error);
            setErrorMessages(error.response?.data?.message || `Lỗi tải tin nhắn: ${error.message}`);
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
            setConversations(prev => prev.map(c =>
                c.id === selectedConversation.id && c.conversationId === selectedConversation.conversationId
                    ? { ...c, unreadCount: 0 }
                    : c
            ));
        } else {
            setMessages([]);
        }
    }, [selectedConversation, fetchMessages]);

    // --- MODIFIED handleIncomingMessage ---
    const handleIncomingMessage = useCallback((incomingMsg) => {
        if (!incomingMsg || !incomingMsg.id || !currentUser) return;

        // --- START CHANGE: Ignore self-sent messages ---
        const senderId = incomingMsg.nguoiGuiId; // In private messages, nguoiGuiInfo is not present
        if (senderId === currentUser.id) {
            console.log("PrivateChat: Ignoring self-sent message WebSocket echo.");
            // We already handled this message via optimistic update + HTTP confirmation
            // We might still want to update the conversation list's last message based on this echo
            // for consistency, although the HTTP response handler already does this.
            // You could potentially add the conversation update logic here as well,
            // but be careful not to cause infinite loops if fetchConversations is a dependency.
            // For simplicity, we'll rely on the HTTP response handler to update the conversation list for the sender.
            return; // Exit the function
        }
        // --- END CHANGE ---

        // Proceed only if the message is from the OTHER user
        const formattedMsg = formatIncomingMessageForState(incomingMsg);
        if (!formattedMsg) return;

        const currentConvId = selectedConversation?.conversationId;
        const messageConvId = incomingMsg.cuocTroChuyenId;

        // Add to messages state ONLY if it belongs to the currently open conversation
        if (currentConvId && messageConvId === currentConvId) {
            setMessages(prevMsgs => {
                // Keep the duplicate check just in case (e.g., network issues causing duplicate deliveries)
                if (prevMsgs.find(m => m.id === formattedMsg.id)) return prevMsgs;
                return [...prevMsgs, formattedMsg];
            });
        }

        // Update conversations list (last message, unread count, order)
        setConversations(prevConvs => {
            const otherUserId = senderId; // We know senderId is not currentUser here
            const convIndex = prevConvs.findIndex(c => c.id === otherUserId && c.conversationId === messageConvId);

            let unreadIncrement = messageConvId !== currentConvId ? 1 : 0;

            if (convIndex > -1) { // Conversation exists
                const existingConv = prevConvs[convIndex];
                const updatedConv = {
                    ...existingConv,
                    lastMessageSenderId: formattedMsg.senderId,
                    lastMessageContent: formattedMsg.text || (formattedMsg.attachmentName ? `Tệp: ${formattedMsg.attachmentName}` : 'Tệp đính kèm'),
                    lastMessageAttachmentType: formattedMsg.attachmentType,
                    timestamp: new Date(formattedMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    unreadCount: (existingConv.unreadCount || 0) + unreadIncrement,
                    createdAt: formattedMsg.timestamp,
                };
                const newConvs = [...prevConvs];
                newConvs.splice(convIndex, 1);
                newConvs.unshift(updatedConv);
                return newConvs;
            } else { // New conversation from someone else
                console.log("PrivateChat: New conversation detected from other user via WebSocket, refetching conversations list.");
                fetchConversations();
                return prevConvs;
            }
        });

    }, [currentUser, selectedConversation, formatIncomingMessageForState, fetchConversations]);
    // --- END MODIFIED handleIncomingMessage ---

    const handleNotification = useCallback((notification) => {
        // ... (handleNotification logic - Keep the existing implementation) ...
        if (!currentUser) return;
        const processed = MessageSocketService.processNotification(notification, currentUser.id);

        if (processed.processed) {
            switch (processed.type) {
                case 'MESSAGE_DELETED':
                    if (processed.conversationId === selectedConversation?.conversationId) {
                        setMessages(prev => prev.filter(msg => msg.id !== processed.messageId));
                    }
                    fetchConversations();
                    break;
                default:
                    break;
            }
        }
    }, [currentUser, selectedConversation, fetchConversations]);

    // Effect to subscribe/unsubscribe
    useEffect(() => {
        if (isWebSocketConnected && stompClient && currentUser) {
            const msgTopic = MessageSocketService.TOPICS.PRIVATE_MESSAGES;
            const notifTopic = MessageSocketService.TOPICS.USER_NOTIFICATIONS;

            // console.log(`PrivateChat: Subscribing to ${msgTopic} and ${notifTopic}`);

            if (msgSubscriptionRef.current) {
                try { msgSubscriptionRef.current.unsubscribe(); } catch (e) { console.error("Error unsubscribing msg:", e); }
            }
            if (notifSubscriptionRef.current) {
                try { notifSubscriptionRef.current.unsubscribe(); } catch (e) { console.error("Error unsubscribing notif:", e); }
            }

            try {
                msgSubscriptionRef.current = stompClient.subscribe(msgTopic, (message) => {
                    try {
                        handleIncomingMessage(JSON.parse(message.body));
                    } catch (e) {
                        console.error("Error parsing private message:", e, message.body);
                    }
                });
            } catch (e) { console.error(`Error subscribing to ${msgTopic}:`, e); }

            try {
                notifSubscriptionRef.current = stompClient.subscribe(notifTopic, (message) => {
                    try {
                        handleNotification(JSON.parse(message.body));
                    } catch (e) {
                        console.error("Error parsing notification:", e, message.body);
                    }
                });
            } catch (e) { console.error(`Error subscribing to ${notifTopic}:`, e); }

            return () => {
                // console.log(`PrivateChat: Cleaning up subscriptions for ${msgTopic} and ${notifTopic}`);
                if (msgSubscriptionRef.current) {
                    try { msgSubscriptionRef.current.unsubscribe(); } catch (e) { console.error("Error unsubscribing msg on cleanup:", e); }
                    msgSubscriptionRef.current = null;
                }
                if (notifSubscriptionRef.current) {
                    try { notifSubscriptionRef.current.unsubscribe(); } catch (e) { console.error("Error unsubscribing notif on cleanup:", e); }
                    notifSubscriptionRef.current = null;
                }
            };
        } else {
            // console.log("PrivateChat: WebSocket not connected or client not available, skipping subscription.");
            if (msgSubscriptionRef.current) {
                try { msgSubscriptionRef.current.unsubscribe(); } catch (e) { /* ignore */ }
                msgSubscriptionRef.current = null;
            }
            if (notifSubscriptionRef.current) {
                try { notifSubscriptionRef.current.unsubscribe(); } catch (e) { /* ignore */ }
                notifSubscriptionRef.current = null;
            }
        }
    }, [isWebSocketConnected, stompClient, currentUser, handleIncomingMessage, handleNotification]);


    const handleSelectConversation = (conversation) => {
        // ... (handleSelectConversation logic - Keep the existing implementation) ...
        setSelectedConversation(conversation);
        if (window.innerWidth < 768) {
            setIsChatListVisibleMobile(false);
        }
    };

    const handleBackToList = () => setIsChatListVisibleMobile(true);

    const handleSendMessage = async (text, file) => {
        // ... (handleSendMessage logic - Keep the existing implementation) ...
        if (!selectedConversation || !currentUser || (!text?.trim() && !file)) return;

        const optimisticId = `temp-private-${Date.now()}`;
        const tempMessage = {
            id: optimisticId,
            optimisticId: optimisticId, // Add optimisticId explicitly for key fallback
            senderId: currentUser.id,
            senderName: currentUser.hoTen,
            senderAvatar: MessageSocketService._formatAvatarUrl(currentUser.anhDaiDien),
            text: text || '',
            timestamp: new Date().toISOString(),
            status: 'sending',
            conversationId: selectedConversation.conversationId,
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
            const response = await privateMessageService.sendPrivateMessage(
                selectedConversation.id,
                { noiDung: text || '' },
                file
            );

            if (response && (response.status === 201 || response.status === 200) && response.result) {
                const confirmedMsg = formatIncomingMessageForState(response.result);
                // Replace optimistic message with confirmed one
                setMessages(prev => prev.map(msg =>
                    msg.optimisticId === optimisticId ? { ...confirmedMsg, status: 'sent' } : msg
                ));

                // Update conversation list immediately for sender
                setConversations(prevConvs => {
                    const convIndex = prevConvs.findIndex(c => c.id === selectedConversation.id && c.conversationId === selectedConversation.conversationId);
                    if (convIndex === -1) return prevConvs;

                    const updatedConv = {
                        ...prevConvs[convIndex],
                        lastMessageSenderId: currentUser.id,
                        lastMessageContent: confirmedMsg.text || (confirmedMsg.attachmentName ? `Tệp: ${confirmedMsg.attachmentName}` : 'Tệp đính kèm'),
                        lastMessageAttachmentType: confirmedMsg.attachmentType,
                        timestamp: new Date(confirmedMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        unreadCount: 0,
                        createdAt: confirmedMsg.timestamp,
                    };
                    const newConvs = [...prevConvs];
                    newConvs.splice(convIndex, 1);
                    newConvs.unshift(updatedConv);
                    return newConvs;
                });
            } else {
                // Add real ID to failed message if available in error response
                const failedId = response?.result?.id || optimisticId;
                setMessages(prev => prev.map(msg =>
                    msg.optimisticId === optimisticId ? { ...msg, id: failedId, status: 'failed' } : msg
                ));
                throw new Error(response?.message || "Gửi tin nhắn thất bại");
            }
        } catch (error) {
            console.error("PrivateChat: Error sending private message:", error);
            setMessages(prev => prev.map(msg =>
                msg.optimisticId === optimisticId ? { ...msg, status: 'failed' } : msg
            ));
            toast.error("Gửi tin nhắn thất bại", {
                description: error.response?.data?.message || error.message || "Vui lòng thử lại."
            });
        }
    };

    // Render UI
    return (
        <div className="flex h-full w-full overflow-hidden">
            {/* Chat List Panel */}
            <div className={cn(
                "h-full flex-col border-r md:flex md:w-80 lg:w-96 overflow-y-auto",
                isChatListVisibleMobile ? "flex w-full" : "hidden"
            )}>
                {/* Loading/Error state for conversations */}
                {isLoadingConversations && (
                    <div className="flex items-center justify-center h-full p-4">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        <span className="ml-2 text-muted-foreground">Đang tải cuộc trò chuyện...</span>
                    </div>
                )}
                {errorConversations && !isLoadingConversations && (
                    <div className="p-4 text-center text-sm text-destructive">{errorConversations}</div>
                )}
                {!isLoadingConversations && !errorConversations && (
                    <PrivateChatList
                        conversations={conversations}
                        selectedConversationId={selectedConversation?.id}
                        onSelectConversation={handleSelectConversation}
                        // Pass loading/error states down if list component needs them
                        // isLoading={isLoadingConversations} 
                        // error={errorConversations}
                        currentUser={currentUser}
                        onRefresh={fetchConversations}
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
                    selectedConversation={selectedConversation}
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    onBack={handleBackToList}
                    isLoading={isLoadingMessages} // Loading state for messages
                    error={errorMessages} // Error state for messages
                    chatType="private"
                />
            </div>
        </div>
    );
}

export default PrivateChat;