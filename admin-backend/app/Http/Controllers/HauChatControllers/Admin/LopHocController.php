<?php

namespace App\Http\Controllers\HauChatControllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HauChatModels\Khoa;
use App\Models\HauChatModels\Nganh;
use App\Models\HauChatModels\LopHoc;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class LopHocController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $danhSachKhoa = Khoa::orderBy('ten_khoa')->get();
        $selectedKhoaId = $request->query('khoa_id');
        $selectedNganhId = $request->query('nganh_id');

        $danhSachNganh = collect();
        $danhSachLopHoc = collect();

        if ($selectedKhoaId) {
            $danhSachNganh = Nganh::where('khoa_id', $selectedKhoaId)->orderBy('ten_nganh')->get();
        }

        if ($selectedNganhId) {
            // Đảm bảo ngành được chọn thuộc khoa đã chọn (an toàn hơn)
            $nganhExists = Nganh::where('id', $selectedNganhId)->where('khoa_id', $selectedKhoaId)->exists();
            if ($nganhExists) {
                $danhSachLopHoc = LopHoc::where('nganh_id', $selectedNganhId)
                    ->orderBy('ngay_tao', 'desc')
                    ->get();
            } else {
                // Nếu ngành không thuộc khoa, reset ngành đã chọn
                $selectedNganhId = null;
            }

        }

        return view('admin.modules.lophoc.index', compact(
            'danhSachKhoa',
            'selectedKhoaId',
            'danhSachNganh',
            'selectedNganhId',
            'danhSachLopHoc'
        ));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request)
    {
        $selectedKhoaId = $request->query('khoa_id');
        $selectedNganhId = $request->query('nganh_id');

        // Lấy danh sách khoa và ngành tương ứng để hiển thị trong form (có thể disable)
        $danhSachKhoa = Khoa::orderBy('ten_khoa')->get();
        $danhSachNganh = collect();
        if ($selectedKhoaId) {
            $danhSachNganh = Nganh::where('khoa_id', $selectedKhoaId)->orderBy('ten_nganh')->get();
        }

        // Kiểm tra xem ngành đã chọn có hợp lệ không
        if (!$selectedNganhId || !$danhSachNganh->contains('id', $selectedNganhId)) {
            return redirect()->route('admin.lop-hoc.index', ['khoa_id' => $selectedKhoaId])
                ->withErrors(['error' => 'Vui lòng chọn Khoa và Ngành hợp lệ trước khi thêm lớp.']);
        }


        return view('admin.modules.lophoc.createOrEdit', compact(
            'danhSachKhoa',
            'selectedKhoaId',
            'danhSachNganh',
            'selectedNganhId'
        ));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'ma_lop' => [
                'required',
                'string',
                'max:50',
                Rule::unique('lop_hoc', 'ma_lop')->where(function ($query) use ($request) {
                    return $query->where('nganh_id', $request->nganh_id); // Mã lớp chỉ cần unique trong cùng ngành
                }),
            ],
            'ten_lop' => 'required|string|max:255',
            'nganh_id' => 'required|exists:nganh,id',
            'khoa_id' => 'required|exists:khoa,id', // Thêm khoa_id để redirect
            'nien_khoa' => 'required|string|max:255',
        ], [
            'ma_lop.required' => 'Mã lớp không được để trống.',
            'ma_lop.unique' => 'Mã lớp đã tồn tại trong ngành này.',
            'ma_lop.max' => 'Mã lớp không được vượt quá 50 ký tự.',
            'ten_lop.required' => 'Tên lớp không được để trống.',
            'ten_lop.max' => 'Tên lớp không được vượt quá 255 ký tự.',
            'nganh_id.required' => 'Ngành không được để trống.',
            'nganh_id.exists' => 'Ngành không hợp lệ.',
            'khoa_id.required' => 'Khoa không được để trống.',
            'khoa_id.exists' => 'Khoa không hợp lệ.',
            'nien_khoa.required' => 'Niên khoá không được để trống'
        ]);

        try {
            LopHoc::create($validated);
            return redirect()->route('admin.lop-hoc.index', [
                'khoa_id' => $validated['khoa_id'],
                'nganh_id' => $validated['nganh_id']
            ])->with('success', 'Thêm lớp học thành công!');
        } catch (\Exception $e) {
            Log::error('Lỗi khi thêm lớp học: ' . $e->getMessage());
            return redirect()->back()->withInput()->withErrors(['error' => 'Có lỗi xảy ra, vui lòng thử lại.']);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return redirect()->route('admin.lop-hoc.edit', $id);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        $lopHoc = LopHoc::with('nganh.khoa')->findOrFail($id); // Eager load để lấy khoa_id
        $selectedNganhId = $lopHoc->nganh_id;
        $selectedKhoaId = $lopHoc->nganh->khoa_id; // Lấy khoa_id từ quan hệ

        $danhSachKhoa = Khoa::orderBy('ten_khoa')->get();
        $danhSachNganh = Nganh::where('khoa_id', $selectedKhoaId)->orderBy('ten_nganh')->get();


        return view('admin.modules.lophoc.createOrEdit', compact(
            'lopHoc',
            'danhSachKhoa',
            'selectedKhoaId',
            'danhSachNganh',
            'selectedNganhId'
        ));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $lopHoc = LopHoc::findOrFail($id);

        $validated = $request->validate([
            'ma_lop' => [
                'required',
                'string',
                'max:50',
                Rule::unique('lop_hoc', 'ma_lop')->where(function ($query) use ($request) {
                    return $query->where('nganh_id', $request->nganh_id);
                })->ignore($lopHoc->id), // Bỏ qua chính lớp đang sửa
            ],
            'ten_lop' => 'required|string|max:255',
            'nganh_id' => 'required|exists:nganh,id',
            'khoa_id' => 'required|exists:khoa,id', // Thêm khoa_id để redirect
        ], [
            'ma_lop.required' => 'Mã lớp không được để trống.',
            'ma_lop.unique' => 'Mã lớp đã tồn tại trong ngành này.',
            'ma_lop.max' => 'Mã lớp không được vượt quá 50 ký tự.',
            'ten_lop.required' => 'Tên lớp không được để trống.',
            'ten_lop.max' => 'Tên lớp không được vượt quá 255 ký tự.',
            'nganh_id.required' => 'Ngành không được để trống.',
            'nganh_id.exists' => 'Ngành không hợp lệ.',
            'khoa_id.required' => 'Khoa không được để trống.',
            'khoa_id.exists' => 'Khoa không hợp lệ.',
        ]);

        try {
            $lopHoc->update($validated);
            return redirect()->route('admin.lop-hoc.index', [
                'khoa_id' => $validated['khoa_id'],
                'nganh_id' => $validated['nganh_id']
            ])->with('success', 'Cập nhật lớp học thành công!');
        } catch (\Exception $e) {
            Log::error('Lỗi khi cập nhật lớp học: ' . $e->getMessage());
            return redirect()->back()->withInput()->withErrors(['error' => 'Có lỗi xảy ra, vui lòng thử lại.']);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $lopHoc = LopHoc::with('nganh')->findOrFail($id); // Lấy cả ngành để redirect
            $nganhId = $lopHoc->nganh_id;
            $khoaId = $lopHoc->nganh->khoa_id;

            // Kiểm tra ràng buộc khóa ngoại (ví dụ: sinh viên thuộc lớp)
            // if ($lopHoc->sinhViens()->exists()) { // Giả sử có quan hệ sinhViens() trong model LopHoc
            //     return redirect()->route('admin.lop-hoc.index', ['khoa_id' => $khoaId, 'nganh_id' => $nganhId])
            //                 ->withErrors(['error' => 'Không thể xóa lớp này vì còn sinh viên.']);
            // }

            $lopHoc->delete();

            return redirect()->route('admin.lop-hoc.index', ['khoa_id' => $khoaId, 'nganh_id' => $nganhId])
                ->with('success', 'Xóa lớp học thành công!');
        } catch (\Exception $e) {
            Log::error('Lỗi khi xóa lớp học: ' . $e->getMessage());
            // Cố gắng lấy ID từ request hoặc session nếu cần và $lopHoc không tồn tại
            $khoaId = request()->input('khoa_id_redirect', $lopHoc->nganh->khoa_id ?? null);
            $nganhId = request()->input('nganh_id_redirect', $lopHoc->nganh_id ?? null);
            $redirectRoute = route('admin.lop-hoc.index');
            if ($khoaId && $nganhId) {
                $redirectRoute = route('admin.lop-hoc.index', ['khoa_id' => $khoaId, 'nganh_id' => $nganhId]);
            } elseif ($khoaId) {
                $redirectRoute = route('admin.lop-hoc.index', ['khoa_id' => $khoaId]);
            }

            return redirect($redirectRoute)->withErrors(['error' => 'Có lỗi xảy ra, không thể xóa lớp học.']);
        }
    }
}
