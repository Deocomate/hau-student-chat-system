<?php

namespace App\Http\Controllers\HauChatControllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HauChatModels\Nhom;
use App\Models\HauChatModels\NguoiDung;
use App\Models\HauChatModels\ThanhVienNhom;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ThanhVienNhomController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $nhoms = Nhom::all();
        return view('admin.modules.thanh-vien-nhom.index', compact('nhoms'));
    }

    /**
     * Display list of members by group
     */
    public function listByNhom(Nhom $nhom)
    {
        $thanhViens = ThanhVienNhom::with('nguoiDung')
            ->where('nhom_id', $nhom->id)
            ->get();

        $nguoiDungs = NguoiDung::whereNotIn('id', $thanhViens->pluck('nguoi_dung_id'))
            ->get();

        return view('admin.modules.thanh-vien-nhom.list', compact('nhom', 'thanhViens', 'nguoiDungs'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nhom_id' => 'required|exists:nhom,id',
            'nguoi_dung_id' => 'required|exists:nguoi_dung,id',
            'vai_tro_trong_nhom' => 'required|string|max:255'
        ]);

        try {
            DB::beginTransaction();

            ThanhVienNhom::create($request->all());

            DB::commit();
            return redirect()->back()->with('success', 'Thêm thành viên vào nhóm thành công');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'vai_tro_trong_nhom' => 'required|string|max:255'
        ]);

        try {
            DB::beginTransaction();

            $thanhVien = ThanhVienNhom::findOrFail($id);
            $thanhVien->update($request->only('vai_tro_trong_nhom'));

            DB::commit();
            return redirect()->back()->with('success', 'Cập nhật vai trò thành công');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            DB::beginTransaction();

            $thanhVien = ThanhVienNhom::findOrFail($id);
            $thanhVien->delete();

            DB::commit();
            return redirect()->back()->with('success', 'Xóa thành viên khỏi nhóm thành công');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Có lỗi xảy ra: ' . $e->getMessage());
        }
    }
}
