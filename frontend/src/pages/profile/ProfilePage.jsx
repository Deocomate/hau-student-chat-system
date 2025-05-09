// src/pages/profile/ProfilePage.jsx
'use client';

import React, {useState, useEffect, useRef, useCallback} from 'react';
import {useRouter} from 'next/navigation';
import {useAuth} from '@/contexts/AuthContext';
import {userService} from '@/services/user.service';
import {authService} from '@/services/auth.service';
import {apiService} from "@/services/api";

// Import UI Components
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Separator} from "@/components/ui/separator";
import {
    Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose
} from "@/components/ui/dialog";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Skeleton} from "@/components/ui/skeleton";
import {toast} from "sonner";

// Import Icons
import {
    ArrowLeft,
    Camera,
    Pencil,
    Mail,
    Phone,
    User as UserIcon,
    School,
    Building,
    Briefcase,
    KeyRound,
    Save,
    X,
    LogOut,
    Loader2,
    AlertCircle
} from 'lucide-react';
import {cn} from "@/lib/utils";

// Import Sub-Components
import ProfileHeaderCard from './components/ProfileHeaderCard';
import ContactInfoSection from './components/ContactInfoSection';
import AcademicInfoSection from './components/AcademicInfoSection';
import WorkInfoSection from './components/WorkInfoSection';
import AccountActionsSection from './components/AccountActionsSection';

// HAU Colors
const hauPrimaryColor = "bg-blue-600";
const hauPrimaryHoverColor = "hover:bg-blue-700";

