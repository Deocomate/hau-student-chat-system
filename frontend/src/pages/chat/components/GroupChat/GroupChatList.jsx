'use client';

import React, { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import GroupChatListItem from './GroupChatListItem'; // Import specific item
import { Search, Loader2 } from 'lucide-react';

function GroupChatList({ conversations, selectedConversationId, onSelectConversation, isLoading, error }) {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredConversations = useMemo(() => {
        if (!conversations) return [];
        return conversations.filter(conv =>
            conv.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [conversations, searchTerm]);

    return (
        <div className="flex h-full flex-col bg-background">
            {/* Header and Search */}
            <div className="sticky top-0 z-10 border-b bg-background p-4">
                <h2 className="text-xl font-semibold tracking-tight mb-3">Trò chuyện nhóm</h2>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Tìm kiếm nhóm..."
                        className="w-full rounded-lg bg-muted pl-9 pr-4 h-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        disabled={isLoading}
                    />
                </div>
            </div>

            {/* Conversation List Area */}
            <ScrollArea className="flex-1 px-2 py-2">
                {isLoading ? (
                    <div className="flex justify-center items-center h-full">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        <span className="ml-2 text-muted-foreground">Đang tải...</span>
                    </div>
                ) : error ? (
                    <p className="p-4 text-center text-sm text-destructive">{error}</p>
                ) : filteredConversations.length > 0 ? (
                    <div className="flex flex-col gap-1">
                        {filteredConversations.map((conv) => (
                            <GroupChatListItem // Use specific item component
                                key={conv.id} // Use group ID as key
                                conversation={conv}
                                isSelected={conv.id === selectedConversationId}
                                onSelect={() => onSelectConversation(conv)}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="p-4 text-center text-sm text-muted-foreground">
                        Bạn chưa tham gia nhóm nào.
                    </p>
                )}
            </ScrollArea>
        </div>
    );
}

export default GroupChatList; 