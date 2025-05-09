<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TinNhanLop extends Model
{
    use HasFactory;

    protected $table = 'tin_nhan_lop';

    const CREATED_AT = 'thoi_gian_gui';
    const UPDATED_AT = null; // Bảng này không có cột updated_at

    protected $fillable = [
        'lop_hoc_id',
        'nguoi_gui_id',
        'noi_dung',
        'dinh_kem_url',
        'dinh_kem_ten_goc',
        'dinh_kem_loai',
    ];

    /**
     * Get the lop hoc that owns the tin nhan lop.
     */
    public function lopHoc(): BelongsTo
    {
        return $this->belongsTo(LopHoc::class, 'lop_hoc_id');
    }

    /**
     * Get the nguoi gui that owns the tin nhan lop.
     */
    public function nguoiGui(): BelongsTo
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_gui_id');
    }
}
