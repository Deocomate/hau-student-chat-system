@extends('admin.layouts.main')

@php
    $formAction = $isEdit
        ? route('admin.can-bo-phong-ban.update', $canBo->id ?? '')
        : route('admin.can-bo-phong-ban.store');

    $buttonText = $isEdit ? 'Cập nhật' : 'Thêm mới';

    // Set default values for edit mode
    if ($isEdit) {
        $maDangNhap = old('ma_dang_nhap', $canBo->nguoiDung->ma_dang_nhap ?? '');
        $matKhau = '';
        $hoTen = old('ho_ten', $canBo->nguoiDung->ho_ten ?? '');
        $email = old('email', $canBo->nguoiDung->email ?? '');
        $soDienThoai = old('so_dien_thoai', $canBo->nguoiDung->so_dien_thoai ?? '');
        $diaChi = old('dia_chi', $canBo->nguoiDung->dia_chi ?? '');
        $anhDaiDien = old('anh_dai_dien', $canBo->nguoiDung->anh_dai_dien ?? '');
        $maCanBo = old('ma_can_bo', $canBo->ma_can_bo ?? '');
        $vaiTroNhanVien = old('vai_tro_nhan_vien', $canBo->vai_tro_nhan_vien ?? '');
        $laDauMoiLienLac = old('la_dau_moi_lien_lac', $canBo->la_dau_moi_lien_lac ?? '0');
        $trangThai = old('trang_thai', $canBo->nguoiDung->trang_thai ?? '1');
    } else {
        // Default values for create mode
        $maDangNhap = old('ma_dang_nhap', '');
        $matKhau = old('mat_khau', '');
        $hoTen = old('ho_ten', '');
        $email = old('email', '');
        $soDienThoai = old('so_dien_thoai', '');
        $diaChi = old('dia_chi', '');
        $anhDaiDien = old('anh_dai_dien', '');
        $maCanBo = old('ma_can_bo', '');
        $vaiTroNhanVien = old('vai_tro_nhan_vien', '');
        $laDauMoiLienLac = old('la_dau_moi_lien_lac', '0');
        $trangThai = old('trang_thai', '1');
    }

    // Prepare options for the la_dau_moi_lien_lac boolean field
    $dauMoiOptions = [
        ['value' => '1', 'label' => 'Có', 'checked' => $laDauMoiLienLac == '1'],
        ['value' => '0', 'label' => 'Không', 'checked' => $laDauMoiLienLac == '0'],
    ];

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
        <form method="POST" action="{{ $formAction }}" id="staff-form">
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
                    </div>

                    <!-- Right column -->
                    <div class="col-md-6">
                        <h4 class="mb-3">Thông tin cán bộ phòng ban</h4>

                        <!-- Staff ID -->
                        <x-inputs.text
                            label="Mã cán bộ"
                            name="ma_can_bo"
                            value="{{ $maCanBo }}"
                            required="true"
                        />

                        <!-- Department -->
                        <x-inputs.select
                            label="Phòng ban"
                            name="phong_ban_id"
                            required="true"
                        >
                            <option value="">-- Chọn phòng ban --</option>
                            @foreach($danhSachPhongBan as $phongBan)
                                <option value="{{ $phongBan->id }}"
                                    {{ old('phong_ban_id', $selectedPhongBanId) == $phongBan->id ? 'selected' : '' }}>
                                    {{ $phongBan->ma_phong_ban }} - {{ $phongBan->ten_phong_ban }}
                                </option>
                            @endforeach
                        </x-inputs.select>

                        <!-- Role -->
                        <x-inputs.text
                            label="Vai trò nhân viên"
                            name="vai_tro_nhan_vien"
                            value="{{ $vaiTroNhanVien }}"
                        />

                        <!-- Contact point -->
                        <div class="form-group">
                            <label>Đầu mối liên lạc</label>
                            <div class="d-flex">
                                @foreach($dauMoiOptions as $option)
                                    <div class="custom-control custom-radio mr-3">
                                        <input class="custom-control-input" type="radio"
                                               id="dau_moi_{{ $option['value'] }}" name="la_dau_moi_lien_lac"
                                               value="{{ $option['value'] }}" {{ $option['checked'] ? 'checked' : '' }}>
                                        <label for="dau_moi_{{ $option['value'] }}" class="custom-control-label">{{ $option['label'] }}</label>
                                    </div>
                                @endforeach
                            </div>
                            @error('la_dau_moi_lien_lac')
                                <div class="text-danger">{{ $message }}</div>
                            @enderror
                        </div>

                        <!-- Status (only for edit mode) -->
                        @if($isEdit)
                            <div class="form-group">
                                <label>Trạng thái</label>
                                <div class="d-flex">
                                    @foreach($trangThaiOptions as $option)
                                        <div class="custom-control custom-radio mr-3">
                                            <input class="custom-control-input" type="radio"
                                                   id="status_{{ $option['value'] }}" name="trang_thai"
                                                   value="{{ $option['value'] }}" {{ $option['checked'] ? 'checked' : '' }}>
                                            <label for="status_{{ $option['value'] }}" class="custom-control-label">{{ $option['label'] }}</label>
                                        </div>
                                    @endforeach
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
                <a href="{{ route('admin.can-bo-phong-ban.index', ['phong_ban_id' => $selectedPhongBanId ?? '']) }}" class="btn btn-default">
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
        $('#staff-form').submit(function(event) {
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
