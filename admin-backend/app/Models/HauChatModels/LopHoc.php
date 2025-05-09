<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LopHoc extends Model
{
    use HasFactory;

    protected $table = 'lop_hoc';

    const CREATED_AT = 'ngay_tao';
    const UPDATED_AT = 'ngay_cap_nhat';

    protected $fillable = [
        'ma_lop',
        'ten_lop',
        'nien_khoa',
        'nganh_id',
    ];

    /**
     * Get the nganh that owns the lop hoc.
     */
    public function nganh(): BelongsTo
    {
        return $this->belongsTo(Nganh::class, 'nganh_id');
    }

    /**
     * Get the danh sách sinh viên for the lop hoc.
     */
    public function danhSachSinhVien(): HasMany
    {
        return $this->hasMany(SinhVien::class, 'lop_hoc_id');
    }

    /**
     * Get the danh sách tin nhắn lớp for the lop hoc.
     */
    public function danhSachTinNhanLop(): HasMany
    {
        return $this->hasMany(TinNhanLop::class, 'lop_hoc_id');
    }
}
