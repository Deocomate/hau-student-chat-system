'use client';

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { PlusCircle, Search, Send, Loader2, User } from 'lucide-react';
import { cn } from "@/lib/utils";
import { userService } from '@/services/user.service';
import { privateMessageService } from '@/services/privateMessage.service';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// HAU Colors
const hauPrimaryColor = "bg-blue-600";
const hauPrimaryHoverColor = "hover:bg-blue-700";

export default function NewChatDialog({ onNewChatCreated }) {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [isChecking, setIsChecking] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [foundUser, setFoundUser] = useState(null);
    const [error, setError] = useState('');

    const resetForm = () => {
        setEmail('');
        setMessage('');
        setFoundUser(null);
        setError('');
    };

    const handleOpenChange = (open) => {
        setIsOpen(open);
        if (!open) {
            resetForm();
        }
    };

    const checkUserByEmail = async () => {
        if (!email.trim() || !email.includes('@')) {
            setError('Vui lòng nhập email hợp lệ');
            setFoundUser(null);
            return;
        }

        setIsChecking(true);
        setError('');
        try {
            const response = await userService.getUserByEmail(email.trim());
            if (response && response.status === 200 && response.result) {
                setFoundUser(response.result);
            } else {
                setError('Không tìm thấy người dùng với email này');
                setFoundUser(null);
            }
        } catch (err) {
            console.error("Error checking user email:", err);
            setError('Không tìm thấy người dùng với email này');
            setFoundUser(null);
        } finally {
            setIsChecking(false);
        }
    };

    const handleSendMessage = async () => {
        if (!foundUser || !message.trim()) return;
        
        setIsSending(true);
        try {
            const response = await privateMessageService.sendPrivateMessage(foundUser.id, { noiDung: message.trim() });
            
            if (response && (response.status === 200 || response.status === 201)) {
                toast.success("Đã gửi tin nhắn thành công");
                if (onNewChatCreated) {
                    onNewChatCreated();
                }
                handleOpenChange(false);
            } else {
                throw new Error(response?.message || "Gửi tin nhắn thất bại");
            }
        } catch (error) {
            console.error("Error sending first message:", error);
            toast.error("Gửi tin nhắn thất bại", { 
                description: error.response?.data?.message || error.message || "Có lỗi xảy ra khi gửi tin nhắn" 
            });
        } finally {
            setIsSending(false);
        }
    };

    const formatAvatar = (user) => {
        if (!user) return null;
        const fallbackName = user.hoTen?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
        const avatarSrc = user.anhDaiDien?.startsWith('http') ? user.anhDaiDien : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}${user.anhDaiDien || ''}`;
        
        return (
            <Avatar className="h-10 w-10">
                <AvatarImage src={avatarSrc} alt={user.hoTen} />
                <AvatarFallback>{fallbackName}</AvatarFallback>
            </Avatar>
        );
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-1.5 ml-auto">
                    <PlusCircle className="h-4 w-4" />
                    Tin nhắn mới
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                    <DialogTitle>Tạo cuộc trò chuyện mới</DialogTitle>
                    <DialogDescription>
                        Nhập email người bạn muốn gửi tin nhắn
                    </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <div className="flex gap-2">
                            <Input
                                id="email"
                                placeholder="example@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isChecking || isSending}
                                className="flex-1"
                            />
                            <Button 
                                type="button" 
                                size="icon" 
                                onClick={checkUserByEmail}
                                disabled={isChecking || !email.trim() || isSending}
                            >
                                {isChecking ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Search className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    </div>
                    
                    {error && (
                        <div className="p-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md">
                            {error}
                        </div>
                    )}
                    
                    {foundUser && (
                        <div className="p-3 border rounded-md flex items-center gap-3 bg-muted/30">
                            {formatAvatar(foundUser)}
                            <div>
                                <p className="font-medium">{foundUser.hoTen}</p>
                                <p className="text-sm text-muted-foreground">{foundUser.email}</p>
                            </div>
                        </div>
                    )}
                    
                    <div className="space-y-2">
                        <Label htmlFor="message">Tin nhắn</Label>
                        <Textarea
                            id="message"
                            placeholder="Nhập tin nhắn đầu tiên..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            disabled={!foundUser || isSending}
                            className="min-h-[100px]"
                        />
                    </div>
                </div>
                
                <DialogFooter>
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => handleOpenChange(false)}
                        disabled={isSending}
                    >
                        Hủy
                    </Button>
                    <Button
                        type="button"
                        onClick={handleSendMessage}
                        disabled={!foundUser || !message.trim() || isSending}
                        className={cn(hauPrimaryColor, hauPrimaryHoverColor, "text-white")}
                    >
                        {isSending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Đang gửi...
                            </>
                        ) : (
                            <>
                                <Send className="mr-2 h-4 w-4" />
                                Gửi tin nhắn
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
} 