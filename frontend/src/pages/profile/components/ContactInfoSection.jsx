'use client';

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
    Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Pencil, Mail, Phone, Save, Loader2 } from 'lucide-react';
import { cn } from "@/lib/utils";

// HAU Colors
const hauPrimaryColor = "bg-blue-600";
const hauPrimaryHoverColor = "hover:bg-blue-700";

export default function ContactInfoSection({ user, onUpdateProfile }) {
    const [editData, setEditData] = useState({ ho_ten: '', so_dien_thoai: '' });
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    useEffect(() => {
        if (user && isDialogOpen) {
            setEditData({
                ho_ten: user.hoTen || '',
                so_dien_thoai: user.soDienThoai || '',
                // diaChi: user.diaChi || '' // Uncomment if adding address edit
            });
            setError('');
        }
    }, [user, isDialogOpen]);

    const handleEditInputChange = (e) => {
        const { name, value } = e.target;
        setEditData(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveChanges = async () => {
        setIsSaving(true);
        setError('');
        try {
            await onUpdateProfile(editData);
            setIsDialogOpen(false);
            toast.success("Cập nhật thông tin thành công.");
        } catch (apiError) {
            const message = apiError.response?.data?.message || apiError.message || "Lỗi cập nhật thông tin.";
            setError(message);
            toast.error("Cập nhật thất bại", { description: message });
        } finally {
            setIsSaving(false);
        }
    };

    if (!user) return null;

    return (
        <section className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-foreground">Thông tin liên hệ</h3>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="flex items-center gap-1.5">
                            <Pencil className="h-3.5 w-3.5" />
                            Chỉnh sửa
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[480px]">
                        <DialogHeader>
                            <DialogTitle>Chỉnh sửa thông tin</DialogTitle>
                            <DialogDescription>
                                Cập nhật họ tên và số điện thoại.
                            </DialogDescription>
                        </DialogHeader>
                        {error && (
                            <div className="my-2 p-2 border border-destructive/50 bg-destructive/10 text-destructive text-sm rounded-md">
                                {error}
                            </div>
                        )}
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-ho_ten" className="text-right">
                                    Họ và Tên
                                </Label>
                                <Input
                                    id="edit-ho_ten"
                                    name="ho_ten"
                                    value={editData.ho_ten}
                                    onChange={handleEditInputChange}
                                    className="col-span-3"
                                    disabled={isSaving}
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-so_dien_thoai" className="text-right">
                                    Số ĐT
                                </Label>
                                <Input
                                    id="edit-so_dien_thoai"
                                    name="so_dien_thoai"
                                    value={editData.so_dien_thoai}
                                    onChange={handleEditInputChange}
                                    className="col-span-3"
                                    placeholder="Chưa cập nhật"
                                    disabled={isSaving}
                                />
                            </div>
                            {/* Add diaChi if needed */}
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline" disabled={isSaving}>
                                    Hủy
                                </Button>
                            </DialogClose>
                            <Button
                                type="button"
                                onClick={handleSaveChanges}
                                disabled={isSaving}
                                className={cn(hauPrimaryColor, hauPrimaryHoverColor, "text-white")}
                            >
                                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
            <Separator />
            <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-muted-foreground text-xs">Email</p>
                        <p className="text-foreground font-medium truncate" title={user.email}>{user.email}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-muted-foreground text-xs">Số điện thoại</p>
                        <p className="text-foreground font-medium">
                            {user.soDienThoai || <i className="text-muted-foreground">Chưa cập nhật</i>}
                        </p>
                    </div>
                </div>
                {/* Add Address if needed */}
            </div>
        </section>
    );
} 