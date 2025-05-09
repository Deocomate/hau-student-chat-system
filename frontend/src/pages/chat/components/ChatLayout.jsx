// src/pages/chat/components/ChatLayout.jsx
'use client';

import React from 'react';
import ChatSideBar from './ChatSideBar';
import {cn} from "@/lib/utils";

// Layout này nhận children là PrivateChat, ClassChat, hoặc GroupChat
function ChatLayout({currentUser, activeChatType, onSelectChatType, children}) {

    if (!currentUser) {
        return <div className="flex h-screen w-full items-center justify-center">Authenticating...</div>;
    }

    return (<div className="flex h-screen w-full overflow-hidden bg-background">
        {/* Sidebar (Fixed width, full height) */}
        <div
            className={cn("h-full md:flex md:w-20 flex-col items-center border-r bg-sidebar text-sidebar-foreground p-2 hidden")}
        >
            <ChatSideBar
                currentUser={currentUser}
                activeChatType={activeChatType}
                onSelectChatType={onSelectChatType}
            />
        </div>

        {/* Main Chat Area (Takes remaining width, full height, handles internal layout) */}
        {/* Quan trọng: Đảm bảo container này cũng có h-full và flex */}
        <div className="flex flex-1 flex-col h-full overflow-hidden">
            {/* Children (PrivateChat, ClassChat, GroupChat) sẽ được render ở đây */}
            {/* Các component con này cần tự quản lý layout flex và scroll bên trong */}
            {children}
        </div>
    </div>);
}

export default ChatLayout;