<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class NguoiDung extends Model
{
    use HasFactory;

    protected $table = 'nguoi_dung';

    const CREATED_AT = 'ngay_tao';
    const UPDATED_AT = 'ngay_cap_nhat';

    protected $fillable = [
        'ma_dang_nhap',
        'mat_khau',
        'ho_ten',
        'email',
        'so_dien_thoai',
        'dia_chi',
        'anh_dai_dien',
        'loai_tai_khoan',
        'trang_thai',
    ];

    protected $casts = [
        'trang_thai' => 'boolean',
    ];

    /**
     * Get the sinh vien associated with the nguoi dung.
     */
    public function sinhVien(): HasOne
    {
        return $this->hasOne(SinhVien::class, 'nguoi_dung_id');
    }

    /**
     * Get the can bo phong ban associated with the nguoi dung.
     */
    public function canBoPhongBan(): HasOne
    {
        return $this->hasOne(CanBoPhongBan::class, 'nguoi_dung_id');
    }

    /**
     * Get the danh sách nhóm created by the nguoi dung.
     */
    public function danhSachNhomTao(): HasMany
    {
        return $this->hasMany(Nhom::class, 'nguoi_tao_id');
    }

    /**
     * Get the danh sách thành viên nhóm for the nguoi dung.
     */
    public function danhSachThanhVienNhom(): HasMany
    {
        return $this->hasMany(ThanhVienNhom::class, 'nguoi_dung_id');
    }

    /**
     * Get the danh sách tin nhắn sent by the nguoi dung.
     */
    public function danhSachTinNhanGui(): HasMany
    {
        return $this->hasMany(TinNhan::class, 'nguoi_gui_id');
    }

    /**
     * Get the danh sách tin nhắn received by the nguoi dung.
     */
    public function danhSachTinNhanNhan(): HasMany
    {
        return $this->hasMany(TinNhan::class, 'nguoi_nhan_id');
    }

    /**
     * Get the danh sách tin nhắn lớp sent by the nguoi dung.
     */
    public function danhSachTinNhanLopGui(): HasMany
    {
        return $this->hasMany(TinNhanLop::class, 'nguoi_gui_id');
    }

    /**
     * Get the danh sách tin nhắn nhóm sent by the nguoi dung.
     */
    public function danhSachTinNhanNhomGui(): HasMany
    {
        return $this->hasMany(TinNhanNhom::class, 'nguoi_gui_id');
    }
}
