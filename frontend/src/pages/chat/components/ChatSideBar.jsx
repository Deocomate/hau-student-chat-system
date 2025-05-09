// src/pages/chat/components/ChatSideBar.jsx
'use client';

import React from 'react';
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Button} from "@/components/ui/button";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {MessageSquare, Users, School, LogOut, User, Settings} from 'lucide-react'; // User for Private, Users for Group, School for Class
import Link from 'next/link';
import {cn} from '@/lib/utils';
import {useAuth} from "@/contexts/AuthContext";

// Define chat types (can be imported from a constants file)
const CHAT_TYPES = {
    PRIVATE: 'private', CLASS: 'class', GROUP: 'group',
};

// Màu sắc HAU
const hauPrimaryColor = "bg-blue-600";
const hauPrimaryHoverColor = "hover:bg-blue-700";

function ChatSideBar({currentUser, activeChatType, onSelectChatType}) {
    const {logout} = useAuth();

    // Define navigation items based on chat types
    const baseNavItems = [
        {id: CHAT_TYPES.PRIVATE, label: 'Cá nhân', icon: User, href: '#'},
        {id: CHAT_TYPES.CLASS, label: 'Lớp học', icon: School, href: '#'},
        {id: CHAT_TYPES.GROUP, label: 'Nhóm', icon: Users, href: '#'},
    ];
    
    // Filter out Class chat if user is can_bo_phong_ban
    const navItems = currentUser?.loaiTaiKhoan === 'can_bo_phong_ban' 
        ? baseNavItems.filter(item => item.id !== CHAT_TYPES.CLASS) 
        : baseNavItems;

    const handleLogout = () => {
        console.log("Logging out from sidebar...");
        logout();
    }

    const fallbackName = currentUser?.hoTen?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';

    return (<TooltipProvider delayDuration={0}>
        <div className="flex h-full flex-col items-center justify-between py-4 bg-sidebar text-sidebar-foreground">
            {/* User Avatar */}
            <div className="flex flex-col items-center gap-4">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Link href="/profile">
                            <Avatar
                                className="h-10 w-10 border-2 border-transparent hover:border-blue-500 transition-colors duration-200 mb-3 cursor-pointer">
                                <AvatarImage src={currentUser?.anhDaiDien || 'https://github.com/shadcn.png'}
                                             alt={currentUser?.hoTen}/>
                                <AvatarFallback>{fallbackName}</AvatarFallback>
                            </Avatar>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right" sideOffset={5}>
                        Xem hồ sơ
                    </TooltipContent>
                </Tooltip>
            </div>

            {/* Chat Type Navigation Icons */}
            <nav className="flex flex-col items-center gap-3">
                {navItems.map((item) => (<Tooltip key={item.id}>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className={cn("rounded-lg h-10 w-10 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground", activeChatType === item.id ? `${hauPrimaryColor} text-white ${hauPrimaryHoverColor}` // Active style
                                : "text-muted-foreground" // Inactive style
                            )}
                            aria-label={item.label}
                            onClick={() => onSelectChatType(item.id)} // Call handler on click
                        >
                            <item.icon className="size-5"/>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right" sideOffset={5}>
                        {item.label}
                    </TooltipContent>
                </Tooltip>))}
                
                {/* Settings Button */}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Link href="/setting">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-lg h-10 w-10 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                aria-label="Cài đặt"
                            >
                                <Settings className="size-5"/>
                            </Button>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right" sideOffset={5}>
                        Cài đặt
                    </TooltipContent>
                </Tooltip>
            </nav>

            {/* Logout Button */}
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        onClick={handleLogout}
                        variant="ghost"
                        size="icon"
                        className="mt-auto rounded-lg h-10 w-10 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Đăng xuất"
                    >
                        <LogOut className="size-5"/>
                    </Button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={5}>
                    Đăng xuất
                </TooltipContent>
            </Tooltip>
        </div>
    </TooltipProvider>);
}

export default ChatSideBar;
