// src/pages/chat/components/ChatWindow.jsx
'use client';

import React from 'react';
import ChatHeader from './ChatHeader';
import MessageArea from './MessageArea';
import MessageInput from './MessageInput';
import { MessageSquareDashed, Loader2 } from 'lucide-react';
import { cn } from "@/lib/utils"; // Import cn nếu chưa có

function ChatWindow({
    currentUser, selectedConversation, messages, onSendMessage, onBack, isLoading, error
}) {

    // Placeholder - Giữ nguyên
    if (!selectedConversation) {
        return (<div className="flex h-full flex-col items-center justify-center bg-muted/40 p-8 text-center">
            <MessageSquareDashed className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-muted-foreground">Chọn một cuộc trò chuyện</p>
            <p className="text-sm text-muted-foreground">Bắt đầu nhắn tin...</p>
        </div>);
    }

    // Render Message Area conditionally - Giữ nguyên logic
    const renderMessageArea = () => {
        if (isLoading) {
            return (<div className="flex flex-1 justify-center items-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Đang tải tin nhắn...</span>
            </div>);
        }
        if (error) {
            return (<div className="flex flex-1 justify-center items-center p-4">
                <p className="text-sm text-destructive text-center">{error}</p>
            </div>);
        }
        return (// Quan trọng: Truyền currentUser và selectedConversation xuống MessageArea nếu cần
            <MessageArea
                messages={messages}
                currentUser={currentUser} // Pass currentUser
                conversation={selectedConversation} // Pass conversation context
            />);
    };

    return (// Quan trọng: flex flex-col h-full để component chiếm toàn bộ panel phải
        <div className="flex h-full flex-col bg-background">
            {/* Chat Header (Fixed height) */}
            <ChatHeader
                conversation={selectedConversation}
                onBack={onBack}
                messages={messages} // Pass messages to ChatHeader for info dialog
            />

            {/* Message Area (Takes remaining space, internal scroll) */}
            {/* Quan trọng: renderMessageArea cần trả về component có flex-1 */}
            {renderMessageArea()}

            {/* Message Input (Dynamic height) */}
            <MessageInput onSendMessage={onSendMessage} />
        </div>);
}

export default ChatWindow;