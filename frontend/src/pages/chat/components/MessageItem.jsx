// src/pages/chat/components/MessageItem.jsx
'use client';

import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format } from 'date-fns';
import { FileText, Image as ImageIcon, Download, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

// Màu sắc HAU
const hauPrimaryColor = "bg-blue-600";

// Helper to format timestamp
const formatTimestamp = (isoTimestamp) => {
    if (!isoTimestamp) return '';
    try {
        return format(new Date(isoTimestamp), 'HH:mm');
    } catch (e) {
        return 'invalid date';
    }
};

// Helper to get file icon based on MIME type
const getFileIcon = (fileType) => {
    if (!fileType) return <FileText className="h-5 w-5 text-gray-500" />;
    if (fileType.startsWith('image/')) return <ImageIcon className="h-5 w-5 text-blue-500" />;
    return <FileText className="h-5 w-5 text-gray-500" />;
};

// Helper to format file size
const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

function MessageItem({ message, isOwnMessage, showAvatar, conversationType }) {
    const {
        senderName = '?',
        text = '',
        timestamp,
        senderAvatar,
        attachmentUrl,
        attachmentType,
        attachmentName,
        status
    } = message;

    const fallbackName = senderName?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '?';
    const formattedTime = formatTimestamp(timestamp);

    const isImageAttachment = attachmentType?.startsWith('image/');

    // Status icon mapping
    const statusIcon = () => {
        if (status === 'sending') return <Loader2 className="h-3 w-3 animate-spin" />;
        if (status === 'sent') return <CheckCircle2 className="h-3 w-3" />;
        if (status === 'failed') return <AlertCircle className="h-3 w-3" />;
        return null;
    };

    return (
        <div className="flex items-end gap-2 w-full justify-start mb-3">
            {/* Avatar or placeholder for non-own messages */}
            {!isOwnMessage && (
                <>
                    {showAvatar ? (
                        <div className="flex-shrink-0">
                            <Avatar className="h-8 w-8 border">
                                <AvatarImage src={senderAvatar || 'https://github.com/shadcn.png'} alt={senderName} />
                                <AvatarFallback>{fallbackName}</AvatarFallback>
                            </Avatar>
                        </div>
                    ) : (
                        <div className="w-8 flex-shrink-0" />
                    )}
                </>
            )}

            {/* Message Content */}
            <div className={cn(
                "max-w-[75%] md:max-w-[65%]",
                isOwnMessage ? "ml-auto" : ""
            )}>
                <div className={cn(
                    "px-3.5 py-2 shadow-sm min-w-[80px] animate-in slide-in-from-bottom-2",
                    isOwnMessage 
                        ? `${hauPrimaryColor} text-primary-foreground rounded-2xl rounded-br-none` 
                        : "bg-muted text-foreground rounded-2xl rounded-bl-none"
                )}>
                    {/* Group chat sender name */}
                    {conversationType === 'group' && !isOwnMessage && showAvatar && (
                        <p className="mb-1 text-xs font-semibold text-blue-300">{senderName}</p>
                    )}

                    {/* Image attachment if any */}
                    {attachmentUrl && isImageAttachment && (
                        <div className="mb-2 overflow-hidden rounded-lg">
                            <a href={attachmentUrl} target="_blank" rel="noopener noreferrer" className="block">
                                <img
                                    src={attachmentUrl}
                                    alt={attachmentName || 'Image attachment'}
                                    className="max-w-full object-contain rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
                                    style={{ maxHeight: '200px' }}
                                />
                            </a>
                        </div>
                    )}

                    {/* File attachment if any */}
                    {attachmentUrl && !isImageAttachment && (
                        <div className="mb-2">
                            <div className={cn(
                                "flex items-center gap-2 rounded-md p-2.5",
                                isOwnMessage 
                                    ? "bg-blue-500/20 border border-blue-500/25" 
                                    : "bg-background/90 border border-border/50"
                            )}>
                                {getFileIcon(attachmentType)}
                                <div className="flex-1 overflow-hidden">
                                    <p className={cn(
                                        "truncate text-sm font-medium", 
                                        isOwnMessage ? "text-white" : "text-foreground"
                                    )} title={attachmentName}>
                                        {attachmentName || 'File Attachment'}
                                    </p>
                                </div>
                                <a href={attachmentUrl} download={attachmentName} target="_blank" rel="noopener noreferrer">
                                    <Button 
                                        variant="ghost" 
                                        size="icon"
                                        className={cn(
                                            "h-7 w-7", 
                                            isOwnMessage 
                                                ? "text-blue-100 hover:text-white hover:bg-blue-500/30" 
                                                : "text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Message text if any */}
                    {text && (
                        <p className={cn(
                            "text-sm whitespace-pre-wrap break-words",
                            attachmentUrl && "mt-2"
                        )}>
                            {text}
                        </p>
                    )}

                    {/* Timestamp and delivery status */}
                    <div className={cn(
                        "flex items-center justify-end gap-1.5 mt-1",
                        "text-[10px]",
                        isOwnMessage ? "text-blue-100/70" : "text-muted-foreground/70"
                    )}>
                        {statusIcon()}
                        <span>{formattedTime}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MessageItem;
