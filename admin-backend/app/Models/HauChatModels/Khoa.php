<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Khoa extends Model
{
    use HasFactory;

    protected $table = 'khoa';

    const CREATED_AT = 'ngay_tao';
    const UPDATED_AT = 'ngay_cap_nhat';

    protected $fillable = [
        'ma_khoa',
        'ten_khoa',
    ];

    /**
     * Get the danh sách ngành for the khoa.
     */
    public function danhSachNganh(): HasMany
    {
        return $this->hasMany(Nganh::class, 'khoa_id');
    }
}
