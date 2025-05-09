// src/pages/chat/components/ChatListItem.jsx
'use client';

import React from 'react';
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Badge} from "@/components/ui/badge";
import {cn} from "@/lib/utils";
import {User, Users, School} from 'lucide-react'; // Icons for different types

// Màu sắc HAU
const hauPrimaryColor = "bg-blue-600";

// Define chat types (can be imported from a constants file)
const CHAT_TYPES = {
    PRIVATE: 'private', CLASS: 'class', GROUP: 'group',
};

function ChatListItem({conversation, isSelected, onSelect}) {
    // Destructure potentially missing properties with defaults
    const {
        id, name = 'Unknown', lastMessage = '', timestamp = '', avatar, // Avatar might be null
        unreadCount = 0, type = CHAT_TYPES.PRIVATE // Default to private if type is missing
    } = conversation;

    // Determine fallback icon and content
    let FallbackIcon = User; // Default for private
    if (type === CHAT_TYPES.CLASS) FallbackIcon = School; else if (type === CHAT_TYPES.GROUP) FallbackIcon = Users;

    const fallbackName = name?.split(' ')
        .map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || '?';

    return (<button
        onClick={onSelect}
        className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", isSelected ? `${hauPrimaryColor} text-primary-foreground shadow-sm` : "hover:bg-accent hover:text-accent-foreground")}
        aria-current={isSelected ? "page" : undefined} // Accessibility
    >
        {/* Avatar */}
        <Avatar className="h-10 w-10 flex-shrink-0 border">
            {avatar ? (<AvatarImage src={avatar} alt={name}/>) : (// Render icon if no avatar URL
                <AvatarFallback className={cn(isSelected ? "bg-blue-700 text-white" : "bg-muted")}>
                    <FallbackIcon className="h-5 w-5"/>
                </AvatarFallback>)}
            {/* Fallback with initials if image fails (AvatarPrimitive handles this) */}
            <AvatarFallback className={cn(isSelected ? "bg-blue-700 text-white" : "bg-muted")}>
                {fallbackName}
            </AvatarFallback>
        </Avatar>

        {/* Name and Last Message */}
        <div className="flex-1 overflow-hidden">
            <p className={cn("truncate text-sm font-semibold", isSelected ? "text-primary-foreground" : "text-foreground")}>
                {name}
            </p>
            <p className={cn("truncate text-xs", isSelected ? "text-blue-100" : "text-muted-foreground")}>
                {lastMessage || <span className="italic">Chưa có tin nhắn</span>} {/* Handle empty last message */}
            </p>
        </div>

        {/* Timestamp and Unread Count */}
        <div className="flex flex-col items-end text-xs ml-2 flex-shrink-0">
                <span className={cn("whitespace-nowrap", isSelected ? "text-blue-100" : "text-muted-foreground")}>
                    {timestamp}
                </span>
            {unreadCount > 0 && (<Badge variant={isSelected ? "secondary" : "default"}
                                        className={cn("mt-1 h-5 w-5 justify-center p-0 text-[10px]", !isSelected && `${hauPrimaryColor} text-white`)}>
                {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>)}
        </div>
    </button>);
}

export default ChatListItem;
