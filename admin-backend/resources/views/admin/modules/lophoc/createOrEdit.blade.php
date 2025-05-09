@extends('admin.layouts.main')

@php
    $isEdit = isset($lopHoc); // Kiểm tra xem có biến $lopHoc được truyền vào không
    $formAction = $isEdit ? route('admin.lop-hoc.update', $lopHoc->id) : route('admin.lop-hoc.store');
    $title = $isEdit ? 'Sửa Lớp học' : 'Thêm Lớp học';
    $buttonText = $isEdit ? 'Cập nhật' : 'Thêm mới';

    // Lấy khoa và ngành đã chọn (từ controller hoặc old input)
    $currentKhoaId = old('khoa_id', $selectedKhoaId ?? '');
    $currentNganhId = old('nganh_id', $selectedNganhId ?? '');
@endphp

@section('title', $title)

@section('content')
    <div class="card card-primary">
        <div class="card-header">
            <h3 class="card-title">{{ $title }}</h3>
        </div>
        <!-- /.card-header -->
        <!-- form start -->
        <form action="{{ $formAction }}" method="POST">
            @csrf
            @if ($isEdit)
                @method('PUT')
            @endif

            <div class="card-body">
                {{-- Hiển thị lỗi chung --}}
                @include('admin.partials.alert')

                {{-- Input ẩn hoặc disabled cho Khoa và Ngành để đảm bảo gửi đúng ID --}}
                {{-- Chúng ta cần ID này cho validation và redirect --}}
                <input type="hidden" name="khoa_id" value="{{ $currentKhoaId }}">
                <input type="hidden" name="nganh_id" value="{{ $currentNganhId }}">

                {{-- Hiển thị thông tin Khoa (có thể disable) --}}
                <div class="form-group">
                    <label>Khoa</label>
                    <select class="form-control" disabled>
                        @foreach ($danhSachKhoa as $khoa)
                            <option value="{{ $khoa->id }}" {{ $currentKhoaId == $khoa->id ? 'selected' : '' }}>
                                {{ $khoa->ten_khoa }}
                            </option>
                        @endforeach
                    </select>
                </div>

                {{-- Hiển thị thông tin Ngành (có thể disable) --}}
                <div class="form-group">
                    <label>Ngành</label>
                    <select class="form-control" disabled>
                        @foreach ($danhSachNganh as $nganh)
                            <option value="{{ $nganh->id }}" {{ $currentNganhId == $nganh->id ? 'selected' : '' }}>
                                {{ $nganh->ten_nganh }}
                            </option>
                        @endforeach
                    </select>
                    @error('nganh_id') {{-- Hiển thị lỗi nếu ngành không hợp lệ --}}
                    <span class="d-block invalid-feedback" role="alert">
                            <strong>{{ $message }}</strong>
                        </span>
                    @enderror
                </div>

                <x-inputs.text
                    label="Mã Lớp"
                    name="ma_lop"
                    placeholder="Nhập mã lớp (ví dụ: D21CNTT01)"
                    :value="old('ma_lop', $isEdit ? $lopHoc->ma_lop : '')"
                    required="true"
                />

                <x-inputs.text
                    label="Tên Lớp"
                    name="ten_lop"
                    placeholder="Nhập tên lớp (ví dụ: Đại học Công nghệ thông tin 01 - Khóa 2021)"
                    :value="old('ten_lop', $isEdit ? $lopHoc->ten_lop : '')"
                    required="true"
                />

                <x-inputs.text
                    label="Niên Khoá"
                    name="nien_khoa"
                    placeholder="Nhập niên khoá (ví dụ: 2021 - 2025)"
                    :value="old('nien_khoa', $isEdit ? $lopHoc->nien_khoa : '')"
                    required="true"
                />

            </div>
            <!-- /.card-body -->

            <div class="card-footer">
                <button type="submit" class="btn btn-primary">{{ $buttonText }}</button>
                {{-- Nút hủy, quay lại trang index với khoa và ngành đã chọn --}}
                <a href="{{ route('admin.lop-hoc.index', ['khoa_id' => $currentKhoaId, 'nganh_id' => $currentNganhId]) }}"
                   class="btn btn-secondary">Hủy</a>
            </div>
        </form>
    </div>
    <!-- /.card -->
@endsection

@push('scripts')
    {{-- Thêm script nếu cần thiết --}}
@endpush
