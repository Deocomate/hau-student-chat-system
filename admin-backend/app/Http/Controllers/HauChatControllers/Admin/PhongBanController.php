<?php

namespace App\Http\Controllers\HauChatControllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HauChatModels\PhongBan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class PhongBanController extends Controller
{
    /**
     * Display a listing of the departments.
     */
    public function index()
    {
        $danhSachPhongBan = PhongBan::orderBy('ma_phong_ban')->get();

        return view('admin.modules.phongban.index', [
            'danhSachPhongBan' => $danhSachPhongBan,
        ]);
    }

    /**
     * Show the form for creating a new department.
     */
    public function create()
    {
        return view('admin.modules.phongban.createOrEdit', [
            'isEdit' => false,
            'title' => 'Thêm mới phòng ban',
        ]);
    }

    /**
     * Store a newly created department in storage.
     */
    public function store(Request $request)
    {
        try {
            // Validate input
            $validated = $request->validate([
                'ma_phong_ban' => ['required', 'string', 'max:50', 'unique:phong_ban,ma_phong_ban'],
                'ten_phong_ban' => ['required', 'string', 'max:100'],
                'mo_ta' => ['nullable', 'string', 'max:500'],
                'email_lien_he' => ['nullable', 'email', 'max:100'],
                'so_dien_thoai_lien_he' => ['nullable', 'string', 'max:20'],
            ]);

            // Create department record
            PhongBan::create($validated);

            return redirect()
                ->route('admin.phong-ban.index')
                ->with('success', 'Thêm mới phòng ban thành công!');

        } catch (\Exception $e) {
            Log::error('Error adding department: ' . $e->getMessage());

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified department.
     */
    public function show(string $id)
    {
        $phongBan = PhongBan::findOrFail($id);

        return view('admin.modules.phongban.show', [
            'phongBan' => $phongBan,
        ]);
    }

    /**
     * Show the form for editing the specified department.
     */
    public function edit(string $id)
    {
        $phongBan = PhongBan::findOrFail($id);

        return view('admin.modules.phongban.createOrEdit', [
            'isEdit' => true,
            'title' => 'Cập nhật thông tin phòng ban',
            'phongBan' => $phongBan,
        ]);
    }

    /**
     * Update the specified department in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $phongBan = PhongBan::findOrFail($id);

            // Validate input
            $validated = $request->validate([
                'ma_phong_ban' => [
                    'required', 'string', 'max:50',
                    Rule::unique('phong_ban', 'ma_phong_ban')->ignore($phongBan->id)
                ],
                'ten_phong_ban' => ['required', 'string', 'max:100'],
                'mo_ta' => ['nullable', 'string', 'max:500'],
                'email_lien_he' => ['nullable', 'email', 'max:100'],
                'so_dien_thoai_lien_he' => ['nullable', 'string', 'max:20'],
            ]);

            // Update department record
            $phongBan->update($validated);

            return redirect()
                ->route('admin.phong-ban.index')
                ->with('success', 'Cập nhật thông tin phòng ban thành công!');

        } catch (\Exception $e) {
            Log::error('Error updating department: ' . $e->getMessage());

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified department from storage.
     */
    public function destroy(string $id)
    {
        try {
            $phongBan = PhongBan::findOrFail($id);

            // Check if the department has any staff members
            if ($phongBan->danhSachCanBoPhongBan->count() > 0) {
                return redirect()
                    ->back()
                    ->with('error', 'Không thể xóa phòng ban này vì có cán bộ thuộc phòng ban!');
            }

            // Delete department record
            $phongBan->delete();

            return redirect()
                ->route('admin.phong-ban.index')
                ->with('success', 'Xóa phòng ban thành công!');

        } catch (\Exception $e) {
            Log::error('Error deleting department: ' . $e->getMessage());

            return redirect()
                ->back()
                ->with('error', 'Có lỗi xảy ra khi xóa phòng ban: ' . $e->getMessage());
        }
    }
}
