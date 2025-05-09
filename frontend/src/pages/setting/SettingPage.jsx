// src/pages/setting/SettingPage.jsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
    ArrowLeft, LogOut, HelpCircle, MessageSquareWarning, Info, Palette, Moon, Sun, User as UserIcon, Lock, Loader2
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { userService } from "@/services/user.service";
import { toast } from "sonner";

// Màu sắc HAU
const hauPrimaryColor = "bg-blue-600";
const hauPrimaryHoverColor = "hover:bg-blue-700";

function SettingPage() {
    const router = useRouter();
    // const { toast } = useToast();
    const { user, logout } = useAuth();
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [passwordData, setPasswordData] = useState({
        matKhauCu: '',
        matKhauMoi: '',
        matKhauXacNhan: ''
    });
    const [passwordErrors, setPasswordErrors] = useState({});

    // Giả lập việc đọc trạng thái dark mode từ localStorage hoặc hệ thống
    useEffect(() => {
        const storedTheme = localStorage.getItem('theme') || 'light';
        setIsDarkMode(storedTheme === 'dark');
    }, []);

    const handleLogout = async () => {
        try {
            await logout();
            router.push('/login');
        } catch (error) {
            toast({
                title: "Lỗi đăng xuất",
                description: "Đã có lỗi xảy ra khi đăng xuất. Vui lòng thử lại.",
                variant: "destructive"
            });
        }
    };

    const handleThemeChange = (checked) => {
        setIsDarkMode(checked);
        localStorage.setItem('theme', checked ? 'dark' : 'light');
        // Nếu sử dụng next-themes, bạn có thể cập nhật theme ở đây
        // setTheme(checked ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', checked);
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));

        // Clear error when user starts typing
        if (passwordErrors[name]) {
            setPasswordErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validatePasswordForm = () => {
        const errors = {};

        if (!passwordData.matKhauCu) {
            errors.matKhauCu = 'Vui lòng nhập mật khẩu hiện tại';
        }

        if (!passwordData.matKhauMoi) {
            errors.matKhauMoi = 'Vui lòng nhập mật khẩu mới';
        } else if (passwordData.matKhauMoi.length < 6) {
            errors.matKhauMoi = 'Mật khẩu mới phải có ít nhất 6 ký tự';
        }

        if (!passwordData.matKhauXacNhan) {
            errors.matKhauXacNhan = 'Vui lòng xác nhận mật khẩu mới';
        } else if (passwordData.matKhauMoi !== passwordData.matKhauXacNhan) {
            errors.matKhauXacNhan = 'Mật khẩu xác nhận không khớp';
        }

        return errors;
    };

    const handleSubmitPasswordChange = async () => {
        const errors = validatePasswordForm();

        if (Object.keys(errors).length > 0) {
            setPasswordErrors(errors);
            return;
        }

        setIsChangingPassword(true);

        try {
            await userService.changePassword({
                matKhauCu: passwordData.matKhauCu,
                matKhauMoi: passwordData.matKhauMoi
            });

            toast({
                title: "Thành công",
                description: "Mật khẩu đã được thay đổi thành công.",
            });

            // Reset form and close dialog
            setPasswordData({ matKhauCu: '', matKhauMoi: '', matKhauXacNhan: '' });
            document.getElementById('change-password-dialog-close')?.click();
        } catch (error) {
            toast({
                title: "Lỗi",
                description: error.response?.data?.message || "Không thể thay đổi mật khẩu. Vui lòng thử lại.",
                variant: "destructive"
            });
        } finally {
            setIsChangingPassword(false);
        }
    };

    return (<div className="container mx-auto max-w-3xl py-8 px-4 md:px-0">
        {/* Header với nút Back và Title */}
        <div className="flex items-center mb-6">
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="mr-3 rounded-full h-9 w-9"
                            onClick={() => router.back()}
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Quay lại</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Cài đặt</h1>
        </div>

        {/* Card Cài đặt Giao diện */}
        <Card className="mb-6 shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <Palette className="h-5 w-5 text-muted-foreground" />
                    Giao diện
                </CardTitle>
                <CardDescription>Tùy chỉnh giao diện của ứng dụng.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between space-x-4 p-1">
                    <Label htmlFor="dark-mode-switch" className="flex flex-col space-y-1">
                        <span className="font-medium">Chế độ tối</span>
                        <span className="text-xs font-normal leading-snug text-muted-foreground">
                            Bật để chuyển sang giao diện nền tối.
                        </span>
                    </Label>
                    <div className="flex items-center gap-2">
                        <Sun className={cn("h-4 w-4", !isDarkMode ? "text-amber-500" : "text-muted-foreground")} />
                        <Switch
                            id="dark-mode-switch"
                            checked={isDarkMode}
                            onCheckedChange={handleThemeChange}
                            aria-label="Chuyển đổi chế độ tối"
                        />
                        <Moon className={cn("h-4 w-4", isDarkMode ? "text-blue-400" : "text-muted-foreground")} />
                    </div>
                </div>
            </CardContent>
        </Card>

        {/* Card Hỗ trợ */}
        <Card className="mb-6 shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-muted-foreground" />
                    Hỗ trợ
                </CardTitle>
                <CardDescription>Tìm kiếm trợ giúp hoặc báo cáo sự cố.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1 p-0">
                {/* Các mục cài đặt dạng danh sách */}
                <Button variant="ghost" className="w-full justify-start px-6 py-4 h-auto rounded-none">
                    <HelpCircle className="mr-3 h-4 w-4 text-muted-foreground" />
                    Trung tâm trợ giúp
                </Button>
                <Separator />
                <Button variant="ghost" className="w-full justify-start px-6 py-4 h-auto rounded-none">
                    <MessageSquareWarning className="mr-3 h-4 w-4 text-muted-foreground" />
                    Báo cáo sự cố
                </Button>
                <Separator />
                <Button variant="ghost" className="w-full justify-start px-6 py-4 h-auto rounded-none rounded-b-lg">
                    <Info className="mr-3 h-4 w-4 text-muted-foreground" />
                    Giới thiệu về HauChat
                </Button>
            </CardContent>
        </Card>

        {/* Card Tài khoản */}
        <Card className="shadow-sm mb-6">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <UserIcon className="h-5 w-5 text-muted-foreground" />
                    Tài khoản
                </CardTitle>
                <CardDescription>Quản lý tài khoản và thay đổi mật khẩu.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                {/* Đổi mật khẩu */}
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="ghost" className="w-full justify-start px-6 py-4 h-auto rounded-none">
                            <Lock className="mr-3 h-4 w-4 text-muted-foreground" />
                            Đổi mật khẩu
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Đổi mật khẩu</DialogTitle>
                            <DialogDescription>
                                Nhập mật khẩu hiện tại và mật khẩu mới để thay đổi.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-2">
                            <div className="space-y-2">
                                <Label htmlFor="matKhauCu">Mật khẩu hiện tại</Label>
                                <Input
                                    id="matKhauCu"
                                    name="matKhauCu"
                                    type="password"
                                    value={passwordData.matKhauCu}
                                    onChange={handlePasswordChange}
                                    className={passwordErrors.matKhauCu ? "border-destructive" : ""}
                                />
                                {passwordErrors.matKhauCu && (
                                    <p className="text-xs text-destructive">{passwordErrors.matKhauCu}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="matKhauMoi">Mật khẩu mới</Label>
                                <Input
                                    id="matKhauMoi"
                                    name="matKhauMoi"
                                    type="password"
                                    value={passwordData.matKhauMoi}
                                    onChange={handlePasswordChange}
                                    className={passwordErrors.matKhauMoi ? "border-destructive" : ""}
                                />
                                {passwordErrors.matKhauMoi && (
                                    <p className="text-xs text-destructive">{passwordErrors.matKhauMoi}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="matKhauXacNhan">Xác nhận mật khẩu mới</Label>
                                <Input
                                    id="matKhauXacNhan"
                                    name="matKhauXacNhan"
                                    type="password"
                                    value={passwordData.matKhauXacNhan}
                                    onChange={handlePasswordChange}
                                    className={passwordErrors.matKhauXacNhan ? "border-destructive" : ""}
                                />
                                {passwordErrors.matKhauXacNhan && (
                                    <p className="text-xs text-destructive">{passwordErrors.matKhauXacNhan}</p>
                                )}
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                id="change-password-dialog-close"
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setPasswordData({ matKhauCu: '', matKhauMoi: '', matKhauXacNhan: '' });
                                    setPasswordErrors({});
                                }}
                            >
                                Hủy
                            </Button>
                            <Button
                                type="submit"
                                onClick={handleSubmitPasswordChange}
                                disabled={isChangingPassword}
                            >
                                {isChangingPassword && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                Lưu thay đổi
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Separator />

                {/* Nút Đăng xuất với AlertDialog */}
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost"
                            className="w-full justify-start px-6 py-4 h-auto rounded-none rounded-b-lg text-destructive hover:bg-destructive/10 hover:text-destructive">
                            <LogOut className="mr-3 h-4 w-4" />
                            Đăng xuất
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Xác nhận đăng xuất</AlertDialogTitle>
                            <AlertDialogDescription>
                                Bạn có chắc chắn muốn đăng xuất khỏi tài khoản này không?
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Hủy</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleLogout}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                Đăng xuất
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardContent>
        </Card>
    </div>);
}

export default SettingPage;
