<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ThanhVienNhom extends Model
{
    use HasFactory;

    protected $table = 'thanh_vien_nhom';

    const CREATED_AT = 'ngay_tham_gia';
    const UPDATED_AT = null; // Bảng này không có cột updated_at

    protected $fillable = [
        'nhom_id',
        'nguoi_dung_id',
        'vai_tro_trong_nhom',
    ];

    /**
     * Get the nhom that owns the thanh vien nhom.
     */
    public function nhom(): BelongsTo
    {
        return $this->belongsTo(Nhom::class, 'nhom_id');
    }

    /**
     * Get the nguoi dung that owns the thanh vien nhom.
     */
    public function nguoiDung(): BelongsTo
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_dung_id');
    }
}
