// src/pages/chat/components/ClassChat/ClassInfoDisplay.jsx
// No changes needed based on the provided API updates.
// The existing code correctly handles the structure from GET /lop-hoc/{id}.

'use client';

import React from 'react';
import {Card, CardContent, CardHeader, CardTitle, CardDescription} from "@/components/ui/card";
import {Skeleton} from "@/components/ui/skeleton";
import {AlertCircle, School, Building, BookOpen, Calendar} from 'lucide-react';
import {Separator} from '@/components/ui/separator';
import {Button} from '@/components/ui/button';

function ClassInfoDisplay({classInfo, isLoading, error, onShowChat}) {

    const renderContent = () => {
        if (isLoading) {
            return (<div className="space-y-4 p-4">
                <Skeleton className="h-8 w-3/4"/>
                <Skeleton className="h-4 w-1/2"/>
                <Separator/>
                <div className="space-y-3">
                    <Skeleton className="h-4 w-full"/>
                    <Skeleton className="h-4 w-5/6"/>
                    <Skeleton className="h-4 w-full"/>
                    <Skeleton className="h-4 w-4/5"/>
                </div>
            </div>);
        }

        if (error) {
            return (<div className="flex flex-col items-center justify-center h-full p-4 text-center">
                <AlertCircle className="h-10 w-10 text-destructive mb-2"/>
                <p className="text-sm font-medium text-destructive">Lỗi tải thông tin lớp</p>
                <p className="text-xs text-muted-foreground">{error}</p>
            </div>);
        }

        if (!classInfo) {
            // This case might be hit if the user is not a student or has no class assigned
            return (<div className="flex items-center justify-center h-full p-4">
                <p className="text-sm text-muted-foreground">Không có thông tin lớp học cho tài khoản này.</p>
            </div>);
        }

        // Display Class Info
        return (<div className="p-4 md:p-6 space-y-5">
            <Button onClick={onShowChat} className="w-full md:hidden mb-4">
                Xem tin nhắn lớp
            </Button>
            <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Lớp</p>
                <p className="text-lg font-semibold text-foreground">{classInfo.tenLop}</p>
            </div>
            <Separator/>
            <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5"/>
                    <div>
                        <p className="text-muted-foreground text-xs">Niên khóa</p>
                        <p className="text-foreground font-medium">{classInfo.nienKhoa}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <BookOpen className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5"/>
                    <div>
                        <p className="text-muted-foreground text-xs">Ngành</p>
                        {/* Use optional chaining for safety */}
                        <p className="text-foreground font-medium">{classInfo.nganh?.tenNganh ?? 'N/A'}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <Building className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5"/>
                    <div>
                        <p className="text-muted-foreground text-xs">Khoa</p>
                        {/* Use optional chaining */}
                        <p className="text-foreground font-medium">{classInfo.nganh?.khoa?.tenKhoa ?? 'N/A'}</p>
                    </div>
                </div>
            </div>
        </div>);
    };

    return (<div className="flex h-full flex-col bg-background">
        <div className="sticky top-0 z-10 border-b bg-background p-4">
            <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                <School className="h-5 w-5 text-muted-foreground"/>
                Thông tin lớp học
            </h2>
        </div>
        <div className="flex-1 overflow-y-auto">
            {renderContent()}
        </div>
    </div>);
}

export default ClassInfoDisplay;