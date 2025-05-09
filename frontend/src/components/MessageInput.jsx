'use client';

import React, {useState, useRef, useCallback, useEffect} from 'react';
import {Textarea} from "@/components/ui/textarea";
import {Button} from "@/components/ui/button";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Send, Paperclip, Smile, X, FileText, Image as ImageIcon, UploadCloud} from 'lucide-react';
import {cn} from '@/lib/utils';
import { messageSocketService } from '@/services/messageSocket.service';
import useStompClient from '@/hooks/useStompClient';

// Màu sắc HAU
const hauPrimaryColor = "bg-blue-600";
const hauPrimaryHoverColor = "hover:bg-blue-700";

// Typing indicator debounce timeout (ms)
const TYPING_DEBOUNCE = 1000;

function MessageInput({onSendMessage, conversation, chatType = 'private'}) {
    const [message, setMessage] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false); // State for drag-over visual feedback
    const [lastTypingIndicatorSent, setLastTypingIndicatorSent] = useState(0);
    const [isTyping, setIsTyping] = useState(false);
    
    const textareaRef = useRef(null);
    const fileInputRef = useRef(null);
    const dropZoneRef = useRef(null); // Ref for the drop zone area
    const typingTimeoutRef = useRef(null);
    
    const { isConnected } = useStompClient();

    // Adjust textarea height dynamically
    const adjustTextareaHeight = useCallback(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'; // Reset height first
            // Set height based on scroll height, capped at a max height (e.g., 8rem or 128px)
            const newHeight = Math.min(textareaRef.current.scrollHeight, 128);
            textareaRef.current.style.height = `${newHeight}px`;
        }
    }, []);

    // Send typing indicator
    const sendTypingStatus = useCallback((typing) => {
        if (!isConnected || !conversation?.id) return;
        
        const now = Date.now();
        // Only send typing indicator if we haven't sent one recently
        if (typing && (now - lastTypingIndicatorSent > TYPING_DEBOUNCE)) {
            messageSocketService.sendTypingIndicator(
                conversation.conversationId || conversation.id,
                true,
                chatType
            );
            setLastTypingIndicatorSent(now);
        } else if (!typing) {
            // Always send stopped typing if that's the status
            messageSocketService.sendTypingIndicator(
                conversation.conversationId || conversation.id,
                false,
                chatType
            );
        }
    }, [isConnected, conversation, lastTypingIndicatorSent, chatType]);

    // Update typing status when user enters or stops typing
    useEffect(() => {
        if (!message || !isConnected) {
            setIsTyping(false);
            return;
        }
        
        // Clear any existing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        
        // Set typing status to true
        if (!isTyping) {
            setIsTyping(true);
            sendTypingStatus(true);
        }
        
        // Set a timeout to clear typing status after debounce period
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            sendTypingStatus(false);
        }, TYPING_DEBOUNCE + 500); // Add 500ms buffer
        
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, [message, isConnected, isTyping, sendTypingStatus]);

    // Handle text input change
    const handleInputChange = (event) => {
        setMessage(event.target.value);
        adjustTextareaHeight();
    };

    // Trigger file input click
    const handleAttachClick = () => {
        fileInputRef.current?.click();
    };

    // Centralized file handling for both selection and drop
    const handleFile = (file) => {
        if (file) {
            // Optional: Add validation (size, type) here
            console.log("File selected/dropped:", file.name, file.type, file.size);
            setSelectedFile(file);
            setMessage(''); // Optionally clear text when a file is chosen
            adjustTextareaHeight(); // Adjust height in case text was cleared
        }
    };

    // Handle file selection
    const handleFileChange = (event) => {
        const file = event.target.files?.[0];
        handleFile(file);
        if (event.target) event.target.value = ''; // Reset input
    };

    // Remove selected file
    const handleRemoveFile = () => {
        setSelectedFile(null);
    };

    // --- Drag and Drop Handlers ---
    const handleDragEnter = useCallback((event) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((event) => {
        event.preventDefault();
        event.stopPropagation();
        // Only set isDragging to false if the leave event is leaving the dropZoneRef entirely
        if (dropZoneRef.current && !dropZoneRef.current.contains(event.relatedTarget)) {
            setIsDragging(false);
        }
    }, []);

    const handleDragOver = useCallback((event) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(true); // Keep dragging true while over
        event.dataTransfer.dropEffect = 'copy'; // Indicate it's a copy operation
    }, []);

    const handleDrop = useCallback((event) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);

        const files = event.dataTransfer.files;
        if (files && files.length > 0) {
            handleFile(files[0]); // Handle the first dropped file
            event.dataTransfer.clearData(); // Clear drag data
        }
    }, []);

    // Handle sending message (text or file)
    const handleSend = (event) => {
        event.preventDefault();
        const trimmedMessage = message.trim();

        if (trimmedMessage || selectedFile) {
            // Send stop typing indicator
            if (isTyping) {
                setIsTyping(false);
                sendTypingStatus(false);
            }
            
            onSendMessage(trimmedMessage, selectedFile); // Pass both text and file
            setMessage(''); // Clear text input
            setSelectedFile(null); // Clear selected file
            // Reset textarea height after sending
            if (textareaRef.current) {
                setTimeout(() => {
                    textareaRef.current.style.height = 'auto';
                }, 0);
            }
        }
    };

    // Handle Enter key press (Shift+Enter for newline)
    const handleKeyDown = (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSend(event);
        }
    };

    // Determine if send button should be enabled
    const isSendDisabled = !message.trim() && !selectedFile;

    // Get appropriate icon for the selected file type
    const getFileIcon = (fileType) => {
        if (!fileType) return <FileText className="h-4 w-4 text-muted-foreground"/>;
        if (fileType.startsWith('image/')) return <ImageIcon className="h-4 w-4 text-blue-500"/>;
        // Add more icons for other types (PDF, DOCX, etc.) if needed
        return <FileText className="h-4 w-4 text-gray-500"/>;
    };

    return (
        <div
            ref={dropZoneRef} // Assign ref to the main container
            className={cn(
                "border-t bg-background p-3 md:p-4 space-y-2 relative transition-colors duration-200",
                isDragging && "bg-blue-50 border-blue-300 border-dashed border-2" // Visual feedback for dragging
            )}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            {/* Drag Overlay */}
            {isDragging && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-blue-100/50 z-10 pointer-events-none">
                    <UploadCloud className="h-12 w-12 text-blue-500 mb-2" />
                    <p className="text-blue-600 font-medium">Thả file vào đây để đính kèm</p>
                </div>
            )}

            {/* Display selected file preview */}
            {selectedFile && !isDragging && ( // Hide preview while dragging
                <div className="flex items-center justify-between gap-2 rounded-md border bg-muted/50 p-2 text-sm overflow-hidden animate-in fade-in zoom-in-95">
                    <div className="flex items-center gap-2 overflow-hidden">
                        {getFileIcon(selectedFile.type)}
                        <span className="truncate text-foreground" title={selectedFile.name}>
                            {selectedFile.name}
                        </span>
                        <span className="ml-1 flex-shrink-0 text-xs text-muted-foreground">
                            ({(selectedFile.size / 1024).toFixed(1)} KB)
                        </span>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 flex-shrink-0 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={handleRemoveFile}
                        aria-label="Remove file"
                    >
                        <X className="h-4 w-4"/>
                    </Button>
                </div>
            )}

            {/* Main input form */}
            <form onSubmit={handleSend} className={cn("flex items-end gap-2", isDragging && "opacity-50")}>
                {/* Hidden File Input */}
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"
                />

                {/* Action Buttons Container (Left) */}
                <div className="flex items-center gap-1 flex-shrink-0">
                    <TooltipProvider delayDuration={0}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    type="button" // Important: type="button" to prevent form submission
                                    variant="ghost"
                                    size="icon"
                                    className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                    onClick={handleAttachClick} // Trigger file input
                                >
                                    <Paperclip className="h-5 w-5"/>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Đính kèm file</TooltipContent>
                        </Tooltip>
                        
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                >
                                    <Smile className="h-5 w-5"/>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Biểu tượng cảm xúc</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>

                {/* Text Input Container */}
                <div className="relative flex-1">
                    <Textarea
                        ref={textareaRef}
                        placeholder={selectedFile ? "Thêm mô tả về file..." : "Nhập tin nhắn hoặc thả file vào đây..."}
                        value={message}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        rows={1}
                        className={cn(
                            "resize-none overflow-y-auto text-sm px-4 py-2.5",
                            "min-h-[44px] max-h-32 pr-12",
                            "rounded-full border border-input bg-background focus-visible:ring-1 focus-visible:ring-ring transition-colors",
                            "placeholder:text-muted-foreground"
                        )}
                    />

                    {/* Send Button inside input */}
                    <Button
                        type="submit"
                        size="icon"
                        className={cn(
                            "absolute right-1.5 bottom-1.5 h-8 w-8 rounded-full text-white",
                            hauPrimaryColor, hauPrimaryHoverColor,
                            isSendDisabled ? "opacity-50 cursor-not-allowed" : "shadow-sm"
                        )}
                        disabled={isSendDisabled}
                        aria-label="Gửi tin nhắn"
                    >
                        <Send className="h-4 w-4"/>
                    </Button>
                </div>
            </form>
        </div>
    );
}

export default MessageInput; 