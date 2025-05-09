<?php

namespace App\Http\Controllers\HauChatControllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HauChatModels\Nhom;
use App\Models\HauChatModels\NguoiDung;
use App\Models\HauChatModels\ThanhVienNhom;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class NhomController extends Controller
{
    /**
     * Hiển thị danh sách nhóm
     */
    public function index()
    {
        try {
            $danhSachNhom = Nhom::with('nguoiTao')->orderBy('ngay_tao', 'desc')->get();

            return view('admin.modules.nhom.index', compact('danhSachNhom'));
        } catch (\Exception $e) {
            Log::error('Lỗi hiển thị danh sách nhóm: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Hiển thị form tạo nhóm mới
     */
    public function create()
    {
        try {
            $danhSachNguoiDung = NguoiDung::orderBy('ho_ten')->get();
            $isEdit = false;
            $title = 'Thêm nhóm mới';
//            dd($danhSachNguoiDung);
            return view('admin.modules.nhom.createOrEdit', compact('danhSachNguoiDung', 'isEdit', 'title'));
        } catch (\Exception $e) {
            Log::error('Lỗi hiển thị form tạo nhóm: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Lưu nhóm mới vào database
     */
    public function store(Request $request)
    {
        $request->validate([
            'ten_nhom' => 'required|string|max:255',
            'mo_ta' => 'nullable|string',
            'anh_dai_dien_nhom' => 'nullable|string|max:255',
            'nguoi_tao_id' => 'required|exists:nguoi_dung,id',
            'loai_nhom' => 'required|in:cong_khai,rieng_tu',
            'thanh_vien' => 'array',
            'thanh_vien.*' => 'exists:nguoi_dung,id',
            'vai_tro' => 'array',
            'vai_tro.*' => 'in:thanh_vien,quan_tri_vien,moderator',
        ]);

        try {
            // Bắt đầu transaction để đảm bảo tính toàn vẹn dữ liệu
            DB::beginTransaction();

            // Tạo nhóm mới
            $nhom = Nhom::create([
                'ten_nhom' => $request->ten_nhom,
                'mo_ta' => $request->mo_ta,
                'anh_dai_dien_nhom' => $request->anh_dai_dien_nhom,
                'nguoi_tao_id' => $request->nguoi_tao_id,
                'loai_nhom' => $request->loai_nhom,
            ]);

            // Thêm người tạo vào nhóm với vai trò quan_tri_vien
            ThanhVienNhom::create([
                'nhom_id' => $nhom->id,
                'nguoi_dung_id' => $request->nguoi_tao_id,
                'vai_tro_trong_nhom' => 'quan_tri_vien',
                'ngay_tham_gia' => now()
            ]);

            // Thêm các thành viên khác nếu có
            if ($request->has('thanh_vien') && is_array($request->thanh_vien)) {
                foreach ($request->thanh_vien as $index => $memberId) {
                    // Bỏ qua nếu thành viên này là người tạo nhóm (đã thêm ở trên)
                    if ($memberId == $request->nguoi_tao_id) {
                        continue;
                    }

                    // Lấy vai trò của thành viên, mặc định là 'thanh_vien'
                    $vaiTro = isset($request->vai_tro[$index]) ? $request->vai_tro[$index] : 'thanh_vien';

                    ThanhVienNhom::create([
                        'nhom_id' => $nhom->id,
                        'nguoi_dung_id' => $memberId,
                        'vai_tro_trong_nhom' => $vaiTro,
                        'ngay_tham_gia' => now()
                    ]);
                }
            }

            // Commit transaction
            DB::commit();

            return redirect()->route('admin.nhom.index')->with('success', 'Tạo nhóm thành công!');
        } catch (\Exception $e) {
            // Rollback transaction nếu có lỗi
            DB::rollBack();
            Log::error('Lỗi tạo nhóm: ' . $e->getMessage());
            return redirect()->back()->withInput()->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Hiển thị thông tin chi tiết nhóm
     */
    public function show(string $id)
    {
        try {
            $nhom = Nhom::with(['nguoiTao', 'danhSachThanhVienNhom.nguoiDung'])->findOrFail($id);

            return view('admin.modules.nhom.show', compact('nhom'));
        } catch (\Exception $e) {
            Log::error('Lỗi hiển thị chi tiết nhóm: ' . $e->getMessage());
            return redirect()->route('admin.nhom.index')->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Hiển thị form chỉnh sửa nhóm
     */
    public function edit(string $id)
    {
        try {
            $nhom = Nhom::findOrFail($id);
            $danhSachNguoiDung = NguoiDung::orderBy('ho_ten')->get();

            // Lấy danh sách thành viên hiện tại của nhóm
            $thanhVienHienTai = ThanhVienNhom::where('nhom_id', $id)->get();

            $isEdit = true;
            $title = 'Chỉnh sửa nhóm: ' . $nhom->ten_nhom;

            return view('admin.modules.nhom.createOrEdit', compact('nhom', 'danhSachNguoiDung', 'thanhVienHienTai', 'isEdit', 'title'));
        } catch (\Exception $e) {
            Log::error('Lỗi hiển thị form chỉnh sửa nhóm: ' . $e->getMessage());
            return redirect()->route('admin.nhom.index')->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Cập nhật thông tin nhóm vào database
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'ten_nhom' => 'required|string|max:255',
            'mo_ta' => 'nullable|string',
            'anh_dai_dien_nhom' => 'nullable|string|max:255',
            'nguoi_tao_id' => 'required|exists:nguoi_dung,id',
            'loai_nhom' => 'required|in:cong_khai,rieng_tu',
            'thanh_vien' => 'array',
            'thanh_vien.*' => 'exists:nguoi_dung,id',
            'vai_tro' => 'array',
            'vai_tro.*' => 'in:thanh_vien,quan_tri_vien,moderator',
        ]);

        try {
            // Bắt đầu transaction
            DB::beginTransaction();

            $nhom = Nhom::findOrFail($id);

            // Kiểm tra xem người tạo nhóm có thay đổi không
            $nguoiTaoIdChanged = $nhom->nguoi_tao_id != $request->nguoi_tao_id;

            // Cập nhật thông tin nhóm
            $nhom->update([
                'ten_nhom' => $request->ten_nhom,
                'mo_ta' => $request->mo_ta,
                'anh_dai_dien_nhom' => $request->anh_dai_dien_nhom,
                'nguoi_tao_id' => $request->nguoi_tao_id,
                'loai_nhom' => $request->loai_nhom,
            ]);

            // Xóa tất cả thành viên hiện tại
            ThanhVienNhom::where('nhom_id', $id)->delete();

            // Thêm lại người tạo nhóm với vai trò quan_tri_vien
            ThanhVienNhom::create([
                'nhom_id' => $nhom->id,
                'nguoi_dung_id' => $request->nguoi_tao_id,
                'vai_tro_trong_nhom' => 'quan_tri_vien',
                'ngay_tham_gia' => $nguoiTaoIdChanged ? now() : $nhom->ngay_tao
            ]);

            // Thêm lại các thành viên khác từ form
            if ($request->has('thanh_vien') && is_array($request->thanh_vien)) {
                foreach ($request->thanh_vien as $index => $memberId) {
                    // Bỏ qua nếu thành viên này là người tạo nhóm (đã thêm ở trên)
                    if ($memberId == $request->nguoi_tao_id) {
                        continue;
                    }

                    // Lấy vai trò của thành viên, mặc định là 'thanh_vien'
                    $vaiTro = isset($request->vai_tro[$index]) ? $request->vai_tro[$index] : 'thanh_vien';

                    ThanhVienNhom::create([
                        'nhom_id' => $nhom->id,
                        'nguoi_dung_id' => $memberId,
                        'vai_tro_trong_nhom' => $vaiTro,
                        'ngay_tham_gia' => now()
                    ]);
                }
            }

            // Commit transaction
            DB::commit();

            return redirect()->route('admin.nhom.show', $nhom->id)->with('success', 'Cập nhật nhóm thành công!');
        } catch (\Exception $e) {
            // Rollback transaction nếu có lỗi
            DB::rollBack();
            Log::error('Lỗi cập nhật nhóm: ' . $e->getMessage());
            return redirect()->back()->withInput()->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Xóa nhóm khỏi database
     */
    public function destroy(string $id)
    {
        try {
            // Bắt đầu transaction
            DB::beginTransaction();

            $nhom = Nhom::findOrFail($id);

            // Xóa tất cả thành viên trong nhóm
            ThanhVienNhom::where('nhom_id', $id)->delete();

            // Xóa tất cả tin nhắn nhóm (nếu có)
            if (class_exists('App\Models\HauChatModels\TinNhanNhom')) {
                DB::table('tin_nhan_nhom')->where('nhom_id', $id)->delete();
            }

            // Xóa nhóm
            $nhom->delete();

            // Commit transaction
            DB::commit();

            return redirect()->route('admin.nhom.index')->with('success', 'Xóa nhóm thành công!');
        } catch (\Exception $e) {
            // Rollback transaction nếu có lỗi
            DB::rollBack();
            Log::error('Lỗi xóa nhóm: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }
}
