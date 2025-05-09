@extends('admin.layouts.main')

@php
    $formAction = $isEdit
        ? route('admin.sinh-vien.update', $sinhVien->id ?? '')
        : route('admin.sinh-vien.store');

    $buttonText = $isEdit ? 'Cập nhật' : 'Thêm mới';

    // Set default values for edit mode
    if ($isEdit) {
        $maDangNhap = old('ma_dang_nhap', $sinhVien->nguoiDung->ma_dang_nhap ?? '');
        $matKhau = '';
        $hoTen = old('ho_ten', $sinhVien->nguoiDung->ho_ten ?? '');
        $email = old('email', $sinhVien->nguoiDung->email ?? '');
        $soDienThoai = old('so_dien_thoai', $sinhVien->nguoiDung->so_dien_thoai ?? '');
        $diaChi = old('dia_chi', $sinhVien->nguoiDung->dia_chi ?? '');
        $anhDaiDien = old('anh_dai_dien', $sinhVien->nguoiDung->anh_dai_dien ?? '');
        $maSinhVien = old('ma_sinh_vien', $sinhVien->ma_sinh_vien ?? '');
        $trangThai = old('trang_thai', $sinhVien->nguoiDung->trang_thai ?? '1');
    } else {
        // Default values for create mode
        $maDangNhap = old('ma_dang_nhap', '');
        $matKhau = old('mat_khau', '');
        $hoTen = old('ho_ten', '');
        $email = old('email', '');
        $soDienThoai = old('so_dien_thoai', '');
        $diaChi = old('dia_chi', '');
        $anhDaiDien = old('anh_dai_dien', '');
        $maSinhVien = old('ma_sinh_vien', '');
        $trangThai = old('trang_thai', '1');
    }

    // Prepare options for the active status radio select
    $trangThaiOptions = [
        ['value' => '1', 'label' => 'Hoạt động', 'checked' => $trangThai == '1'],
        ['value' => '0', 'label' => 'Tạm khóa', 'checked' => $trangThai == '0'],
    ];
@endphp

@section('title', $title)

@section('content')
<div class="container-fluid">
    <!-- Flash messages -->
    @include('admin.partials.alert')

    <div class="card card-primary">
        <div class="card-header">
            <h3 class="card-title">{{ $title }}</h3>
        </div>
        <!-- /.card-header -->

        <!-- form start -->
        <form method="POST" action="{{ $formAction }}" id="student-form">
            @csrf
            @if($isEdit)
                @method('PUT')
            @endif

            <div class="card-body">
                <div class="row">
                    <!-- Left column -->
                    <div class="col-md-6">
                        <h4 class="mb-3">Thông tin tài khoản</h4>

                        <!-- Username -->
                        <x-inputs.text
                            label="Tên đăng nhập"
                            name="ma_dang_nhap"
                            value="{{ $maDangNhap }}"
                            required="true"
                        />

                        <!-- Password -->
                        <div class="form-group">
                            <label for="mat_khau">
                                Mật khẩu
                                @if($isEdit)
                                    <small>(Để trống nếu không muốn thay đổi)</small>
                                @else
                                    <span class="text-danger">*</span>
                                @endif
                            </label>
                            <input type="password" class="form-control @error('mat_khau') is-invalid @enderror"
                                   id="mat_khau" name="mat_khau" {{ !$isEdit ? 'required' : '' }}>
                            @error('mat_khau')
                                <div class="text-danger">{{ $message }}</div>
                            @enderror
                        </div>

                        <!-- Fullname -->
                        <x-inputs.text
                            label="Họ và tên"
                            name="ho_ten"
                            value="{{ $hoTen }}"
                            required="true"
                        />

                        <!-- Email -->
                        <x-inputs.email
                            label="Email"
                            name="email"
                            value="{{ $email }}"
                            required="true"
                        />

                        <!-- Phone -->
                        <x-inputs.text
                            label="Số điện thoại"
                            name="so_dien_thoai"
                            value="{{ $soDienThoai }}"
                        />
                    </div>

                    <!-- Right column -->
                    <div class="col-md-6">
                        <h4 class="mb-3">Thông tin sinh viên</h4>

                        <!-- Student ID -->
                        <x-inputs.text
                            label="Mã sinh viên"
                            name="ma_sinh_vien"
                            value="{{ $maSinhVien }}"
                            required="true"
                        />

                        <!-- Class -->
                        <x-inputs.select
                            label="Lớp học"
                            name="lop_hoc_id"
                            required="true"
                        >
                            <option value="">-- Chọn lớp học --</option>
                            @foreach($danhSachLopHoc as $lopHoc)
                                <option value="{{ $lopHoc->id }}"
                                    {{ old('lop_hoc_id', $selectedLopHocId) == $lopHoc->id ? 'selected' : '' }}>
                                    {{ $lopHoc->ma_lop }} - {{ $lopHoc->ten_lop }} ({{ $lopHoc->nien_khoa }})
                                </option>
                            @endforeach
                        </x-inputs.select>

                        <!-- Address -->
                        <x-inputs.text-area
                            label="Địa chỉ"
                            name="dia_chi"
                            value="{{ $diaChi }}"
                        />

                        <!-- Avatar -->
                        <x-inputs.image-link
                            label="Ảnh đại diện"
                            name="anh_dai_dien"
                            value="{{ $anhDaiDien }}"
                        />

                        <!-- Status (only for edit mode) -->
                        @if($isEdit)
                            <div class="form-group">
                                <label>Trạng thái</label>
                                <div class="custom-control custom-radio">
                                    <input class="custom-control-input" type="radio" id="active"
                                           name="trang_thai" value="1" {{ $trangThai == '1' ? 'checked' : '' }}>
                                    <label for="active" class="custom-control-label">Hoạt động</label>
                                </div>
                                <div class="custom-control custom-radio">
                                    <input class="custom-control-input" type="radio" id="inactive"
                                           name="trang_thai" value="0" {{ $trangThai == '0' ? 'checked' : '' }}>
                                    <label for="inactive" class="custom-control-label">Tạm khóa</label>
                                </div>
                                @error('trang_thai')
                                    <div class="text-danger">{{ $message }}</div>
                                @enderror
                            </div>
                        @else
                            <input type="hidden" name="trang_thai" value="1">
                        @endif
                    </div>
                </div>
            </div>
            <!-- /.card-body -->

            <div class="card-footer">
                <button type="submit" class="btn btn-primary">{{ $buttonText }}</button>
                <a href="{{ route('admin.sinh-vien.index', ['lop_hoc_id' => $selectedLopHocId]) }}" class="btn btn-default">
                    Quay lại
                </a>
            </div>
        </form>
    </div>
    <!-- /.card -->
</div>
@endsection

@push('scripts')
<script>
    $(function() {
        // Form validation
        $('#student-form').submit(function(event) {
            var isValid = true;

            // Validate required fields
            $('input[required], select[required]').each(function() {
                if (!$(this).val()) {
                    isValid = false;
                    $(this).addClass('is-invalid');
                } else {
                    $(this).removeClass('is-invalid');
                }
            });

            if (!isValid) {
                event.preventDefault();
                alert('Vui lòng điền đầy đủ các trường bắt buộc!');
            }
        });
    });
</script>
@endpush
