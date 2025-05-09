// src/pages/chat/components/ChatList.jsx
'use client';

import React, {useState, useMemo} from 'react';
import {Input} from "@/components/ui/input";
import {ScrollArea} from "@/components/ui/scroll-area";
import ChatListItem from './ChatListItem';
import {Search, Loader2} from 'lucide-react'; // Import Loader2 for loading state

// Define chat types (can be imported from a constants file)
const CHAT_TYPES = {
    PRIVATE: 'private', CLASS: 'class', GROUP: 'group',
};


function ChatList({conversations, selectedConversationId, onSelectConversation, isLoading, error, activeChatType}) {
    const [searchTerm, setSearchTerm] = useState('');

    // Filter conversations based on search term
    const filteredConversations = useMemo(() => {
        if (!conversations) return [];
        return conversations.filter(conv => conv.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [conversations, searchTerm]);

    // Determine the title based on active chat type
    const getTitle = (type) => {
        switch (type) {
            case CHAT_TYPES.PRIVATE:
                return "Trò chuyện cá nhân";
            case CHAT_TYPES.CLASS:
                return "Trò chuyện lớp học";
            case CHAT_TYPES.GROUP:
                return "Trò chuyện nhóm";
            default:
                return "Tin nhắn";
        }
    };

    return (<div className="flex h-full flex-col bg-background">
        {/* Header and Search */}
        <div className="sticky top-0 z-10 border-b bg-background p-4">
            <h2 className="text-xl font-semibold tracking-tight mb-3">{getTitle(activeChatType)}</h2>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/>
                <Input
                    type="search"
                    placeholder="Tìm kiếm..."
                    className="w-full rounded-lg bg-muted pl-9 pr-4 h-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    disabled={isLoading} // Disable search while loading
                />
            </div>
        </div>

        {/* Conversation List Area */}
        <ScrollArea className="flex-1 px-2 py-2">
            {isLoading ? (<div className="flex justify-center items-center h-full">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground"/>
                <span className="ml-2 text-muted-foreground">Đang tải...</span>
            </div>) : error ? (<p className="p-4 text-center text-sm text-destructive">
                {error}
            </p>) : filteredConversations.length > 0 ? (<div className="flex flex-col gap-1">
                {filteredConversations.map((conv) => (<ChatListItem
                    key={`${conv.type}-${conv.id}`} // Ensure unique key across types
                    conversation={conv}
                    isSelected={conv.id === selectedConversationId}
                    onSelect={() => onSelectConversation(conv)}
                />))}
            </div>) : (<p className="p-4 text-center text-sm text-muted-foreground">
                Không có cuộc trò chuyện nào.
            </p>)}
        </ScrollArea>
    </div>);
}

export default ChatList;
