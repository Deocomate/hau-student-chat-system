'use client';

import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { Camera } from 'lucide-react';

// HAU Colors (Consider moving to a shared constants file if used in many places)
// const hauPrimaryColor = "bg-blue-600";
// const hauPrimaryHoverColor = "hover:bg-blue-700";

export default function ProfileHeaderCard({ user, onAvatarChangeClick, isLoading }) {
    if (isLoading || !user) {
        return (
            <CardHeader className="bg-gradient-to-b from-blue-50 to-white p-6 md:p-8 text-center relative items-center">
                <Skeleton className="h-24 w-24 md:h-32 md:w-32 rounded-full mb-4 border-4 border-white shadow-md"/>
                <Skeleton className="h-7 w-48 mb-2"/>
                <Skeleton className="h-5 w-32"/>
            </CardHeader>
        );
    }
    const fallbackName = user.hoTen?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
    const displayId = user.loaiTaiKhoan === 'sinh_vien' ? `MSV: ${user.thongTinSinhVien?.maSinhVien || user.maDangNhap}` : `ID: ${user.maDangNhap}`;
    const avatarSrc = user.anhDaiDien?.startsWith('http') ? user.anhDaiDien : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}${user.anhDaiDien || ''}`;

    return (
        <CardHeader className="bg-gradient-to-b from-blue-50 to-white p-6 md:p-8 text-center relative">
            <div className="relative inline-block group mb-4">
                <Avatar className="h-24 w-24 md:h-32 md:w-32 border-4 border-white shadow-md mx-auto">
                    <AvatarImage key={avatarSrc} src={avatarSrc} alt={user.hoTen} />
                    <AvatarFallback className="text-4xl">{fallbackName}</AvatarFallback>
                </Avatar>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                className="absolute bottom-1 right-1 h-8 w-8 rounded-full bg-white border shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                onClick={onAvatarChangeClick}
                                aria-label="Đổi ảnh đại diện"
                            >
                                <Camera className="h-4 w-4 text-muted-foreground"/>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Đổi ảnh đại diện</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
            <CardTitle className="text-2xl md:text-3xl font-bold">{user.hoTen}</CardTitle>
            <CardDescription className="text-base text-muted-foreground">
                {displayId}
            </CardDescription>
        </CardHeader>
    );
} 