// --- Main Profile Page Component ---
function ProfilePage() {
    const router = useRouter();
    const {user: contextUser, loading: authLoading} = useAuth();
    const [userData, setUserData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);

    const loadUserProfile = useCallback(async () => {
        if (!contextUser && !authLoading) {
            setError("Không thể tải thông tin người dùng. Vui lòng đăng nhập lại.");
            setIsLoading(false);
            return;
        }
        if (!contextUser) { // Still loading auth context or contextUser is null
            setIsLoading(true); // Keep loading until contextUser is available or authLoading is definitive
            return;
        }

        setIsLoading(true);
        setError(null);
        let combinedUserData = {...contextUser};

        try {
            if (contextUser.loaiTaiKhoan === 'sinh_vien' && contextUser.thongTinSinhVien?.lopHocId && !contextUser.lopHocDetails) {
                const lopResponse = await apiService.get(`/lop-hoc/${contextUser.thongTinSinhVien.lopHocId}`);
                if (lopResponse.status === 200 && lopResponse.result) {
                    combinedUserData.lopHocDetails = lopResponse.result;
                } else {
                    console.warn("Could not fetch class details for student profile.", lopResponse);
                    // Not setting error here, page can still function with partial data
                }
            }
            // Similarly, if can_bo_phong_ban needs phongBan details not in contextUser.thongTinCanBo.phongBan
            if (contextUser.loaiTaiKhoan === 'can_bo_phong_ban' && contextUser.thongTinCanBo?.phongBanId && !contextUser.thongTinCanBo.phongBan) {
                // Assuming phongBanId exists and you want to fetch full phongBan details
                const phongBanResponse = await apiService.get(`/phong-ban/${contextUser.thongTinCanBo.phongBanId}`);
                if (phongBanResponse.status === 200 && phongBanResponse.result) {
                    if (!combinedUserData.thongTinCanBo) combinedUserData.thongTinCanBo = {};
                    combinedUserData.thongTinCanBo.phongBan = phongBanResponse.result;
                } else {
                    console.warn("Could not fetch department details for staff profile.", phongBanResponse);
                }
            }

            setUserData(combinedUserData);
        } catch (err) {
            console.error("Error fetching additional profile details:", err);
            setError("Lỗi tải chi tiết hồ sơ. Vui lòng thử lại.");
            setUserData(contextUser); // Fallback to basic context data
        } finally {
            setIsLoading(false);
        }
    }, [contextUser, authLoading]);

    useEffect(() => {
        loadUserProfile();
    }, [loadUserProfile]);

    const handleUpdateProfile = async (updatedData) => {
        if (!userData) throw new Error("User data not available for update.");
        try {
            const apiData = {
                hoTen: updatedData.ho_ten, soDienThoai: updatedData.so_dien_thoai,
            };
            const response = await userService.updateUser(apiData);
            console.log(response)
            if (response.status !== 200) {
                throw new Error(response.message || "Update failed");
            }
            toast.success("Cập nhật thông tin thành công.");
            await loadUserProfile();
        } catch (err) {
            console.error("Update profile API error:", err);
            toast.error("Cập nhật thất bại", {description: err.message || "Lỗi không xác định."});
            throw err; // Re-throw for the dialog to display its own error message if needed
        }
    };

    const handleAvatarChangeClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelected = async (event) => {
        const file = event.target.files?.[0];
        if (!file || !userData) return;

        const toastId = toast.loading("Đang tải lên ảnh đại diện...");
        try {
            const response = await userService.updateUserProfileImage(file);
            if (response.status !== 200) {
                throw new Error(response.message || "Upload failed");
            }
            await loadUserProfile(); // Refetch to get new URL
            toast.success("Ảnh đại diện đã được cập nhật.", {id: toastId});
        } catch (err) {
            console.error("Avatar upload error:", err);
            const message = err.response?.data?.message || err.message || "Lỗi cập nhật ảnh đại diện.";
            toast.error("Lỗi cập nhật ảnh đại diện.", {id: toastId, description: message});
        } finally {
            if (event.target) event.target.value = ''; // Reset file input
        }
    };

    const renderContent = () => {
        if (authLoading || isLoading) {
            return (<Card className="overflow-hidden shadow-lg border-t-4 border-blue-600">
                <ProfileHeaderCard isLoading={true}/>
                <CardContent className="p-6 md:p-8 space-y-8">
                    <section className="space-y-4">
                        <div className="flex justify-between items-center">
                            <Skeleton className="h-6 w-40"/>
                            <Skeleton className="h-8 w-24"/>
                        </div>
                        <Skeleton className="h-px w-full"/> {/* Replaced Separator with Skeleton for consistency */}
                        <div className="space-y-3 text-sm">
                            <Skeleton className="h-4 w-full"/>
                            <Skeleton className="h-4 w-5/6"/>
                        </div>
                    </section>
                    <section className="space-y-4">
                        <Skeleton className="h-6 w-32"/>
                        <Skeleton className="h-px w-full"/>
                        <div className="space-y-3 text-sm">
                            <Skeleton className="h-4 w-full"/>
                            <Skeleton className="h-4 w-4/5"/>
                        </div>
                    </section>
                    <section className="space-y-4">
                        <Skeleton className="h-6 w-24"/>
                        <Skeleton className="h-px w-full"/>
                        <Skeleton className="h-9 w-36"/>
                    </section>
                </CardContent>
            </Card>);
        }

        if (error) {
            return (<Card className="border-destructive bg-destructive/10 text-destructive p-6 text-center shadow-lg">
                <AlertCircle className="inline-block h-6 w-6 mr-2"/>
                {error}
                <Button onClick={loadUserProfile} variant="link" className="text-destructive hover:underline ml-2">
                    Thử lại
                </Button>
            </Card>);
        }

        if (!userData) {
            return (<Card className="p-6 text-center text-muted-foreground shadow-lg">
                Không thể hiển thị thông tin hồ sơ. Có thể người dùng không tồn tại hoặc có lỗi xảy ra.
            </Card>);
        }

        return (<Card className="overflow-hidden shadow-lg border-t-4 border-blue-600">
            <ProfileHeaderCard user={userData} onAvatarChangeClick={handleAvatarChangeClick} isLoading={false}/>
            <CardContent className="p-6 md:p-8 space-y-8">
                <ContactInfoSection user={userData} onUpdateProfile={handleUpdateProfile}/>
                <AcademicInfoSection user={userData}/>
                <WorkInfoSection user={userData}/>
                <AccountActionsSection/>
            </CardContent>
        </Card>);
    };

    return (<div className="container mx-auto max-w-4xl py-6 px-4 sm:px-6 lg:px-8">
        <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelected}
            className="hidden"
            accept="image/png, image/jpeg, image/gif"
        />
        <div className="flex items-center mb-6">
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="mr-3 rounded-full h-9 w-9"
                                onClick={() => router.back()}>
                            <ArrowLeft className="h-5 w-5"/>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Quay lại</p></TooltipContent>
                </Tooltip>
            </TooltipProvider>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Thông tin cá nhân</h1>
        </div>
        {renderContent()}
    </div>);
}

export default ProfilePage;
