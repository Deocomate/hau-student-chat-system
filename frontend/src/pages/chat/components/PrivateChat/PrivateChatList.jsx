// src/pages/chat/components/PrivateChat/PrivateChatList.jsx
'use client';

import React, {useState, useMemo} from 'react';
import {Input} from "@/components/ui/input";
import {ScrollArea} from "@/components/ui/scroll-area";
import PrivateChatListItem from './PrivateChatListItem';
import NewChatDialog from './NewChatDialog';
import {Search, Loader2} from 'lucide-react';

function PrivateChatList({
                             conversations,
                             selectedConversationId,
                             onSelectConversation,
                             isLoading,
                             error,
                             onRefresh,
                             currentUser
                         }) { // Thêm currentUser nếu cần cho NewChatDialog
    const [searchTerm, setSearchTerm] = useState('');

    const filteredConversations = useMemo(() => {
        if (!conversations) return [];
        return conversations.filter(conv => conv.name?.toLowerCase().includes(searchTerm.toLowerCase())); // Thêm ?. để tránh lỗi nếu name là null
    }, [conversations, searchTerm]);

    return (<div className="flex h-full flex-col bg-background">
            {/* Header */}
            <div className="sticky top-0 z-10 border-b bg-background p-4">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xl font-semibold tracking-tight">Trò chuyện cá nhân</h2>
                    {/* Truyền onRefresh nếu NewChatDialog cần */}
                    <NewChatDialog onNewChatCreated={onRefresh}/>
                </div>
                {/* Search Input */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/>
                    <Input
                        type="search"
                        placeholder="Tìm kiếm người dùng..."
                        className="w-full rounded-lg bg-muted pl-9 pr-4 h-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        disabled={isLoading}
                    />
                </div>
            </div>

            {/* Conversation List */}
            <ScrollArea className="flex-1 px-2 py-2">
                {isLoading ? (<div className="flex justify-center items-center h-full py-10">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground"/>
                        <span className="ml-2 text-muted-foreground">Đang tải...</span>
                    </div>) : error ? (
                    <p className="p-4 text-center text-sm text-destructive">{error}</p>) : filteredConversations.length > 0 ? (
                    <div className="flex flex-col gap-1">
                        {filteredConversations.map((conv) => (// *** Sửa lỗi Key prop: dùng conv.id (là otherUser.id) hoặc conv.conversationId ***
                            <PrivateChatListItem
                                key={conv.conversationId || conv.id} // Ưu tiên conversationId nếu có, hoặc id (otherUser.id)
                                conversation={conv}
                                isSelected={conv.id === selectedConversationId} // Vẫn so sánh với otherUser.id
                                onSelect={() => onSelectConversation(conv)}
                            />))}
                    </div>) : (<p className="p-4 text-center text-sm text-muted-foreground">
                        {searchTerm ? "Không tìm thấy cuộc trò chuyện nào khớp với tìm kiếm." : "Bạn chưa có cuộc trò chuyện nào. Nhấn 'Tin nhắn mới' để bắt đầu."}
                    </p>)}
            </ScrollArea>
        </div>);
}

export default PrivateChatList;