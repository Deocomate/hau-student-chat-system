'use client';

import React from 'react';
import { Separator } from "@/components/ui/separator";
// import { Skeleton } from "@/components/ui/skeleton"; // Skeleton can be added if needed for async department details
import { Briefcase, Building } from 'lucide-react';

export default function WorkInfoSection({ user }) {
    if (user?.loaiTaiKhoan !== 'can_bo_phong_ban' || !user.thongTinCanBo) return null;
    const canBoInfo = user.thongTinCanBo;

    return (
        <section className="space-y-4">
            <h3 className="text-xl font-semibold text-foreground">Thông tin công việc</h3>
            <Separator />
            <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                    <Building className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-muted-foreground text-xs">Phòng ban</p>
                        <p className="text-foreground font-medium">{canBoInfo?.phongBan?.tenPhongBan || 'N/A'}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <Briefcase className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-muted-foreground text-xs">Vai trò</p>
                        <p className="text-foreground font-medium">
                            {canBoInfo?.vaiTroNhanVien || <i className="text-muted-foreground">Chưa cập nhật</i>}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
} 