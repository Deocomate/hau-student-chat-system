<?php

namespace Database\Seeders;

use App\Models\HauChatModels\CanBoPhongBan;
use App\Models\HauChatModels\Khoa;
use App\Models\HauChatModels\LopHoc;
use App\Models\HauChatModels\Nganh;
use App\Models\HauChatModels\NguoiDung;
use App\Models\HauChatModels\Nhom;
use App\Models\HauChatModels\PhongBan;
use App\Models\HauChatModels\SinhVien;
use App\Models\HauChatModels\ThanhVienNhom;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

// Thêm Str để tạo slug hoặc mã đơn giản
use Faker\Factory as Faker;

class HauChatSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Khởi tạo Faker với ngôn ngữ Tiếng Việt
        $faker = Faker::create('vi_VN');
        $minRecords = 15; // Số lượng bản ghi tối thiểu

        // URL ảnh đại diện cố định
        $userAvatarUrl = 'https://static.vecteezy.com/system/resources/previews/009/292/244/non_2x/default-avatar-icon-of-social-media-user-vector.jpg';
        $groupAvatarUrl = 'https://cdn-icons-png.flaticon.com/512/10017/10017806.png';

        // Danh sách tên tiếng Việt cụ thể
        $khoaNames = ['Công nghệ Thông tin', 'Quản trị Kinh doanh', 'Cơ khí', 'Điện - Điện tử', 'Ngoại ngữ', 'Kinh tế', 'Luật', 'Xây dựng', 'Môi trường', 'Nông nghiệp', 'Y Dược', 'Mỹ thuật Công nghiệp', 'Du lịch', 'Khoa học Xã hội và Nhân văn', 'Công nghệ Hóa học', 'Toán - Tin'];
        $nganhNames = [
            'Công nghệ Thông tin' => ['Kỹ thuật phần mềm', 'Khoa học máy tính', 'Mạng máy tính và Truyền thông dữ liệu', 'An toàn thông tin', 'Hệ thống thông tin'],
            'Quản trị Kinh doanh' => ['Marketing', 'Quản trị nhân lực', 'Kinh doanh quốc tế', 'Logistics và Quản lý chuỗi cung ứng', 'Tài chính - Ngân hàng'],
            'Cơ khí' => ['Kỹ thuật Cơ khí', 'Cơ điện tử', 'Kỹ thuật Ô tô', 'Kỹ thuật Nhiệt'],
            'Điện - Điện tử' => ['Kỹ thuật Điện', 'Kỹ thuật Điện tử - Viễn thông', 'Kỹ thuật Điều khiển và Tự động hóa'],
            // Thêm các ngành cho các khoa khác nếu cần để đảm bảo đủ dữ liệu
            'Ngoại ngữ' => ['Ngôn ngữ Anh', 'Ngôn ngữ Nhật', 'Ngôn ngữ Hàn Quốc', 'Ngôn ngữ Trung Quốc'],
            'Kinh tế' => ['Kế toán', 'Kiểm toán', 'Kinh tế đầu tư', 'Kinh tế phát triển'],
            'Luật' => ['Luật Kinh tế', 'Luật Dân sự', 'Luật Hình sự', 'Luật Quốc tế'],
            'Xây dựng' => ['Kỹ thuật Xây dựng công trình dân dụng và công nghiệp', 'Kỹ thuật xây dựng công trình giao thông', 'Quản lý xây dựng'],
        ];
        $phongBanNames = ['Phòng Đào tạo', 'Phòng Công tác Sinh viên', 'Phòng Tài chính - Kế toán', 'Phòng Tổ chức - Hành chính', 'Phòng Khoa học Công nghệ', 'Phòng Hợp tác Quốc tế', 'Trung tâm Thông tin - Thư viện', 'Ban Quản lý Ký túc xá', 'Trạm Y tế', 'Văn phòng Đoàn Thanh niên', 'Văn phòng Hội Sinh viên', 'Phòng Thanh tra - Pháp chế', 'Phòng Quản trị - Thiết bị', 'Phòng Khảo thí và Đảm bảo chất lượng', 'Trung tâm Tuyển sinh và Quan hệ doanh nghiệp'];

        // --- Xóa dữ liệu cũ ---
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        ThanhVienNhom::truncate();
        CanBoPhongBan::truncate();
        SinhVien::truncate();
        Nhom::truncate();
        LopHoc::truncate();
        Nganh::truncate();
        PhongBan::truncate();
        Khoa::truncate();
        NguoiDung::truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');
        $this->command->info('Đã xóa dữ liệu cũ.');

        // --- 1. Seed Khoa ---
        $khoas = [];
        foreach ($khoaNames as $index => $name) {
            // Tạo mã khoa đơn giản, ví dụ: CNTT, QTKD, CK, DDT... hoặc KHOA001, KHOA002
            $maKhoa = 'KHOA' . str_pad($index + 1, 3, '0', STR_PAD_LEFT);
            // Kiểm tra mã khoa đã tồn tại chưa (phòng trường hợp trùng lặp logic tạo mã)
            if (!Khoa::where('ma_khoa', $maKhoa)->exists()) {
                $khoas[] = Khoa::create([
                    'ma_khoa' => $maKhoa,
                    'ten_khoa' => $name,
                ]);
            }
        }
        // Đảm bảo có đủ $minRecords Khoa (nếu danh sách tên ngắn hơn)
        while (count($khoas) < $minRecords) {
            $index = count($khoas);
            $maKhoa = 'KHOA' . str_pad($index + 1, 3, '0', STR_PAD_LEFT);
            if (!Khoa::where('ma_khoa', $maKhoa)->exists()) {
                $khoas[] = Khoa::create([
                    'ma_khoa' => $maKhoa,
                    'ten_khoa' => 'Khoa Bổ Sung ' . ($index + 1),
                ]);
            } else {
                break; // Thoát nếu không thể tạo mã unique nữa
            }
        }
        $this->command->info("Đã seed " . count($khoas) . " Khoa.");

        // --- 2. Seed PhongBan ---
        $phongBans = [];
        foreach ($phongBanNames as $index => $name) {
            $maPhongBan = 'PB' . str_pad($index + 1, 3, '0', STR_PAD_LEFT);
            if (!PhongBan::where('ma_phong_ban', $maPhongBan)->exists()) {
                $phongBans[] = PhongBan::create([
                    'ma_phong_ban' => $maPhongBan,
                    'ten_phong_ban' => $name,
                    'mo_ta' => $faker->paragraph(2),
                    'email_lien_he' => Str::slug($name, '') . '@huace.edu.vn', // Email ví dụ
                    'so_dien_thoai_lien_he' => $faker->numerify('024#######'), // SĐT bàn ví dụ
                ]);
            }
        }
        while (count($phongBans) < $minRecords) {
            $index = count($phongBans);
            $maPhongBan = 'PB' . str_pad($index + 1, 3, '0', STR_PAD_LEFT);
            if (!PhongBan::where('ma_phong_ban', $maPhongBan)->exists()) {
                $phongBans[] = PhongBan::create([
                    'ma_phong_ban' => $maPhongBan,
                    'ten_phong_ban' => 'Phòng Bổ Sung ' . ($index + 1),
                    'mo_ta' => $faker->paragraph(2),
                    'email_lien_he' => 'pbs' . $index . '@huace.edu.vn',
                    'so_dien_thoai_lien_he' => $faker->numerify('024#######'),
                ]);
            } else {
                break;
            }
        }
        $this->command->info("Đã seed " . count($phongBans) . " Phòng Ban.");

        // --- 3. Seed Nganh ---
        $nganhs = [];
        if (!empty($khoas)) {
            $nganhIndex = 1;
            foreach ($khoas as $khoa) {
                // Lấy danh sách ngành của khoa hiện tại từ $nganhNames
                $currentNganhList = $nganhNames[$khoa->ten_khoa] ?? [];

                if (empty($currentNganhList) && $khoa->ten_khoa === 'Công nghệ Thông tin') { // Ví dụ fallback cho CNTT
                    $currentNganhList = $nganhNames['Công nghệ Thông tin'];
                } elseif (empty($currentNganhList)) {
                    $currentNganhList = ['Ngành Chung ' . $khoa->ma_khoa]; // Ngành mặc định nếu khoa không có trong list
                }

                foreach ($currentNganhList as $tenNganh) {
                    if (count($nganhs) >= $minRecords * 2) break; // Giới hạn số ngành để tránh quá nhiều
                    $maNganh = 'NGANH' . str_pad($nganhIndex++, 4, '0', STR_PAD_LEFT);
                    if (!Nganh::where('ma_nganh', $maNganh)->exists()) {
                        $nganhs[] = Nganh::create([
                            'ma_nganh' => $maNganh,
                            'ten_nganh' => $tenNganh,
                            'khoa_id' => $khoa->id,
                        ]);
                    }
                }
            }

            // Đảm bảo có đủ $minRecords Ngành
            $khoaIds = collect($khoas)->pluck('id')->toArray();
            while (count($nganhs) < $minRecords && !empty($khoaIds)) {
                $maNganh = 'NGANH' . str_pad($nganhIndex++, 4, '0', STR_PAD_LEFT);
                if (!Nganh::where('ma_nganh', $maNganh)->exists()) {
                    $nganhs[] = Nganh::create([
                        'ma_nganh' => $maNganh,
                        'ten_nganh' => 'Ngành Bổ Sung ' . $nganhIndex,
                        'khoa_id' => $faker->randomElement($khoaIds),
                    ]);
                } else {
                    break; // Tránh lặp vô hạn nếu không tạo được mã unique
                }
            }
            $this->command->info("Đã seed " . count($nganhs) . " Ngành.");
        } else {
            $this->command->warn("Không có Khoa nào để tạo Ngành.");
        }


        // --- 4. Seed LopHoc ---
        $lopHocs = [];
        if (!empty($nganhs)) {
            $lopIndex = 1;
            foreach ($nganhs as $nganh) {
                if (count($lopHocs) >= $minRecords * 3) break; // Giới hạn số lớp

                // Tạo 1-3 lớp cho mỗi ngành
                $soLopChoNganh = $faker->numberBetween(1, 3);
                for ($i = 0; $i < $soLopChoNganh; $i++) {
                    $year = $faker->numberBetween(2020, 2024);
                    $khoaNganh = $year % 100; // Lấy 2 số cuối của năm làm khóa
                    // Tạo mã lớp dựa trên năm và mã ngành (ví dụ: D22CNTT01)
                    // Tạo mã ngành từ chữ cái đầu của tên ngành
                    $words = explode(' ', Str::squish($nganh->ten_nganh)); // Tách tên ngành thành các từ, loại bỏ khoảng trắng thừa
                    $nganhCode = '';
                    foreach ($words as $word) {
                        // Lấy chữ cái đầu tiên của từ (đảm bảo xử lý unicode đúng)
                        $firstLetter = mb_substr($word, 0, 1, 'UTF-8');
                        if (!empty($firstLetter)) {
                            $nganhCode .= $firstLetter;
                        }
                    }
                    $nganhCode = strtoupper($nganhCode);

// Fallback nếu không tạo được mã (ví dụ tên ngành chỉ có 1 ký tự đặc biệt)
// Hoặc nếu mã quá ngắn/dài, có thể dùng slug làm fallback
                    if (empty($nganhCode) || Str::length($nganhCode) < 2) {
                        // Lấy 4 chữ cái đầu của slug làm fallback
                        $nganhCode = strtoupper(substr(Str::slug($nganh->ten_nganh, ''), 0, 4));
                    }
// Giới hạn độ dài mã ngành nếu cần (ví dụ tối đa 5 ký tự)
                    $nganhCode = substr($nganhCode, 0, 5);
                    if (empty($nganhCode)) $nganhCode = strtoupper(substr(Str::slug($nganh->ten_nganh, ''), 0, 4)); // Fallback

                    $maLop = 'D' . $khoaNganh . $nganhCode . str_pad($i + 1, 2, '0', STR_PAD_LEFT);
                    $tenLop = 'Đại học ' . $nganh->ten_nganh . ' ' . str_pad($i + 1, 2, '0', STR_PAD_LEFT) . ' - K' . $khoaNganh;

                    if (!LopHoc::where('ma_lop', $maLop)->exists()) {
                        $lopHocs[] = LopHoc::create([
                            'ma_lop' => $maLop,
                            'ten_lop' => $tenLop,
                            'nien_khoa' => $year . ' - ' . ($year + 4),
                            'nganh_id' => $nganh->id,
                        ]);
                    }
                    $lopIndex++;
                }
            }
            // Đảm bảo có đủ $minRecords Lớp
            $nganhIds = collect($nganhs)->pluck('id')->toArray();
            while (count($lopHocs) < $minRecords && !empty($nganhIds)) {
                $year = $faker->numberBetween(2020, 2024);
                $khoaNganh = $year % 100;
                $maLop = 'LOPBS' . str_pad($lopIndex++, 3, '0', STR_PAD_LEFT);
                if (!LopHoc::where('ma_lop', $maLop)->exists()) {
                    $lopHocs[] = LopHoc::create([
                        'ma_lop' => $maLop,
                        'ten_lop' => 'Lớp Bổ Sung ' . $lopIndex . ' K' . $khoaNganh,
                        'nien_khoa' => $year . ' - ' . ($year + 4),
                        'nganh_id' => $faker->randomElement($nganhIds),
                    ]);
                } else {
                    break;
                }
            }

            $this->command->info("Đã seed " . count($lopHocs) . " Lớp Học.");
        } else {
            $this->command->warn("Không có Ngành nào để tạo Lớp Học.");
        }

        // --- 5. Seed NguoiDung ---
        $nguoiDungs = [];
        $hashedPassword = bcrypt('password123');

        // Tạo tài khoản Sinh Viên Test cụ thể
        $svTestUser = NguoiDung::create([
            'ma_dang_nhap' => 'svtest',
            'mat_khau' => $hashedPassword,
            'ho_ten' => $faker->lastName . ' Văn Sinh Viên Test',
            'email' => 'sinhvientest@gmail.com',
            'so_dien_thoai' => $faker->phoneNumber,
            'dia_chi' => $faker->address,
            'anh_dai_dien' => $userAvatarUrl, // Ảnh cố định
            'loai_tai_khoan' => 'sinh_vien',
            'trang_thai' => true,
        ]);
        $nguoiDungs[] = $svTestUser;
        $this->command->info("Đã seed tài khoản Sinh Viên Test.");

        // Tạo tài khoản Cán Bộ Test cụ thể
        $cbTestUser = NguoiDung::create([
            'ma_dang_nhap' => 'cbtest',
            'mat_khau' => $hashedPassword,
            'ho_ten' => $faker->lastName . ' Thị Cán Bộ Test',
            'email' => 'canbotest@gmail.com',
            'so_dien_thoai' => $faker->phoneNumber,
            'dia_chi' => $faker->address,
            'anh_dai_dien' => $userAvatarUrl, // Ảnh cố định
            'loai_tai_khoan' => 'can_bo_phong_ban',
            'trang_thai' => true,
        ]);
        $nguoiDungs[] = $cbTestUser;
        $this->command->info("Đã seed tài khoản Cán Bộ Test.");

        // Tạo thêm các Sinh Viên khác (đảm bảo tổng cộng >= minRecords users)
        $neededUsers = $minRecords - count($nguoiDungs);
        $neededStudents = max(0, ceil($neededUsers / 2));
        for ($i = 1; $i <= $neededStudents; $i++) {
            $email = 'sinhvientest_' . $i . '@gmail.com';
            if (!NguoiDung::where('email', $email)->exists()) {
                $nguoiDungs[] = NguoiDung::create([
                    'ma_dang_nhap' => 'svtest_' . $i,
                    'mat_khau' => $hashedPassword,
                    'ho_ten' => $faker->name, // Tên ngẫu nhiên tiếng Việt
                    'email' => $email,
                    'so_dien_thoai' => $faker->phoneNumber,
                    'dia_chi' => $faker->address,
                    'anh_dai_dien' => $userAvatarUrl, // Ảnh cố định
                    'loai_tai_khoan' => 'sinh_vien',
                    'trang_thai' => $faker->boolean(90),
                ]);
            }
        }

        // Tạo thêm các Cán Bộ khác
        $neededStaff = max(0, $minRecords - count($nguoiDungs));
        for ($i = 1; $i <= $neededStaff; $i++) {
            $email = 'canbotest_' . $i . '@gmail.com';
            if (!NguoiDung::where('email', $email)->exists()) {
                $nguoiDungs[] = NguoiDung::create([
                    'ma_dang_nhap' => 'cbtest_' . $i,
                    'mat_khau' => $hashedPassword,
                    'ho_ten' => $faker->name, // Tên ngẫu nhiên tiếng Việt
                    'email' => $email,
                    'so_dien_thoai' => $faker->phoneNumber,
                    'dia_chi' => $faker->address,
                    'anh_dai_dien' => $userAvatarUrl, // Ảnh cố định
                    'loai_tai_khoan' => 'can_bo_phong_ban',
                    'trang_thai' => $faker->boolean(95),
                ]);
            }
        }
        $this->command->info("Đã seed tổng cộng " . count($nguoiDungs) . " Người Dùng.");

        // Lấy lại danh sách người dùng sau khi đã tạo đủ
        $allNguoiDung = NguoiDung::all();
        $sinhVienUsers = $allNguoiDung->where('loai_tai_khoan', 'sinh_vien');
        $canBoUsers = $allNguoiDung->where('loai_tai_khoan', 'can_bo_phong_ban');

        // --- 6. Seed SinhVien ---
        $sinhViens = [];
        if ($sinhVienUsers->isNotEmpty() && !empty($lopHocs)) {
            $svIndex = 1;
            foreach ($sinhVienUsers as $svUser) {
                if (!SinhVien::where('nguoi_dung_id', $svUser->id)->exists()) {
                    $maSV = 'SV' . str_pad($svIndex++, 7, '0', STR_PAD_LEFT);
                    $lopHocRandom = $faker->randomElement($lopHocs);
                    $sinhViens[] = SinhVien::create([
                        'nguoi_dung_id' => $svUser->id,
                        'ma_sinh_vien' => $maSV,
                        'lop_hoc_id' => $lopHocRandom->id,
                    ]);
                }
            }
            // Đảm bảo đủ minRecords
            while (count($sinhViens) < $minRecords && $sinhVienUsers->count() > count($sinhViens) && !empty($lopHocs)) {
                // Tìm user sinh viên chưa có trong bảng SinhVien
                $unusedSvUser = $sinhVienUsers->first(function ($user) {
                    return !SinhVien::where('nguoi_dung_id', $user->id)->exists();
                });
                if ($unusedSvUser) {
                    $maSV = 'SV' . str_pad($svIndex++, 7, '0', STR_PAD_LEFT);
                    $lopHocRandom = $faker->randomElement($lopHocs);
                    $sinhViens[] = SinhVien::create([
                        'nguoi_dung_id' => $unusedSvUser->id,
                        'ma_sinh_vien' => $maSV,
                        'lop_hoc_id' => $lopHocRandom->id,
                    ]);
                } else {
                    break; // Không còn user sinh viên nào chưa được gán
                }
            }
            $this->command->info("Đã seed " . count($sinhViens) . " Sinh Viên.");
        } else {
            $this->command->warn("Không có đủ Người dùng Sinh Viên hoặc Lớp Học để tạo Sinh Viên.");
        }

        // --- 7. Seed CanBoPhongBan ---
        $canBoPhongBans = [];
        if ($canBoUsers->isNotEmpty() && !empty($phongBans)) {
            $cbIndex = 1;
            foreach ($canBoUsers as $cbUser) {
                if (!CanBoPhongBan::where('nguoi_dung_id', $cbUser->id)->exists()) {
                    $maCB = 'CB' . str_pad($cbIndex++, 5, '0', STR_PAD_LEFT);
                    $canBoPhongBans[] = CanBoPhongBan::create([
                        'nguoi_dung_id' => $cbUser->id,
                        'ma_can_bo' => $maCB,
                        'phong_ban_id' => $faker->randomElement($phongBans)->id,
                        'vai_tro_nhan_vien' => $faker->jobTitle,
                        'la_dau_moi_lien_lac' => $faker->boolean(20),
                    ]);
                }
            }
            // Đảm bảo đủ minRecords
            while (count($canBoPhongBans) < $minRecords && $canBoUsers->count() > count($canBoPhongBans) && !empty($phongBans)) {
                $unusedCbUser = $canBoUsers->first(function ($user) {
                    return !CanBoPhongBan::where('nguoi_dung_id', $user->id)->exists();
                });
                if ($unusedCbUser) {
                    $maCB = 'CB' . str_pad($cbIndex++, 5, '0', STR_PAD_LEFT);
                    $canBoPhongBans[] = CanBoPhongBan::create([
                        'nguoi_dung_id' => $unusedCbUser->id,
                        'ma_can_bo' => $maCB,
                        'phong_ban_id' => $faker->randomElement($phongBans)->id,
                        'vai_tro_nhan_vien' => $faker->jobTitle,
                        'la_dau_moi_lien_lac' => $faker->boolean(20),
                    ]);
                } else {
                    break;
                }
            }
            $this->command->info("Đã seed " . count($canBoPhongBans) . " Cán Bộ Phòng Ban.");
        } else {
            $this->command->warn("Không có đủ Người dùng Cán Bộ hoặc Phòng Ban để tạo Cán Bộ Phòng Ban.");
        }

        // --- 8. Seed Nhom ---
        $nhoms = [];
        if ($allNguoiDung->count() > 0) {
            $nhomIndex = 1;
            for ($i = 0; $i < $minRecords; $i++) {
                $tenNhom = 'Nhóm Thảo Luận ' . $nhomIndex++;
                // Có thể tạo tên nhóm theo Khoa/Lớp nếu muốn phức tạp hơn
                // Ví dụ: $tenNhom = $faker->randomElement($lopHocs)->ten_lop . ' - Nhóm học tập';
                $nhoms[] = Nhom::create([
                    'ten_nhom' => $tenNhom,
                    'mo_ta' => $faker->sentence,
                    'anh_dai_dien_nhom' => $groupAvatarUrl, // Ảnh cố định
                    'nguoi_tao_id' => $faker->randomElement($allNguoiDung)->id,
                    'loai_nhom' => $faker->randomElement(['cong_khai', 'rieng_tu']),
                ]);
            }
            $this->command->info("Đã seed " . count($nhoms) . " Nhóm.");
        } else {
            $this->command->warn("Không có Người dùng để tạo Nhóm.");
        }


        // --- 9. Seed ThanhVienNhom ---
        $thanhVienNhomsCount = 0;
        if (!empty($nhoms) && $allNguoiDung->count() > 1) { // Cần ít nhất 2 người dùng để thêm thành viên khác người tạo
            foreach ($nhoms as $nhom) {
                // Thêm người tạo làm quản trị viên (nếu chưa tồn tại)
                if (!ThanhVienNhom::where('nhom_id', $nhom->id)->where('nguoi_dung_id', $nhom->nguoi_tao_id)->exists()) {
                    ThanhVienNhom::create([
                        'nhom_id' => $nhom->id,
                        'nguoi_dung_id' => $nhom->nguoi_tao_id,
                        'vai_tro_trong_nhom' => 'quan_tri_vien',
                    ]);
                    $thanhVienNhomsCount++;
                }


                // Thêm các thành viên ngẫu nhiên khác
                $membersToAdd = $faker->numberBetween(4, min(15, $allNguoiDung->count() - 1)); // Thêm 4 đến 15 hoặc số user còn lại
                $potentialMembers = $allNguoiDung->where('id', '!=', $nhom->nguoi_tao_id)->pluck('id')->toArray();

                if (!empty($potentialMembers)) {
                    $randomMemberIds = $faker->randomElements(
                        $potentialMembers,
                        min($membersToAdd, count($potentialMembers)),
                        false // Không trùng lặp
                    );

                    foreach ($randomMemberIds as $memberId) {
                        // Kiểm tra xem thành viên đã ở trong nhóm chưa
                        if (!ThanhVienNhom::where('nhom_id', $nhom->id)->where('nguoi_dung_id', $memberId)->exists()) {
                            ThanhVienNhom::create([
                                'nhom_id' => $nhom->id,
                                'nguoi_dung_id' => $memberId,
                                'vai_tro_trong_nhom' => $faker->randomElement(['thanh_vien', 'moderator', 'thanh_vien']),
                            ]);
                            $thanhVienNhomsCount++;
                        }
                    }
                }
            }
            $this->command->info("Đã seed " . $thanhVienNhomsCount . " Thành Viên Nhóm.");
        } else {
            $this->command->warn("Không có đủ Nhóm hoặc Người dùng để tạo Thành Viên Nhóm.");
        }

        $this->command->info('Hoàn tất seeding HauChatSeeder!');
    }
}
