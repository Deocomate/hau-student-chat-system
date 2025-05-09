<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CanBoPhongBan extends Model
{
    use HasFactory;

    protected $table = 'can_bo_phong_ban';

    const CREATED_AT = 'ngay_tao';
    const UPDATED_AT = 'ngay_cap_nhat';

    protected $fillable = [
        'nguoi_dung_id',
        'ma_can_bo',
        'phong_ban_id',
        'vai_tro_nhan_vien',
        'la_dau_moi_lien_lac',
    ];

    protected $casts = [
        'la_dau_moi_lien_lac' => 'boolean',
    ];

    /**
     * Get the nguoi dung that owns the can bo phong ban.
     */
    public function nguoiDung(): BelongsTo
    {
        return $this->belongsTo(NguoiDung::class, 'nguoi_dung_id');
    }

    /**
     * Get the phong ban that owns the can bo phong ban.
     */
    public function phongBan(): BelongsTo
    {
        return $this->belongsTo(PhongBan::class, 'phong_ban_id');
    }
}
