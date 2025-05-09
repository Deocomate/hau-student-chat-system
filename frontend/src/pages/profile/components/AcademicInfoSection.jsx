'use client';

import React from 'react';
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { School, Briefcase, Building } from 'lucide-react';

export default function AcademicInfoSection({ user }) {
    if (user?.loaiTaiKhoan !== 'sinh_vien' || !user.thongTinSinhVien) return null;
    const lopHoc = user.lopHocDetails;

    return (
        <section className="space-y-4">
            <h3 className="text-xl font-semibold text-foreground">Thông tin học vấn</h3>
            <Separator />
            {!lopHoc ? (
                <div className="space-y-3 text-sm">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/5" />
                </div>
            ) : (
                <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-3">
                        <School className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-muted-foreground text-xs">Lớp</p>
                            <p className="text-foreground font-medium">{lopHoc.tenLop} ({lopHoc.nienKhoa})</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <Briefcase className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-muted-foreground text-xs">Ngành</p>
                            <p className="text-foreground font-medium">{lopHoc.nganh?.tenNganh ?? 'N/A'}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <Building className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-muted-foreground text-xs">Khoa</p>
                            <p className="text-foreground font-medium">{lopHoc.nganh?.khoa?.tenKhoa ?? 'N/A'}</p>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
} 