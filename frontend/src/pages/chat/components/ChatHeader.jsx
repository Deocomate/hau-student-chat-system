// src/pages/chat/components/ChatHeader.jsx
'use client';

import React, { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info, ArrowLeft, Calendar, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from 'date-fns';
import { ScrollArea } from "@/components/ui/scroll-area";

function ChatHeader({ conversation, onBack, messages = [] }) {
    const [infoDialogOpen, setInfoDialogOpen] = useState(false);
    const { name, avatar, conversationId, createdAt } = conversation;
    const fallbackName = name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';

    // Filter attachments from messages
    const imageAttachments = messages.filter(
        msg => msg.attachmentUrl && msg.attachmentType?.startsWith('image/')
    );

    const fileAttachments = messages.filter(
        msg => msg.attachmentUrl && !msg.attachmentType?.startsWith('image/')
    );

    // Format a date from ISO string
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return format(new Date(dateString), 'dd/MM/yyyy HH:mm');
        } catch (error) {
            return 'Invalid date';
        }
    };

    return (
        <>
            <div className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6 sticky top-0 z-10">
                {/* Back button for mobile */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="mr-2 md:hidden" // Chỉ hiển thị trên mobile
                    onClick={onBack}
                    aria-label="Quay lại danh sách"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>

                {/* Conversation Info */}
                <div className="flex items-center gap-3 flex-1 overflow-hidden">
                    <Avatar className="h-9 w-9 border">
                        <AvatarImage src={avatar || 'https://github.com/shadcn.png'} alt={name} />
                        <AvatarFallback>{fallbackName}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col overflow-hidden">
                        <span className="truncate text-sm font-semibold text-foreground">{name}</span>
                        {/* Optional: Add status indicator here */}
                        {/* <span className="text-xs text-muted-foreground">Online</span> */}
                    </div>
                </div>

                {/* Action Buttons - Keep only Info */}
                <div className="flex items-center">
                    <TooltipProvider delayDuration={0}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button 
                                    variant="ghost" 
                                    size="icon"
                                    className="rounded-full h-9 w-9 text-muted-foreground hover:text-foreground"
                                    onClick={() => setInfoDialogOpen(true)}
                                >
                                    <Info className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Thông tin</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            </div>

            {/* Info Dialog */}
            <Dialog open={infoDialogOpen} onOpenChange={setInfoDialogOpen}>
                <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                        <DialogTitle>Thông tin cuộc trò chuyện</DialogTitle>
                        <DialogDescription>
                            Chi tiết về cuộc trò chuyện với {name}
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="flex items-center gap-3 mt-2 mb-4">
                        <Avatar className="h-12 w-12 border">
                            <AvatarImage src={avatar || 'https://github.com/shadcn.png'} alt={name} />
                            <AvatarFallback>{fallbackName}</AvatarFallback>
                        </Avatar>
                        <div className="overflow-hidden">
                            <h3 className="text-lg font-semibold truncate">{name}</h3>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                {conversationId && (
                                    <div className="flex items-center">
                                        <span className="mr-2">ID: {conversationId}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {createdAt && (
                        <div className="flex items-center text-sm text-muted-foreground mb-4">
                            <Calendar className="h-4 w-4 mr-2" />
                            <span>Bắt đầu trò chuyện: {formatDate(createdAt)}</span>
                        </div>
                    )}
                    
                    <Tabs defaultValue="images" className="flex-1 overflow-hidden flex flex-col">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="images">
                                Hình ảnh ({imageAttachments.length})
                            </TabsTrigger>
                            <TabsTrigger value="files">
                                Tệp đính kèm ({fileAttachments.length})
                            </TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="images" className="flex-1 overflow-hidden">
                            <ScrollArea className="h-[350px]">
                                {imageAttachments.length > 0 ? (
                                    <div className="grid grid-cols-2 gap-2 p-2">
                                        {imageAttachments.map((msg, index) => (
                                            <a 
                                                key={`img-${msg.id || index}`} 
                                                href={msg.attachmentUrl} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="overflow-hidden rounded-md border bg-muted/30 hover:bg-muted/60 transition-colors"
                                            >
                                                <div className="relative aspect-square">
                                                    <img 
                                                        src={msg.attachmentUrl} 
                                                        alt={msg.attachmentName || "Image"} 
                                                        className="object-cover w-full h-full"
                                                    />
                                                </div>
                                                <div className="p-1 flex items-center justify-between">
                                                    <span className="text-xs truncate flex-1">{msg.attachmentName || "Image"}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {msg.timestamp && format(new Date(msg.timestamp), 'dd/MM')}
                                                    </span>
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                                        Chưa có hình ảnh nào được chia sẻ
                                    </div>
                                )}
                            </ScrollArea>
                        </TabsContent>
                        
                        <TabsContent value="files" className="flex-1 overflow-hidden">
                            <ScrollArea className="h-[350px]">
                                {fileAttachments.length > 0 ? (
                                    <div className="space-y-2 p-2">
                                        {fileAttachments.map((msg, index) => (
                                            <a 
                                                key={`file-${msg.id || index}`} 
                                                href={msg.attachmentUrl} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-3 p-3 rounded-md border bg-muted/30 hover:bg-muted/60 transition-colors"
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium truncate">{msg.attachmentName || "File"}</p>
                                                    <p className="text-xs text-muted-foreground truncate">
                                                        {msg.attachmentType || "Unknown file type"}
                                                    </p>
                                                </div>
                                                <div className="flex items-center text-xs text-muted-foreground">
                                                    <Clock className="h-3 w-3 mr-1" />
                                                    {msg.timestamp && format(new Date(msg.timestamp), 'dd/MM/yyyy')}
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                                        Chưa có tệp đính kèm nào được chia sẻ
                                    </div>
                                )}
                            </ScrollArea>
                        </TabsContent>
                    </Tabs>
                </DialogContent>
            </Dialog>
        </>
    );
}

export default ChatHeader;
