<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

// Thêm DB Facade để sử dụng raw expression cho default timestamp

return new class extends Migration {
    /**
     * Run the migrations.
     * Chạy các lệnh migration để tạo cấu trúc cơ sở dữ liệu.
     */
    public function up(): void
    {
        // 1. Bảng 'khoa' (Không có khóa ngoại)
        Schema::create('khoa', function (Blueprint $table) {
            $table->id(); // Tương đương @Id @GeneratedValue
            $table->string('ma_khoa', 50)->unique(); // @Column(unique = true, nullable = false, length = 50)
            $table->string('ten_khoa', 255); // @Column(nullable = false, length = 255)
            // @CreationTimestamp & @UpdateTimestamp
            $table->timestamp('ngay_tao')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('ngay_cap_nhat')->default(DB::raw('CURRENT_TIMESTAMP'))->onUpdate(DB::raw('CURRENT_TIMESTAMP'));
        });

        // 2. Bảng 'phong_ban' (Không có khóa ngoại)
        Schema::create('phong_ban', function (Blueprint $table) {
            $table->id();
            $table->string('ma_phong_ban', 50)->unique();
            $table->string('ten_phong_ban', 255);
            $table->text('mo_ta')->nullable(); // @Column(columnDefinition = "TEXT")
            $table->string('email_lien_he', 255)->nullable();
            $table->string('so_dien_thoai_lien_he', 20)->nullable();
            $table->timestamp('ngay_tao')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('ngay_cap_nhat')->default(DB::raw('CURRENT_TIMESTAMP'))->onUpdate(DB::raw('CURRENT_TIMESTAMP'));
        });

        // 3. Bảng 'nguoi_dung' (Không có khóa ngoại trực tiếp trong định nghĩa này)
        Schema::create('nguoi_dung', function (Blueprint $table) {
            $table->id();
            $table->string('ma_dang_nhap', 100)->unique();
            $table->string('mat_khau', 255); // Lưu ý: Laravel thường dùng 'password'
            $table->string('ho_ten', 255);
            $table->string('email', 255)->unique()->nullable();
            $table->string('so_dien_thoai', 20)->nullable();
            $table->string('dia_chi', 500)->nullable();
            $table->string('anh_dai_dien', 500)->nullable();
            // @Enumerated(EnumType.STRING) - Lưu dưới dạng string
            $table->enum('loai_tai_khoan', ["sinh_vien", "can_bo_lop", "can_bo_phong_ban"]); // Giá trị: SINH_VIEN, CAN_BO_LOP, CAN_BO_PHONG_BAN
            $table->boolean('trang_thai')->default(true); // @Builder.Default, @Column(nullable = false, columnDefinition = "BOOLEAN DEFAULT true")
            $table->timestamp('ngay_tao')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('ngay_cap_nhat')->default(DB::raw('CURRENT_TIMESTAMP'))->onUpdate(DB::raw('CURRENT_TIMESTAMP'));

            // Index có thể hữu ích
            $table->index('loai_tai_khoan');
        });

        // 4. Bảng 'nganh' (Phụ thuộc vào 'khoa')
        Schema::create('nganh', function (Blueprint $table) {
            $table->id();
            $table->string('ma_nganh', 50)->unique();
            $table->string('ten_nganh', 255);
            // @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "khoa_id", nullable = false)
            $table->foreignId('khoa_id')->constrained('khoa')->onDelete('cascade'); // Thêm onDelete nếu muốn
            $table->timestamp('ngay_tao')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('ngay_cap_nhat')->default(DB::raw('CURRENT_TIMESTAMP'))->onUpdate(DB::raw('CURRENT_TIMESTAMP'));
        });

        // 5. Bảng 'lop_hoc' (Phụ thuộc vào 'nganh')
        Schema::create('lop_hoc', function (Blueprint $table) {
            $table->id();
            $table->string('ma_lop', 50)->unique();
            $table->string('ten_lop', 255);
            $table->string('nien_khoa', 50)->nullable();
            // @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "nganh_id", nullable = false)
            $table->foreignId('nganh_id')->constrained('nganh')->onDelete('cascade');
            $table->timestamp('ngay_tao')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('ngay_cap_nhat')->default(DB::raw('CURRENT_TIMESTAMP'))->onUpdate(DB::raw('CURRENT_TIMESTAMP'));
        });

        // 6. Bảng 'nhom' (Phụ thuộc vào 'nguoi_dung')
        Schema::create('nhom', function (Blueprint $table) {
            $table->id();
            $table->string('ten_nhom', 255);
            $table->text('mo_ta')->nullable();
            $table->string('anh_dai_dien_nhom', 500)->nullable();
            // @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "nguoi_tao_id", nullable = false)
            $table->foreignId('nguoi_tao_id')->constrained('nguoi_dung')->onDelete('cascade');
            $table->string('loai_nhom', 50)->default('TuyChinh'); // @Builder.Default
            $table->timestamp('ngay_tao')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('ngay_cap_nhat')->default(DB::raw('CURRENT_TIMESTAMP'))->onUpdate(DB::raw('CURRENT_TIMESTAMP'));
        });

        // 7. Bảng 'sinh_vien' (Phụ thuộc vào 'nguoi_dung', 'lop_hoc')
        Schema::create('sinh_vien', function (Blueprint $table) {
            $table->id();
            // @OneToOne @JoinColumn(name = "nguoi_dung_id", unique = true, nullable = false)
            $table->foreignId('nguoi_dung_id')->unique()->constrained('nguoi_dung')->onDelete('cascade');
            $table->string('ma_sinh_vien', 50)->unique();
            // @ManyToOne @JoinColumn(name = "lop_hoc_id", nullable = false)
            $table->foreignId('lop_hoc_id')->constrained('lop_hoc')->onDelete('cascade');
            $table->timestamp('ngay_tao')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('ngay_cap_nhat')->default(DB::raw('CURRENT_TIMESTAMP'))->onUpdate(DB::raw('CURRENT_TIMESTAMP'));
        });

        // 8. Bảng 'can_bo_phong_ban' (Phụ thuộc vào 'nguoi_dung', 'phong_ban')
        Schema::create('can_bo_phong_ban', function (Blueprint $table) {
            $table->id();
            // @OneToOne @JoinColumn(name = "nguoi_dung_id", unique = true, nullable = false)
            $table->foreignId('nguoi_dung_id')->unique()->constrained('nguoi_dung')->onDelete('cascade');
            $table->string('ma_can_bo', 50)->unique();
            // @ManyToOne @JoinColumn(name = "phong_ban_id", nullable = false)
            $table->foreignId('phong_ban_id')->constrained('phong_ban')->onDelete('cascade');
            $table->string('vai_tro_nhan_vien', 100)->nullable();
            $table->boolean('la_dau_moi_lien_lac')->default(false); // @Column(nullable = false, columnDefinition = "BOOLEAN DEFAULT false")
            $table->timestamp('ngay_tao')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('ngay_cap_nhat')->default(DB::raw('CURRENT_TIMESTAMP'))->onUpdate(DB::raw('CURRENT_TIMESTAMP'));
        });

        // 9. Bảng 'thanh_vien_nhom' (Phụ thuộc vào 'nhom', 'nguoi_dung')
        // Tên bảng khớp với @Table(name = "thanh_vien_nhom") và entity ThanhVienNhom
        Schema::create('thanh_vien_nhom', function (Blueprint $table) {
            $table->id();
            // @ManyToOne @JoinColumn(name = "nhom_id", nullable = false)
            $table->foreignId('nhom_id')->constrained('nhom')->onDelete('cascade');
            // @ManyToOne @JoinColumn(name = "nguoi_dung_id", nullable = false)
            $table->foreignId('nguoi_dung_id')->constrained('nguoi_dung')->onDelete('cascade');
            $table->string('vai_tro_trong_nhom', 50)->default('ThanhVien');
            $table->timestamp('ngay_tham_gia')->default(DB::raw('CURRENT_TIMESTAMP')); // Chỉ có @CreationTimestamp

            // Ràng buộc unique để đảm bảo một người dùng chỉ tham gia một nhóm một lần
            $table->unique(['nhom_id', 'nguoi_dung_id']);
        });

        // 10. Bảng 'tin_nhan' (Phụ thuộc vào 'nguoi_dung')
        Schema::create('tin_nhan', function (Blueprint $table) {
            $table->id();
            $table->string('cuoc_tro_chuyen_id', 100)->index(); // Index để tìm kiếm nhanh
            // @ManyToOne @JoinColumn(name = "nguoi_gui_id", nullable = false)
            $table->foreignId('nguoi_gui_id')->constrained('nguoi_dung')->onDelete('cascade');
            // @ManyToOne @JoinColumn(name = "nguoi_nhan_id", nullable = false)
            $table->foreignId('nguoi_nhan_id')->constrained('nguoi_dung')->onDelete('cascade');
            $table->text('noi_dung')->nullable();
            $table->string('dinh_kem_url', 500)->nullable();
            $table->string('dinh_kem_ten_goc', 255)->nullable();
            $table->string('dinh_kem_loai', 100)->nullable();
            $table->timestamp('thoi_gian_gui')->default(DB::raw('CURRENT_TIMESTAMP')); // Chỉ có @CreationTimestamp
            // Soft delete theo entity Java (@SQLDelete, @SQLRestriction, boolean soft_deleted)
            $table->boolean('soft_deleted')->default(false);
            // $table->softDeletes(); // Cách làm chuẩn của Laravel (tạo cột deleted_at) - Cân nhắc dùng cách này

            // Thêm index cho người gửi và người nhận nếu cần truy vấn tin nhắn theo từng người
            $table->index('nguoi_gui_id');
            $table->index('nguoi_nhan_id');
        });

        // 11. Bảng 'tin_nhan_lop' (Phụ thuộc vào 'lop_hoc', 'nguoi_dung')
        Schema::create('tin_nhan_lop', function (Blueprint $table) {
            $table->id();
            // @ManyToOne @JoinColumn(name = "lop_hoc_id", nullable = false)
            $table->foreignId('lop_hoc_id')->constrained('lop_hoc')->onDelete('cascade');
            // @ManyToOne @JoinColumn(name = "nguoi_gui_id", nullable = false)
            $table->foreignId('nguoi_gui_id')->constrained('nguoi_dung')->onDelete('cascade');
            $table->text('noi_dung')->nullable();
            $table->string('dinh_kem_url', 500)->nullable();
            $table->string('dinh_kem_ten_goc', 255)->nullable();
            $table->string('dinh_kem_loai', 100)->nullable();
            $table->timestamp('thoi_gian_gui')->default(DB::raw('CURRENT_TIMESTAMP')); // Chỉ có @CreationTimestamp

            // Index
            $table->index('lop_hoc_id');
            $table->index('nguoi_gui_id');
        });

        // 12. Bảng 'tin_nhan_nhom' (Phụ thuộc vào 'nhom', 'nguoi_dung')
        Schema::create('tin_nhan_nhom', function (Blueprint $table) {
            $table->id();
            // @ManyToOne @JoinColumn(name = "nhom_id", nullable = false)
            $table->foreignId('nhom_id')->constrained('nhom')->onDelete('cascade');
            // @ManyToOne @JoinColumn(name = "nguoi_gui_id", nullable = false)
            $table->foreignId('nguoi_gui_id')->constrained('nguoi_dung')->onDelete('cascade');
            $table->text('noi_dung')->nullable();
            $table->string('dinh_kem_url', 500)->nullable();
            $table->string('dinh_kem_ten_goc', 255)->nullable();
            $table->string('dinh_kem_loai', 100)->nullable();
            $table->timestamp('thoi_gian_gui')->default(DB::raw('CURRENT_TIMESTAMP')); // Chỉ có @CreationTimestamp

            // Index
            $table->index('nhom_id');
            $table->index('nguoi_gui_id');
        });
    }

    /**
     * Reverse the migrations.
     * Hoàn tác các lệnh migration, xóa các bảng đã tạo.
     */
    public function down(): void
    {
        // Xóa bảng theo thứ tự ngược lại để tránh lỗi khóa ngoại
        Schema::dropIfExists('tin_nhan_nhom');
        Schema::dropIfExists('tin_nhan_lop');
        Schema::dropIfExists('tin_nhan');
        Schema::dropIfExists('thanh_vien_nhom');
        Schema::dropIfExists('can_bo_phong_ban');
        Schema::dropIfExists('sinh_vien');
        Schema::dropIfExists('nhom');
        Schema::dropIfExists('lop_hoc');
        Schema::dropIfExists('nganh');
        Schema::dropIfExists('nguoi_dung');
        Schema::dropIfExists('phong_ban');
        Schema::dropIfExists('khoa');
    }
};
