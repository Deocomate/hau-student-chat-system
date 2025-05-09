@extends('admin.layouts.main')

@php
    $formAction = $isEdit
        ? route('admin.phong-ban.update', $phongBan->id ?? '')
        : route('admin.phong-ban.store');

    $buttonText = $isEdit ? 'Cập nhật' : 'Thêm mới';

    // Set default values for edit mode
    if ($isEdit) {
        $maPhongBan = old('ma_phong_ban', $phongBan->ma_phong_ban ?? '');
        $tenPhongBan = old('ten_phong_ban', $phongBan->ten_phong_ban ?? '');
        $moTa = old('mo_ta', $phongBan->mo_ta ?? '');
        $emailLienHe = old('email_lien_he', $phongBan->email_lien_he ?? '');
        $soDienThoaiLienHe = old('so_dien_thoai_lien_he', $phongBan->so_dien_thoai_lien_he ?? '');
    } else {
        // Default values for create mode
        $maPhongBan = old('ma_phong_ban', '');
        $tenPhongBan = old('ten_phong_ban', '');
        $moTa = old('mo_ta', '');
        $emailLienHe = old('email_lien_he', '');
        $soDienThoaiLienHe = old('so_dien_thoai_lien_he', '');
    }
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
        <form method="POST" action="{{ $formAction }}" id="department-form">
            @csrf
            @if($isEdit)
                @method('PUT')
            @endif

            <div class="card-body">
                <div class="row">
                    <!-- Left column -->
                    <div class="col-md-6">
                        <!-- Department Code -->
                        <x-inputs.text
                            label="Mã phòng ban"
                            name="ma_phong_ban"
                            value="{{ $maPhongBan }}"
                            required="true"
                        />

                        <!-- Department Name -->
                        <x-inputs.text
                            label="Tên phòng ban"
                            name="ten_phong_ban"
                            value="{{ $tenPhongBan }}"
                            required="true"
                        />
                    </div>

                    <!-- Right column -->
                    <div class="col-md-6">
                        <!-- Contact Email -->
                        <x-inputs.email
                            label="Email liên hệ"
                            name="email_lien_he"
                            value="{{ $emailLienHe }}"
                        />

                        <!-- Contact Phone -->
                        <x-inputs.text
                            label="Số điện thoại liên hệ"
                            name="so_dien_thoai_lien_he"
                            value="{{ $soDienThoaiLienHe }}"
                        />
                    </div>

                    <!-- Description (Full width) -->
                    <div class="col-md-12">
                        <x-inputs.text-area
                            label="Mô tả"
                            name="mo_ta"
                            value="{{ $moTa }}"
                        />
                    </div>
                </div>
            </div>
            <!-- /.card-body -->

            <div class="card-footer">
                <button type="submit" class="btn btn-primary">{{ $buttonText }}</button>
                <a href="{{ route('admin.phong-ban.index') }}" class="btn btn-default">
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
        $('#department-form').submit(function(event) {
            var isValid = true;

            // Validate required fields
            $('input[required], select[required], textarea[required]').each(function() {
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
