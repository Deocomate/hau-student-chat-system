// src/pages/chat/ChatPage.jsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import ChatLayout from './components/ChatLayout';
import PrivateChat from './PrivateChat';
import ClassChat from './ClassChat';
import GroupChat from './GroupChat';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { StompClientProvider, useStomp } from '@/contexts/StompClientContext';
import MessageSocketService from '@/services/messageSocket.service';

const CHAT_TYPES = {
    PRIVATE: 'private', CLASS: 'class', GROUP: 'group',
};

function ChatPageContentInternal() {
    const { user, loading, isAuthenticated, getAccessToken } = useAuth();
    const router = useRouter();
    const [activeChatType, setActiveChatType] = useState(CHAT_TYPES.PRIVATE);

    // Get state and connect/disconnect actions from context
    const { connect, disconnect, isConnected, isConnecting, stompClient } = useStomp();

    // Effect to initiate connection only when authenticated and necessary
    useEffect(() => {
        const initializeWebSocket = async () => {
            if (loading) return; // Wait for auth loading to finish

            if (isAuthenticated && user && !isConnected && !isConnecting) {
                // Only connect if authenticated, user exists, not connected, and not already connecting
                const token = await getAccessToken();
                if (token) {
                    console.log("ChatPage: Auth complete, initiating WebSocket connection.");
                    await connect(token); // Use the connect function from context
                } else {
                    console.error("ChatPage: Failed to get access token for WebSocket connection.");
                    // Handle appropriately, maybe redirect or show error
                }
            } else if (!isAuthenticated && !loading) {
                // If not authenticated (and not loading), ensure disconnection
                console.log("ChatPage: User not authenticated, ensuring disconnection.");
                disconnect(); // Ensure cleanup if somehow connection was attempted before auth finished
            }
        };

        initializeWebSocket();

        // No specific cleanup needed here for the connection itself,
        // StompClientProvider handles disconnect on unmount or auth loss.

    }, [isAuthenticated, user, isConnected, isConnecting, loading, getAccessToken, connect, disconnect]); // Dependencies


    // Redirect if not authenticated after loading
    useEffect(() => {
        if (!loading && !isAuthenticated) {
            console.log("ChatPage: Redirecting to login.");
            router.push('/login');
        }
    }, [loading, isAuthenticated, router]);

    // Optional: Heartbeat interval (can be kept or removed based on need)
    useEffect(() => {
        let heartbeatIntervalId = null;
        // Use the stompClient from the context directly
        if (isConnected && stompClient) {
            const currentClient = stompClient; // Capture client instance

            const sendBeat = () => {
                if (currentClient.active) { // Check if still active before sending
                    MessageSocketService.sendHeartbeat(currentClient);
                } else {
                    console.warn("ChatPage: Cannot send heartbeat, client not active.");
                    clearInterval(heartbeatIntervalId); // Stop interval if client becomes inactive
                }
            };

            sendBeat(); // Send initial beat
            heartbeatIntervalId = setInterval(sendBeat, 30000);
            console.log("ChatPage: Heartbeat interval started.");
        }

        return () => {
            if (heartbeatIntervalId) {
                clearInterval(heartbeatIntervalId);
                console.log("ChatPage: Heartbeat interval cleared.");
            }
        };
    }, [isConnected, stompClient]); // Depend on isConnected and the client instance


    if (loading || !isAuthenticated || !user) {
        return <div className="flex h-screen w-full items-center justify-center">Loading Chat...</div>;
    }

    const renderChatComponent = () => {
        // Pass isConnected down so child components know when they can subscribe
        switch (activeChatType) {
            case CHAT_TYPES.PRIVATE:
                return <PrivateChat currentUser={user} isWebSocketConnected={isConnected} />;
            case CHAT_TYPES.CLASS:
                if (user.loaiTaiKhoan === 'can_bo_phong_ban') {
                    return <div className="flex h-full w-full items-center justify-center p-4">
                        <p className="text-muted-foreground">Bạn không có quyền truy cập kênh chat này.</p>
                    </div>;
                }
                return <ClassChat currentUser={user} isWebSocketConnected={isConnected} />;
            case CHAT_TYPES.GROUP:
                return <GroupChat currentUser={user} isWebSocketConnected={isConnected} />;
            default:
                return <PrivateChat currentUser={user} isWebSocketConnected={isConnected} />;
        }
    };

    const handleSelectChatType = useCallback((type) => {
        if (Object.values(CHAT_TYPES).includes(type)) {
            if (type === CHAT_TYPES.CLASS && user?.loaiTaiKhoan === 'can_bo_phong_ban') {
                console.warn("ChatPage: Cán bộ phòng ban không thể chọn kênh Lớp học.");
                return;
            }
            setActiveChatType(type);
        } else {
            console.warn(`ChatPage: Attempted to set invalid chat type: ${type}`);
            setActiveChatType(CHAT_TYPES.PRIVATE);
        }
    }, [user?.loaiTaiKhoan]);

    return (
        <ChatLayout
            currentUser={user}
            activeChatType={activeChatType}
            onSelectChatType={handleSelectChatType}
        >
            {/* Render loading/connecting indicator if needed */}
            {isConnecting && <div className="absolute top-0 left-0 right-0 p-2 bg-yellow-100 text-yellow-800 text-xs text-center z-50">Đang kết nối...</div>}
            {renderChatComponent()}
        </ChatLayout>
    );
}

function ChatPage() {
    return (
        // Provider remains at the top level
        <StompClientProvider>
            <ChatPageContentInternal />
        </StompClientProvider>
    );
}

export default ChatPage;