@extends('admin.layouts.main')

@php
    $formAction = $isEdit
        ? route('admin.nhom.update', $nhom->id ?? '')
        : route('admin.nhom.store');

    $buttonText = $isEdit ? 'Cập nhật' : 'Thêm mới';

    // Set default values for edit mode
    if ($isEdit) {
        $tenNhom = old('ten_nhom', $nhom->ten_nhom ?? '');
        $moTa = old('mo_ta', $nhom->mo_ta ?? '');
        $anhDaiDienNhom = old('anh_dai_dien_nhom', $nhom->anh_dai_dien_nhom ?? '');
        $nguoiTaoId = old('nguoi_tao_id', $nhom->nguoi_tao_id ?? '');
        $loaiNhom = old('loai_nhom', $nhom->loai_nhom ?? '');
        $selectedThanhVien = $thanhVienHienTai->pluck('nguoi_dung_id')->toArray();
        $vaiTroThanhVien = $thanhVienHienTai->pluck('vai_tro_trong_nhom', 'nguoi_dung_id')->toArray();
    } else {
        // Default values for create mode
        $tenNhom = old('ten_nhom', '');
        $moTa = old('mo_ta', '');
        $anhDaiDienNhom = old('anh_dai_dien_nhom', '');
        $nguoiTaoId = old('nguoi_tao_id', '');
        $loaiNhom = old('loai_nhom', 'cong_khai');
        $selectedThanhVien = old('thanh_vien', []);
        $vaiTroThanhVien = [];
    }

    // Prepare options for the loai_nhom (group type) selection
    $loaiNhomOptions = [
        ['value' => 'cong_khai', 'label' => 'Công khai', 'checked' => $loaiNhom == 'cong_khai'],
        ['value' => 'rieng_tu', 'label' => 'Riêng tư', 'checked' => $loaiNhom == 'rieng_tu'],
    ];

    // Prepare roles for members
    $vaiTroOptions = [
        'thanh_vien' => 'Thành viên',
        'quan_tri_vien' => 'Quản trị viên',
        'moderator' => 'Điều hành viên',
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
            <form method="POST" action="{{ $formAction }}" id="group-form">
                @csrf
                @if($isEdit)
                    @method('PUT')
                @endif

                <div class="card-body">
                    <div class="row">
                        <!-- Left column -->
                        <div class="col-md-6">
                            <h4 class="mb-3">Thông tin nhóm</h4>

                            <!-- Group Name -->
                            <x-inputs.text
                                label="Tên nhóm"
                                name="ten_nhom"
                                value="{{ $tenNhom }}"
                                required="true"
                            />

                            <!-- Description -->
                            <x-inputs.text-area
                                label="Mô tả"
                                name="mo_ta"
                                value="{{ $moTa }}"
                            />

                            <!-- Group Avatar -->
                            <x-inputs.image-link
                                label="Ảnh đại diện nhóm"
                                name="anh_dai_dien_nhom"
                                value="{{ $anhDaiDienNhom }}"
                            />

                            <!-- Group Type -->
                            <div class="form-group">
                                <label>Loại nhóm</label>
                                <div class="d-flex">
                                    @foreach($loaiNhomOptions as $option)
                                        <div class="custom-control custom-radio mr-3">
                                            <input class="custom-control-input" type="radio"
                                                   id="loai_nhom_{{ $option['value'] }}" name="loai_nhom"
                                                   value="{{ $option['value'] }}" {{ $option['checked'] ? 'checked' : '' }}>
                                            <label for="loai_nhom_{{ $option['value'] }}"
                                                   class="custom-control-label">{{ $option['label'] }}</label>
                                        </div>
                                    @endforeach
                                </div>
                                @error('loai_nhom')
                                <div class="text-danger">{{ $message }}</div>
                                @enderror
                            </div>
                        </div>

                        <!-- Right column -->
                        <div class="col-md-6">
                            <h4 class="mb-3">Người tạo và thành viên</h4>

                            <!-- Group Creator -->
                            <x-inputs.select
                                label="Người tạo nhóm"
                                name="nguoi_tao_id"
                                required="true"
                            >
                                <option value="">-- Chọn người tạo --</option>
                                @foreach($danhSachNguoiDung as $nguoiDung)
                                    <option
                                        value="{{ $nguoiDung->id }}" {{ $nguoiTaoId == $nguoiDung->id ? 'selected' : '' }}>
                                        {{ $nguoiDung->ho_ten }} ({{ $nguoiDung->email }})
                                    </option>
                                @endforeach
                            </x-inputs.select>

                            <!-- Group Members -->
                            <div class="form-group">
                                <label>Thành viên nhóm</label>
                                <div class="card">
                                    <div class="card-header bg-light">
                                        <button type="button" class="btn btn-sm btn-success" id="add-member">
                                            <i class="fas fa-plus"></i> Thêm thành viên
                                        </button>
                                    </div>
                                    <div class="card-body p-0">
                                        <div class="table-responsive">
                                            <table class="table table-bordered" id="members-table">
                                                <thead>
                                                <tr>
                                                    <th>Thành viên</th>
                                                    <th>Vai trò</th>
                                                    <th width="50">Thao tác</th>
                                                </tr>
                                                </thead>
                                                <tbody>
                                                @if(count($selectedThanhVien) > 0)
                                                    @foreach($selectedThanhVien as $index => $memberId)
                                                        @php
                                                            // Skip the creator if they're in the members list during edit
                                                            if ($isEdit && $memberId == $nguoiTaoId) continue;

                                                            $vaiTro = $vaiTroThanhVien[$memberId] ?? 'thanh_vien';
                                                        @endphp
                                                        <tr>
                                                            <td>
                                                                <select name="thanh_vien[]" class="form-control select2"
                                                                        required>
                                                                    <option value="">-- Chọn thành viên --</option>
                                                                    @foreach($danhSachNguoiDung as $nguoiDung)
                                                                        <option
                                                                            value="{{ $nguoiDung->id }}" {{ $memberId == $nguoiDung->id ? 'selected' : '' }}>
                                                                            {{ $nguoiDung->ho_ten }}
                                                                            ({{ $nguoiDung->email }})
                                                                        </option>
                                                                    @endforeach
                                                                </select>
                                                            </td>
                                                            <td>
                                                                <select name="vai_tro[]" class="form-control">
                                                                    @foreach($vaiTroOptions as $value => $label)
                                                                        <option
                                                                            value="{{ $value }}" {{ $vaiTro == $value ? 'selected' : '' }}>
                                                                            {{ $label }}
                                                                        </option>
                                                                    @endforeach
                                                                </select>
                                                            </td>
                                                            <td class="text-center">
                                                                <button type="button"
                                                                        class="btn btn-danger btn-sm remove-member">
                                                                    <i class="fas fa-times"></i>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    @endforeach
                                                @endif
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- /.card-body -->

                <div class="card-footer">
                    <button type="submit" class="btn btn-primary">{{ $buttonText }}</button>
                    <a href="{{ route('admin.nhom.index') }}" class="btn btn-default">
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
        $(function () {
            // Add new member row
            $('#add-member').click(function () {
                const memberRowTemplate = `
                <tr>
                    <td>
                        <select name="thanh_vien[]" class="form-control select2-new" required>
                            <option value="">-- Chọn thành viên --</option>
                            @foreach($danhSachNguoiDung as $nguoiDung)
                <option value="{{ $nguoiDung->id }}">
                                    {{ $nguoiDung->ho_ten }} ({{ $nguoiDung->email }})
                                </option>
                            @endforeach
                </select>
            </td>
            <td>
                <select name="vai_tro[]" class="form-control">
@foreach($vaiTroOptions as $value => $label)
                <option value="{{ $value }}">{{ $label }}</option>
                            @endforeach
                </select>
            </td>
            <td class="text-center">
                <button type="button" class="btn btn-danger btn-sm remove-member">
                    <i class="fas fa-times"></i>
                </button>
            </td>
        </tr>
`;

                $('#members-table tbody').append(memberRowTemplate);

                // Initialize Select2 for the newly added row
                $('.select2-new').select2({
                    theme: 'bootstrap4'
                }).removeClass('select2-new');
            });

            // Remove member row
            $(document).on('click', '.remove-member', function () {
                $(this).closest('tr').remove();
            });

            // Form validation
            $('#group-form').submit(function (event) {
                var isValid = true;

                // Validate required fields
                $('input[required], select[required], textarea[required]').each(function () {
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

            // Ensure creator is not duplicated in member list
            $('#nguoi_tao_id').change(function () {
                let creatorId = $(this).val();

                // Check each member row
                $('#members-table tbody tr').each(function () {
                    let memberSelect = $(this).find('select[name="thanh_vien[]"]');
                    if (memberSelect.val() == creatorId) {
                        // If this member is now the creator, remove this row
                        $(this).remove();
                    }
                });
            });
        });
    </script>
@endpush
