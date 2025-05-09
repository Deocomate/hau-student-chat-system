<?php

namespace App\Http\Controllers\HauChatControllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HauChatModels\Khoa;
use App\Models\HauChatModels\Nganh;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class NganhController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $danhSachKhoa = Khoa::orderBy('ten_khoa')->get();
        $selectedKhoaId = $request->query('khoa_id');
        $danhSachNganh = collect(); // Khởi tạo collection rỗng

        if ($selectedKhoaId) {
            $danhSachNganh = Nganh::where('khoa_id', $selectedKhoaId)
                                ->orderBy('ngay_tao', 'desc')
                                ->get();
        }

        return view('admin.modules.nganh.index', compact('danhSachKhoa', 'selectedKhoaId', 'danhSachNganh'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request)
    {
        $danhSachKhoa = Khoa::orderBy('ten_khoa')->get();
        $selectedKhoaId = $request->query('khoa_id'); // Lấy khoa_id từ query param nếu có
        return view('admin.modules.nganh.createOrEdit', compact('danhSachKhoa', 'selectedKhoaId'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'ma_nganh' => 'required|string|max:50|unique:nganh,ma_nganh',
            'ten_nganh' => 'required|string|max:255',
            'khoa_id' => 'required|exists:khoa,id',
        ], [
            'ma_nganh.required' => 'Mã ngành không được để trống.',
            'ma_nganh.unique' => 'Mã ngành đã tồn tại.',
            'ma_nganh.max' => 'Mã ngành không được vượt quá 50 ký tự.',
            'ten_nganh.required' => 'Tên ngành không được để trống.',
            'ten_nganh.max' => 'Tên ngành không được vượt quá 255 ký tự.',
            'khoa_id.required' => 'Vui lòng chọn khoa.',
            'khoa_id.exists' => 'Khoa không hợp lệ.',
        ]);

        try {
            Nganh::create($validated);
            // Chuyển hướng về trang index với khoa_id đã chọn
            return redirect()->route('admin.nganh.index', ['khoa_id' => $validated['khoa_id']])->with('success', 'Thêm ngành thành công!');
        } catch (\Exception $e) {
            Log::error('Lỗi khi thêm ngành: ' . $e->getMessage());
            return redirect()->back()->withInput()->withErrors(['error' => 'Có lỗi xảy ra, vui lòng thử lại.']);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return redirect()->route('admin.nganh.edit', $id);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        $nganh = Nganh::findOrFail($id);
        $danhSachKhoa = Khoa::orderBy('ten_khoa')->get();
        $selectedKhoaId = $nganh->khoa_id; // Lấy khoa_id từ ngành đang sửa
        // Trả về view với dữ liệu cần thiết
        return view('admin.modules.nganh.createOrEdit', compact('nganh', 'danhSachKhoa', 'selectedKhoaId'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $nganh = Nganh::findOrFail($id);

        $validated = $request->validate([
            'ma_nganh' => [
                'required',
                'string',
                'max:50',
                Rule::unique('nganh', 'ma_nganh')->ignore($nganh->id),
            ],
            'ten_nganh' => 'required|string|max:255',
            'khoa_id' => 'required|exists:khoa,id',
        ], [
            'ma_nganh.required' => 'Mã ngành không được để trống.',
            'ma_nganh.unique' => 'Mã ngành đã tồn tại.',
            'ma_nganh.max' => 'Mã ngành không được vượt quá 50 ký tự.',
            'ten_nganh.required' => 'Tên ngành không được để trống.',
            'ten_nganh.max' => 'Tên ngành không được vượt quá 255 ký tự.',
            'khoa_id.required' => 'Vui lòng chọn khoa.',
            'khoa_id.exists' => 'Khoa không hợp lệ.',
        ]);

        try {
            $nganh->update($validated);
            // Chuyển hướng về trang index với khoa_id đã chọn
            return redirect()->route('admin.nganh.index', ['khoa_id' => $validated['khoa_id']])->with('success', 'Cập nhật ngành thành công!');
        } catch (\Exception $e) {
            Log::error('Lỗi khi cập nhật ngành: ' . $e->getMessage());
            return redirect()->back()->withInput()->withErrors(['error' => 'Có lỗi xảy ra, vui lòng thử lại.']);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $nganh = Nganh::findOrFail($id);
            $khoaId = $nganh->khoa_id; // Lấy khoa_id trước khi xóa

            // Kiểm tra ràng buộc khóa ngoại (ví dụ: nếu có lớp học thuộc ngành này)
            if ($nganh->danhSachLopHoc()->exists()) { // Giả sử có quan hệ danhSachLopHoc trong model Nganh
                 return redirect()->route('admin.nganh.index', ['khoa_id' => $khoaId])->withErrors(['error' => 'Không thể xóa ngành này vì còn lớp học trực thuộc.']);
            }

            $nganh->delete();
            // Chuyển hướng về trang index với khoa_id đã chọn trước đó
            return redirect()->route('admin.nganh.index', ['khoa_id' => $khoaId])->with('success', 'Xóa ngành thành công!');
        } catch (\Exception $e) {
            Log::error('Lỗi khi xóa ngành: ' . $e->getMessage());
            // Cố gắng lấy khoa_id nếu $nganh chưa bị xóa hoàn toàn hoặc từ request/session nếu cần
            $khoaId = isset($nganh) ? $nganh->khoa_id : request()->query('khoa_id'); // Lấy lại khoa_id nếu có thể
            $redirectRoute = $khoaId ? route('admin.nganh.index', ['khoa_id' => $khoaId]) : route('admin.nganh.index');
            return redirect($redirectRoute)->withErrors(['error' => 'Có lỗi xảy ra, không thể xóa ngành.']);
        }
    }
}
