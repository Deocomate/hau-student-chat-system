<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TinNhanNhom extends Model
{
    use HasFactory;

    protected $table = 'tin_nhan_nhom';

    const CREATED_AT = 'thoi_gian_gui';
    const UPDATED_AT = null; // Bảng này không có cột updated_at

    protected $fillable = [
        'nhom_id',
        'nguoi_gui_id',
        'noi_dung',
        'dinh_kem_url',
        'dinh_kem_ten_goc',
        'dinh_kem_loai',
    ];

    /**
     * Get the nhom that owns the tin nhan nhom.
     */
    public function nhom(): BelongsTo
    {
        return $this->belongsTo(Nhom::class, 'nhom_id');
    }

    /**
     * Get the nguoi gui that owns the tin nhan nhom.
     */
    public function nguoiGui(): BelongsTo
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_gui_id');
    }
}
