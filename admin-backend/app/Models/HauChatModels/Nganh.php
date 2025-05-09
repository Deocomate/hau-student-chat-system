<?php

namespace App\Models\HauChatModels;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Nganh extends Model
{
    use HasFactory;

    protected $table = 'nganh';

    const CREATED_AT = 'ngay_tao';
    const UPDATED_AT = 'ngay_cap_nhat';

    protected $fillable = [
        'ma_nganh',
        'ten_nganh',
        'khoa_id',
    ];

    /**
     * Get the khoa that owns the nganh.
     */
    public function khoa(): BelongsTo
    {
        return $this->belongsTo(Khoa::class, 'khoa_id');
    }

    /**
     * Get the danh sách lớp học for the nganh.
     */
    public function danhSachLopHoc(): HasMany
    {
        return $this->hasMany(LopHoc::class, 'nganh_id');
    }
}
