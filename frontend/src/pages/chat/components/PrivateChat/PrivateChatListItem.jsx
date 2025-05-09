// src/pages/chat/components/PrivateChat/PrivateChatListItem.jsx
'use client';

import React from 'react';
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Badge} from "@/components/ui/badge";
import {cn} from "@/lib/utils";
import {User, FileText, Image as ImageIcon} from 'lucide-react';
import {useAuth} from '@/contexts/AuthContext'; // Import useAuth để lấy currentUser

const hauPrimaryColor = "bg-blue-600";

function PrivateChatListItem({conversation, isSelected, onSelect}) {
    const {user: currentUser} = useAuth(); // Lấy thông tin người dùng hiện tại

    const {
        id, // ID của người đối thoại (otherUser)
        name = 'Unknown User',
        timestamp = '',
        avatar,
        unreadCount = 0, // Dữ liệu tin nhắn cuối cùng đã được thêm vào từ fetchConversations
        lastMessageSenderId,
        lastMessageContent,
        lastMessageAttachmentType
    } = conversation;

    const fallbackName = name?.split(' ')
        .map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || '?';

    // --- Logic hiển thị tin nhắn cuối cùng ---
    const renderLastMessage = () => {
        if (!lastMessageSenderId) {
            return <span className="italic">Chưa có tin nhắn</span>;
        }

        const isOwnLastMessage = lastMessageSenderId === currentUser?.id;
        const senderPrefix = isOwnLastMessage ? "Bạn: " : ""; // Không cần tên người kia ở chat 1-1

        // Kiểm tra nếu là tin nhắn chỉ có đính kèm
        if (!lastMessageContent && lastMessageAttachmentType) {
            if (lastMessageAttachmentType.startsWith('image/')) {
                return <span className='flex items-center gap-1'>{senderPrefix} <ImageIcon
                    className="h-3.5 w-3.5 inline-block"/> Hình ảnh</span>;
            } else {
                return <span className='flex items-center gap-1'>{senderPrefix} <FileText
                    className="h-3.5 w-3.5 inline-block"/> Tệp đính kèm</span>;
            }
        }

        // Nếu có nội dung text
        return senderPrefix + (lastMessageContent || ''); // Hiển thị nội dung text
    };
    // --- Kết thúc Logic ---

    return (<button
            onClick={onSelect}
            className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", isSelected ? `${hauPrimaryColor} text-primary-foreground shadow-sm` : "hover:bg-accent hover:text-accent-foreground")}
            aria-current={isSelected ? "page" : undefined}
        >
            <Avatar className="h-10 w-10 flex-shrink-0 border">
                {/* ... Avatar logic ... */}
                {avatar ? (<AvatarImage src={avatar} alt={name}/>) : (
                    <AvatarFallback className={cn(isSelected ? "bg-blue-700 text-white" : "bg-muted")}>
                        <User className="h-5 w-5"/>
                    </AvatarFallback>)}
                <AvatarFallback className={cn(isSelected ? "bg-blue-700 text-white" : "bg-muted")}>
                    {fallbackName}
                </AvatarFallback>
            </Avatar>

            {/* Cải thiện layout để đảm bảo timestamp luôn hiển thị */}
            <div className="flex flex-1 min-w-0 justify-between">
                <div className="min-w-0 mr-2 overflow-hidden">
                    <p className={cn("truncate text-sm font-semibold", isSelected ? "text-primary-foreground" : "text-foreground")}>
                        {name}
                    </p>
                    {/* Hiển thị tin nhắn cuối đã xử lý */}
                    <p className={cn("truncate max-w-full text-xs", isSelected ? "text-blue-100" : "text-muted-foreground")}>
                        {renderLastMessage()}
                    </p>
                </div>

                <div className="flex flex-col items-end text-xs flex-shrink-0">
                    <span className={cn("whitespace-nowrap", isSelected ? "text-blue-100" : "text-muted-foreground")}>
                        {timestamp}
                    </span>
                    {unreadCount > 0 && (<Badge
                        variant={isSelected ? "secondary" : "default"}
                        className={cn("mt-1 h-5 w-5 justify-center p-0 text-[10px]", !isSelected && `${hauPrimaryColor} text-white`)}
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>)}
                </div>
            </div>
        </button>);
}

export default PrivateChatListItem;