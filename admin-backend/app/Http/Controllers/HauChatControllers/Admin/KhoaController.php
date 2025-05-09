<?php

namespace App\Http\Controllers\HauChatControllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HauChatModels\Khoa;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class KhoaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $danhSachKhoa = Khoa::orderBy('ngay_tao', 'desc')->get();
        return view('admin.modules.khoa.index', compact('danhSachKhoa'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('admin.modules.khoa.createOrEdit');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'ma_khoa' => 'required|string|max:50|unique:khoa,ma_khoa',
            'ten_khoa' => 'required|string|max:255',
        ], [
            'ma_khoa.required' => 'Mã khoa không được để trống.',
            'ma_khoa.unique' => 'Mã khoa đã tồn tại.',
            'ma_khoa.max' => 'Mã khoa không được vượt quá 50 ký tự.',
            'ten_khoa.required' => 'Tên khoa không được để trống.',
            'ten_khoa.max' => 'Tên khoa không được vượt quá 255 ký tự.',
        ]);

        try {
            Khoa::create($validated);
            return redirect()->route('admin.khoa.index')->with('success', 'Thêm khoa thành công!');
        } catch (\Exception $e) {
            Log::error('Lỗi khi thêm khoa: ' . $e->getMessage());
            return redirect()->back()->withInput()->withErrors(['error' => 'Có lỗi xảy ra, vui lòng thử lại.']);
        }
    }

    /**
     * Display the specified resource.
     * (Thường không cần thiết cho trang admin CRUD đơn giản, có thể bỏ qua hoặc redirect sang edit)
     */
    public function show(string $id)
    {
        return redirect()->route('admin.khoa.edit', $id);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        $khoa = Khoa::findOrFail($id);
        return view('admin.modules.khoa.createOrEdit', compact('khoa'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $khoa = Khoa::findOrFail($id);

        $validated = $request->validate([
            'ma_khoa' => [
                'required',
                'string',
                'max:50',
                Rule::unique('khoa', 'ma_khoa')->ignore($khoa->id),
            ],
            'ten_khoa' => 'required|string|max:255',
        ], [
            'ma_khoa.required' => 'Mã khoa không được để trống.',
            'ma_khoa.unique' => 'Mã khoa đã tồn tại.',
            'ma_khoa.max' => 'Mã khoa không được vượt quá 50 ký tự.',
            'ten_khoa.required' => 'Tên khoa không được để trống.',
            'ten_khoa.max' => 'Tên khoa không được vượt quá 255 ký tự.',
        ]);

        try {
            $khoa->update($validated);
            return redirect()->route('admin.khoa.index')->with('success', 'Cập nhật khoa thành công!');
        } catch (\Exception $e) {
            Log::error('Lỗi khi cập nhật khoa: ' . $e->getMessage());
            return redirect()->back()->withInput()->withErrors(['error' => 'Có lỗi xảy ra, vui lòng thử lại.']);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $khoa = Khoa::findOrFail($id);
            // Kiểm tra ràng buộc khóa ngoại nếu cần (ví dụ: nếu có ngành thuộc khoa này)
            if ($khoa->danhSachNganh()->exists()) {
                return redirect()->route('admin.khoa.index')->withErrors(['error' => 'Không thể xóa khoa này vì còn ngành trực thuộc.']);
            }
            $khoa->delete();
            return redirect()->route('admin.khoa.index')->with('success', 'Xóa khoa thành công!');
        } catch (\Exception $e) {
            Log::error('Lỗi khi xóa khoa: ' . $e->getMessage());
            return redirect()->route('admin.khoa.index')->withErrors(['error' => 'Có lỗi xảy ra, không thể xóa khoa.']);
        }
    }
}
