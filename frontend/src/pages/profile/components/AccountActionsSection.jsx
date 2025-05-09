'use client';

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
    Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { KeyRound, Save, Loader2 } from 'lucide-react';
import { cn } from "@/lib/utils";
import { userService } from '@/services/user.service'; // Import userService

// HAU Colors
const hauPrimaryColor = "bg-blue-600";
const hauPrimaryHoverColor = "hover:bg-blue-700";

export default function AccountActionsSection() {
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [changePasswordError, setChangePasswordError] = useState('');
    const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);

    const clearPasswordFields = () => {
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setChangePasswordError('');
    }

    const handlePasswordDialogOpenChange = (open) => {
        setIsPasswordDialogOpen(open);
        if (!open) {
            clearPasswordFields();
        }
    }

    const handleChangePassword = async () => {
        setChangePasswordError('');
        if (newPassword !== confirmPassword) {
            setChangePasswordError('Mật khẩu mới không khớp.');
            return;
        }
        if (newPassword.length < 6) {
            setChangePasswordError('Mật khẩu mới phải có ít nhất 6 ký tự.');
            return;
        }

        setIsChangingPassword(true);
        try {
            await userService.changePassword({ matKhauCu: oldPassword, matKhauMoi: newPassword });
            handlePasswordDialogOpenChange(false);
            toast.success("Đổi mật khẩu thành công.");
        } catch (error) {
            const message = error.response?.data?.message || error.message || 'Đổi mật khẩu thất bại.';
            setChangePasswordError(message);
            toast.error("Đổi mật khẩu thất bại", { description: message });
        } finally {
            setIsChangingPassword(false);
        }
    };

    return (
        <section className="space-y-4">
            <h3 className="text-xl font-semibold text-foreground">Tài khoản</h3>
            <Separator />
            <div className="flex flex-col sm:flex-row gap-3">
                <Dialog open={isPasswordDialogOpen} onOpenChange={handlePasswordDialogOpenChange}>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="flex items-center gap-1.5">
                            <KeyRound className="h-4 w-4" />
                            Đổi mật khẩu
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[480px]">
                        <DialogHeader>
                            <DialogTitle>Đổi mật khẩu</DialogTitle>
                            <DialogDescription>
                                Nhập mật khẩu cũ và mật khẩu mới của bạn.
                            </DialogDescription>
                        </DialogHeader>
                        {changePasswordError && (
                            <div className="my-2 p-2 border border-destructive/50 bg-destructive/10 text-destructive text-sm rounded-md">
                                {changePasswordError}
                            </div>
                        )}
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="oldPassword" className="text-right">Mật khẩu cũ</Label>
                                <Input id="oldPassword" type="password" value={oldPassword}
                                       onChange={(e) => setOldPassword(e.target.value)} className="col-span-3"
                                       disabled={isChangingPassword} />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="newPassword" className="text-right">Mật khẩu mới</Label>
                                <Input id="newPassword" type="password" value={newPassword}
                                       onChange={(e) => setNewPassword(e.target.value)} className="col-span-3"
                                       disabled={isChangingPassword} />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="confirmPassword" className="text-right">Xác nhận MK</Label>
                                <Input id="confirmPassword" type="password" value={confirmPassword}
                                       onChange={(e) => setConfirmPassword(e.target.value)} className="col-span-3"
                                       disabled={isChangingPassword} />
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline" disabled={isChangingPassword}>Hủy</Button>
                            </DialogClose>
                            <Button type="button" onClick={handleChangePassword} disabled={isChangingPassword}
                                    className={cn(hauPrimaryColor, hauPrimaryHoverColor, "text-white")}>
                                {isChangingPassword ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                {isChangingPassword ? 'Đang đổi...' : 'Xác nhận'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </section>
    );
} 