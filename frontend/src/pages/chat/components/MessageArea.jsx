// src/pages/chat/components/MessageArea.jsx
'use client';

import React, { useEffect, useRef, useMemo } from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import MessageItem from './MessageItem';
import { format, isToday, isYesterday, isSameDay, parseISO } from 'date-fns';
import { cn } from "@/lib/utils";

function MessageArea({ messages, currentUser, conversation }) {
    const scrollAreaRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Group messages by date
    const groupedMessages = useMemo(() => {
        if (!messages || messages.length === 0) return [];

        const groups = [];
        let currentDate = null;
        let currentGroup = [];

        messages.forEach(message => {
            if (!message.timestamp) {
                currentGroup.push(message);
                return;
            }

            try {
                const messageDate = parseISO(message.timestamp);
                // If date changes or it's the first message
                if (!currentDate || !isSameDay(messageDate, currentDate)) {
                    if (currentGroup.length > 0) {
                        groups.push({
                            date: currentDate,
                            messages: currentGroup
                        });
                    }

                    currentDate = messageDate;
                    currentGroup = [message];
                } else {
                    currentGroup.push(message);
                }
            } catch (e) {
                // If date parsing fails, just add to current group
                currentGroup.push(message);
            }
        });

        // Add the last group
        if (currentGroup.length > 0) {
            groups.push({
                date: currentDate,
                messages: currentGroup
            });
        }

        return groups;
    }, [messages]);

    const scrollToBottom = (behavior = "smooth") => {
        // Ưu tiên dùng ref trực tiếp vào phần tử cuối nếu có nhiều tin nhắn
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: behavior, block: 'end' });
        }
    };

    // Scroll xuống dưới khi messages thay đổi hoặc conversation thay đổi
    useEffect(() => {
        // Scroll ngay lập tức khi conversation thay đổi (không cần smooth)
        // Scroll mượt khi có tin nhắn mới (length thay đổi)
        const behavior = messages.length > 0 ? "smooth" : "auto";
        // Dùng timeout nhỏ để đảm bảo DOM đã cập nhật
        const timer = setTimeout(() => scrollToBottom(behavior), 100);
        return () => clearTimeout(timer);
    }, [messages, conversation]); // Phụ thuộc vào messages và conversation

    // Format date for separator
    const formatMessageDate = (date) => {
        if (!date) return '';

        if (isToday(date)) {
            return 'Hôm nay';
        } else if (isYesterday(date)) {
            return 'Hôm qua';
        } else {
            return format(date, 'dd/MM/yyyy');
        }
    };

    return (
        <div className={cn("flex-1 overflow-hidden bg-muted/10")}>
            <ScrollArea className="h-full relative" ref={scrollAreaRef}>
                <div className="flex flex-col gap-1 p-4 md:p-6">
                    {groupedMessages.length > 0 ? (
                        // Render grouped messages
                        groupedMessages.map((group, groupIndex) => (
                            <div key={`group-${groupIndex}`} className="space-y-1">
                                {/* Date separator */}
                                {group.date && (
                                    <div className="flex justify-center my-4">
                                        <div className="bg-muted px-3 py-1 rounded-full text-xs text-muted-foreground">
                                            {formatMessageDate(group.date)}
                                        </div>
                                    </div>
                                )}

                                {/* Messages in this group */}
                                {group.messages.map((message, msgIndex) => {
                                    const isOwn = message.senderId === currentUser?.id;
                                    // Show avatar for first message from a sender in a sequence
                                    const prevMsg = msgIndex > 0 ? group.messages[msgIndex - 1] : null;
                                    const showAvatar = !isOwn && (!prevMsg || prevMsg.senderId !== message.senderId);

                                    return (
                                        <MessageItem
                                            key={message.id || `msg-${groupIndex}-${msgIndex}`}
                                            message={message}
                                            isOwnMessage={isOwn}
                                            showAvatar={showAvatar}
                                            conversationType={conversation?.type}
                                        />
                                    );
                                })}
                            </div>
                        ))
                    ) : (
                        // No messages yet
                        <div className="flex h-full items-center justify-center py-10">
                            <p className="text-sm text-muted-foreground">
                                {conversation ? "Chưa có tin nhắn nào. Hãy gửi tin nhắn đầu tiên!" : "Chọn cuộc trò chuyện để bắt đầu."}
                            </p>
                        </div>
                    )}

                    {/* Empty div để đảm bảo có thể scroll tới cuối cùng */}
                    <div ref={messagesEndRef} style={{ height: '1px' }} />
                </div>
            </ScrollArea>
        </div>
    );
}

export default MessageArea;