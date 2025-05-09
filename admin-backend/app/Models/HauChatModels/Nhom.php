<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Nhom extends Model
{
    use HasFactory;

    protected $table = 'nhom';

    const CREATED_AT = 'ngay_tao';
    const UPDATED_AT = 'ngay_cap_nhat';

    protected $fillable = [
        'ten_nhom',
        'mo_ta',
        'anh_dai_dien_nhom',
        'nguoi_tao_id',
        'loai_nhom',
    ];

    /**
     * Get the nguoi dung that created the nhom.
     */
    public function nguoiTao(): BelongsTo
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_tao_id');
    }

    /**
     * Get the danh sách thành viên nhóm for the nhom.
     */
    public function danhSachThanhVienNhom(): HasMany
    {
        return $this->hasMany(ThanhVienNhom::class, 'nhom_id');
    }

    /**
     * Get the danh sách tin nhắn nhóm for the nhom.
     */
    public function danhSachTinNhanNhom(): HasMany
    {
        return $this->hasMany(TinNhanNhom::class, 'nhom_id');
    }
}
