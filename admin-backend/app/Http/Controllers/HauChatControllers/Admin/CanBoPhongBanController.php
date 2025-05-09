<?php

namespace App\Http\Controllers\HauChatControllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HauChatModels\CanBoPhongBan;
use App\Models\HauChatModels\NguoiDung;
use App\Models\HauChatModels\PhongBan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class CanBoPhongBanController extends Controller
{
    /**
     * Display a listing of the departmental staff.
     */
    public function index(Request $request)
    {
        // Get all departments for the filter dropdown
        $danhSachPhongBan = PhongBan::orderBy('ten_phong_ban')->get();

        // Get selected department ID from request or default to first department
        $phongBanId = $request->phong_ban_id ?? ($danhSachPhongBan->first()->id ?? null);

        // Get staff members based on selected department
        $danhSachCanBo = [];
        $selectedPhongBan = null;

        if ($phongBanId) {
            $selectedPhongBan = PhongBan::find($phongBanId);

            if ($selectedPhongBan) {
                $danhSachCanBo = CanBoPhongBan::with(['nguoiDung', 'phongBan'])
                    ->where('phong_ban_id', $phongBanId)
                    ->get();
            }
        }

        return view('admin.modules.canbo.index', [
            'danhSachPhongBan' => $danhSachPhongBan,
            'danhSachCanBo' => $danhSachCanBo,
            'selectedPhongBan' => $selectedPhongBan,
            'phongBanId' => $phongBanId,
        ]);
    }

    /**
     * Show the form for creating a new staff member.
     */
    public function create(Request $request)
    {
        $danhSachPhongBan = PhongBan::orderBy('ten_phong_ban')->get();
        $phongBanId = $request->phong_ban_id ?? null;

        return view('admin.modules.canbo.createOrEdit', [
            'isEdit' => false,
            'title' => 'Thêm mới cán bộ phòng ban',
            'danhSachPhongBan' => $danhSachPhongBan,
            'selectedPhongBanId' => $phongBanId,
        ]);
    }

    /**
     * Store a newly created staff member in storage.
     */
    public function store(Request $request)
    {
        try {
            // Validate input
            $validated = $request->validate([
                'ma_dang_nhap' => ['required', 'string', 'max:100', 'unique:nguoi_dung,ma_dang_nhap'],
                'mat_khau' => ['required', 'string', 'min:6'],
                'ho_ten' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', 'unique:nguoi_dung,email'],
                'so_dien_thoai' => ['nullable', 'string', 'max:20'],
                'dia_chi' => ['nullable', 'string', 'max:500'],
                'anh_dai_dien' => ['nullable', 'string', 'max:500'],
                'ma_can_bo' => ['required', 'string', 'max:50', 'unique:can_bo_phong_ban,ma_can_bo'],
                'phong_ban_id' => ['required', 'exists:phong_ban,id'],
                'vai_tro_nhan_vien' => ['nullable', 'string', 'max:100'],
                'la_dau_moi_lien_lac' => ['nullable', 'boolean'],
            ]);

            // Start transaction
            DB::beginTransaction();

            // Create nguoi dung record
            $nguoiDung = NguoiDung::create([
                'ma_dang_nhap' => $validated['ma_dang_nhap'],
                'mat_khau' => Hash::make($validated['mat_khau']),
                'ho_ten' => $validated['ho_ten'],
                'email' => $validated['email'],
                'so_dien_thoai' => $validated['so_dien_thoai'] ?? null,
                'dia_chi' => $validated['dia_chi'] ?? null,
                'anh_dai_dien' => $validated['anh_dai_dien'] ?? null,
                'loai_tai_khoan' => 'can_bo_phong_ban', // Set account type as department staff
                'trang_thai' => true, // Active by default
            ]);

            // Create can bo phong ban record
            $canBo = CanBoPhongBan::create([
                'nguoi_dung_id' => $nguoiDung->id,
                'ma_can_bo' => $validated['ma_can_bo'],
                'phong_ban_id' => $validated['phong_ban_id'],
                'vai_tro_nhan_vien' => $validated['vai_tro_nhan_vien'] ?? null,
                'la_dau_moi_lien_lac' => $validated['la_dau_moi_lien_lac'] ?? false,
            ]);

            DB::commit();

            return redirect()
                ->route('admin.can-bo-phong-ban.index', ['phong_ban_id' => $validated['phong_ban_id']])
                ->with('success', 'Thêm mới cán bộ phòng ban thành công!');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error adding staff member: ' . $e->getMessage());

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified staff member.
     */
    public function show(string $id)
    {
        $canBo = CanBoPhongBan::with(['nguoiDung', 'phongBan'])->findOrFail($id);

        return view('admin.modules.canbo.show', [
            'canBo' => $canBo,
        ]);
    }

    /**
     * Show the form for editing the specified staff member.
     */
    public function edit(string $id)
    {
        $canBo = CanBoPhongBan::with('nguoiDung')->findOrFail($id);
        $danhSachPhongBan = PhongBan::orderBy('ten_phong_ban')->get();

        return view('admin.modules.canbo.createOrEdit', [
            'isEdit' => true,
            'title' => 'Cập nhật thông tin cán bộ phòng ban',
            'canBo' => $canBo,
            'danhSachPhongBan' => $danhSachPhongBan,
            'selectedPhongBanId' => $canBo->phong_ban_id,
        ]);
    }

    /**
     * Update the specified staff member in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $canBo = CanBoPhongBan::with('nguoiDung')->findOrFail($id);
            $nguoiDung = $canBo->nguoiDung;

            // Validate input
            $validated = $request->validate([
                'ma_dang_nhap' => [
                    'required', 'string', 'max:100',
                    Rule::unique('nguoi_dung', 'ma_dang_nhap')->ignore($nguoiDung->id)
                ],
                'mat_khau' => ['nullable', 'string', 'min:6'],
                'ho_ten' => ['required', 'string', 'max:255'],
                'email' => [
                    'required', 'email', 'max:255',
                    Rule::unique('nguoi_dung', 'email')->ignore($nguoiDung->id)
                ],
                'so_dien_thoai' => ['nullable', 'string', 'max:20'],
                'dia_chi' => ['nullable', 'string', 'max:500'],
                'anh_dai_dien' => ['nullable', 'string', 'max:500'],
                'ma_can_bo' => [
                    'required', 'string', 'max:50',
                    Rule::unique('can_bo_phong_ban', 'ma_can_bo')->ignore($canBo->id)
                ],
                'phong_ban_id' => ['required', 'exists:phong_ban,id'],
                'vai_tro_nhan_vien' => ['nullable', 'string', 'max:100'],
                'la_dau_moi_lien_lac' => ['nullable', 'boolean'],
                'trang_thai' => ['required', 'boolean'],
            ]);

            // Start transaction
            DB::beginTransaction();

            // Update nguoi dung record
            $nguoiDung->ma_dang_nhap = $validated['ma_dang_nhap'];
            if (!empty($validated['mat_khau'])) {
                $nguoiDung->mat_khau = Hash::make($validated['mat_khau']);
            }
            $nguoiDung->ho_ten = $validated['ho_ten'];
            $nguoiDung->email = $validated['email'];
            $nguoiDung->so_dien_thoai = $validated['so_dien_thoai'] ?? null;
            $nguoiDung->dia_chi = $validated['dia_chi'] ?? null;
            $nguoiDung->anh_dai_dien = $validated['anh_dai_dien'] ?? null;
            $nguoiDung->trang_thai = $validated['trang_thai'];
            $nguoiDung->save();

            // Update can bo phong ban record
            $canBo->ma_can_bo = $validated['ma_can_bo'];
            $canBo->phong_ban_id = $validated['phong_ban_id'];
            $canBo->vai_tro_nhan_vien = $validated['vai_tro_nhan_vien'] ?? null;
            $canBo->la_dau_moi_lien_lac = $validated['la_dau_moi_lien_lac'] ?? false;
            $canBo->save();

            DB::commit();

            return redirect()
                ->route('admin.can-bo-phong-ban.index', ['phong_ban_id' => $validated['phong_ban_id']])
                ->with('success', 'Cập nhật thông tin cán bộ phòng ban thành công!');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating staff member: ' . $e->getMessage());

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified staff member from storage.
     */
    public function destroy(string $id)
    {
        try {
            $canBo = CanBoPhongBan::findOrFail($id);
            $phongBanId = $canBo->phong_ban_id;
            $nguoiDungId = $canBo->nguoi_dung_id;

            // Start transaction
            DB::beginTransaction();

            // Delete can bo phong ban record
            $canBo->delete();

            // Delete nguoi dung record
            NguoiDung::where('id', $nguoiDungId)->delete();

            DB::commit();

            return redirect()
                ->route('admin.can-bo-phong-ban.index', ['phong_ban_id' => $phongBanId])
                ->with('success', 'Xóa cán bộ phòng ban thành công!');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error deleting staff member: ' . $e->getMessage());

            return redirect()
                ->back()
                ->with('error', 'Có lỗi xảy ra khi xóa cán bộ phòng ban: ' . $e->getMessage());
        }
    }
}
