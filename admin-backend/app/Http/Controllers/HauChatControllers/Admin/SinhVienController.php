<?php

namespace App\Http\Controllers\HauChatControllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HauChatModels\LopHoc;
use App\Models\HauChatModels\NguoiDung;
use App\Models\HauChatModels\SinhVien;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class SinhVienController extends Controller
{
    /**
     * Display a listing of the students with class filter.
     */
    public function index(Request $request)
    {
        // Get all classes for the dropdown
        $danhSachLopHoc = LopHoc::orderBy('ma_lop')->get();

        // Get selected class ID from request or default to first class
        $lopHocId = $request->lop_hoc_id ?? ($danhSachLopHoc->first()->id ?? null);

        // Get students based on selected class
        $danhSachSinhVien = [];
        $selectedLopHoc = null;

        if ($lopHocId) {
            $selectedLopHoc = LopHoc::find($lopHocId);

            if ($selectedLopHoc) {
                $danhSachSinhVien = SinhVien::with(['nguoiDung', 'lopHoc'])
                    ->where('lop_hoc_id', $lopHocId)
                    ->get();
            }
        }

        return view('admin.modules.sinhvien.index', [
            'danhSachLopHoc' => $danhSachLopHoc,
            'danhSachSinhVien' => $danhSachSinhVien,
            'selectedLopHoc' => $selectedLopHoc,
            'lopHocId' => $lopHocId,
        ]);
    }

    /**
     * Show the form for creating a new student.
     */
    public function create(Request $request)
    {
        $danhSachLopHoc = LopHoc::orderBy('ma_lop')->get();
        $lopHocId = $request->lop_hoc_id ?? null;

        return view('admin.modules.sinhvien.createOrEdit', [
            'isEdit' => false,
            'title' => 'Thêm mới sinh viên',
            'danhSachLopHoc' => $danhSachLopHoc,
            'selectedLopHocId' => $lopHocId,
        ]);
    }

    /**
     * Store a newly created student in storage.
     */
    public function store(Request $request)
    {
        try {
            // Validate input
            $validated = $request->validate([
                'ma_dang_nhap' => ['required', 'string', 'max:50', 'unique:nguoi_dung,ma_dang_nhap'],
                'mat_khau' => ['required', 'string', 'min:6'],
                'ho_ten' => ['required', 'string', 'max:100'],
                'email' => ['required', 'email', 'max:100', 'unique:nguoi_dung,email'],
                'so_dien_thoai' => ['nullable', 'string', 'max:20'],
                'dia_chi' => ['nullable', 'string', 'max:255'],
                'anh_dai_dien' => ['nullable', 'string', 'max:255'],
                'ma_sinh_vien' => ['required', 'string', 'max:20', 'unique:sinh_vien,ma_sinh_vien'],
                'lop_hoc_id' => ['required', 'exists:lop_hoc,id'],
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
                'loai_tai_khoan' => 'sinh_vien', // Set account type as student
                'trang_thai' => true, // Active by default
            ]);

            // Create sinh vien record
            $sinhVien = SinhVien::create([
                'nguoi_dung_id' => $nguoiDung->id,
                'ma_sinh_vien' => $validated['ma_sinh_vien'],
                'lop_hoc_id' => $validated['lop_hoc_id'],
            ]);

            DB::commit();

            return redirect()
                ->route('admin.sinh-vien.index', ['lop_hoc_id' => $validated['lop_hoc_id']])
                ->with('success', 'Thêm mới sinh viên thành công!');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error adding student: ' . $e->getMessage());

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    public function edit(string $id)
    {
        $sinhVien = SinhVien::with('nguoiDung')->findOrFail($id);
        $danhSachLopHoc = LopHoc::orderBy('ma_lop')->get();

        return view('admin.modules.sinhvien.createOrEdit', [
            'isEdit' => true,
            'title' => 'Cập nhật thông tin sinh viên',
            'sinhVien' => $sinhVien,
            'danhSachLopHoc' => $danhSachLopHoc,
            'selectedLopHocId' => $sinhVien->lop_hoc_id,
        ]);
    }

    /**
     * Update the specified student in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $sinhVien = SinhVien::with('nguoiDung')->findOrFail($id);
            $nguoiDung = $sinhVien->nguoiDung;

            // Validate input
            $validated = $request->validate([
                'ma_dang_nhap' => [
                    'required',
                    'string',
                    'max:50',
                    Rule::unique('nguoi_dung', 'ma_dang_nhap')->ignore($nguoiDung->id)
                ],
                'mat_khau' => ['nullable', 'string', 'min:6'],
                'ho_ten' => ['required', 'string', 'max:100'],
                'email' => [
                    'required',
                    'email',
                    'max:100',
                    Rule::unique('nguoi_dung', 'email')->ignore($nguoiDung->id)
                ],
                'so_dien_thoai' => ['nullable', 'string', 'max:20'],
                'dia_chi' => ['nullable', 'string', 'max:255'],
                'anh_dai_dien' => ['nullable', 'string', 'max:255'],
                'ma_sinh_vien' => [
                    'required',
                    'string',
                    'max:20',
                    Rule::unique('sinh_vien', 'ma_sinh_vien')->ignore($sinhVien->id)
                ],
                'lop_hoc_id' => ['required', 'exists:lop_hoc,id'],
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

            // Update sinh vien record
            $sinhVien->ma_sinh_vien = $validated['ma_sinh_vien'];
            $sinhVien->lop_hoc_id = $validated['lop_hoc_id'];
            $sinhVien->save();

            DB::commit();

            return redirect()
                ->route('admin.sinh-vien.index', ['lop_hoc_id' => $validated['lop_hoc_id']])
                ->with('success', 'Cập nhật thông tin sinh viên thành công!');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating student: ' . $e->getMessage());

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified student from storage.
     */
    public function destroy(string $id)
    {
        try {
            $sinhVien = SinhVien::findOrFail($id);
            $lopHocId = $sinhVien->lop_hoc_id;
            $nguoiDungId = $sinhVien->nguoi_dung_id;

            // Start transaction
            DB::beginTransaction();

            // Delete sinh vien record
            $sinhVien->delete();

            // Delete nguoi dung record
            NguoiDung::where('id', $nguoiDungId)->delete();

            DB::commit();

            return redirect()
                ->route('admin.sinh-vien.index', ['lop_hoc_id' => $lopHocId])
                ->with('success', 'Xóa sinh viên thành công!');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error deleting student: ' . $e->getMessage());

            return redirect()
                ->back()
                ->with('error', 'Có lỗi xảy ra khi xóa sinh viên: ' . $e->getMessage());
        }
    }
}
