<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PhongBan extends Model
{
    use HasFactory;

    protected $table = 'phong_ban';

    const CREATED_AT = 'ngay_tao';
    const UPDATED_AT = 'ngay_cap_nhat';

    protected $fillable = [
        'ma_phong_ban',
        'ten_phong_ban',
        'mo_ta',
        'email_lien_he',
        'so_dien_thoai_lien_he',
    ];

    /**
     * Get the danh sách cán bộ phòng ban for the phong ban.
     */
    public function danhSachCanBoPhongBan(): HasMany
    {
        return $this->hasMany(CanBoPhongBan::class, 'phong_ban_id');
    }
}
