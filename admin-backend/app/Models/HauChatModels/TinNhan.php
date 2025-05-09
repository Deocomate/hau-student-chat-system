<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes; // Thêm SoftDeletes nếu dùng

class TinNhan extends Model
{
    use HasFactory;
    // use SoftDeletes; // Bỏ comment nếu dùng soft delete của Laravel

    protected $table = 'tin_nhan';

    const CREATED_AT = 'thoi_gian_gui';
    const UPDATED_AT = null; // Bảng này không có cột updated_at
    // const DELETED_AT = 'deleted_at'; // Định nghĩa nếu dùng soft delete của Laravel

    protected $fillable = [
        'cuoc_tro_chuyen_id',
        'nguoi_gui_id',
        'nguoi_nhan_id',
        'noi_dung',
        'dinh_kem_url',
        'dinh_kem_ten_goc',
        'dinh_kem_loai',
        'soft_deleted', // Thêm nếu dùng cột boolean soft_deleted
    ];

    protected $casts = [
        'soft_deleted' => 'boolean', // Cast nếu dùng cột boolean soft_deleted
    ];

    /**
     * Get the nguoi gui that owns the tin nhan.
     */
    public function nguoiGui(): BelongsTo
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_gui_id');
    }

    /**
     * Get the nguoi nhan that owns the tin nhan.
     */
    public function nguoiNhan(): BelongsTo
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_nhan_id');
    }
}
