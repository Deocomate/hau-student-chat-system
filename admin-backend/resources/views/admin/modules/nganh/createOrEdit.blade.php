@extends('admin.layouts.main')

@php
    $isEdit = isset($nganh); // Kiểm tra xem có biến $nganh được truyền vào không
    $formAction = $isEdit ? route('admin.nganh.update', $nganh->id) : route('admin.nganh.store');
    $title = $isEdit ? 'Sửa Ngành' : 'Thêm Ngành';
    $buttonText = $isEdit ? 'Cập nhật' : 'Thêm mới';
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
                 @if ($errors->has('error'))
                    <div class="alert alert-danger">
                        {{ $errors->first('error') }}
                    </div>
                @endif

                <x-inputs.text
                    label="Mã Ngành"
                    name="ma_nganh"
                    placeholder="Nhập mã ngành (ví dụ: CNTT)"
                    :value="old('ma_nganh', $isEdit ? $nganh->ma_nganh : '')"
                    required="true"
                />

                <x-inputs.text
                    label="Tên Ngành"
                    name="ten_nganh"
                    placeholder="Nhập tên ngành (ví dụ: Công nghệ thông tin)"
                    :value="old('ten_nganh', $isEdit ? $nganh->ten_nganh : '')"
                    required="true"
                />

                {{-- Chọn Khoa --}}
                <div class="form-group">
                    <label for="khoa_id">Khoa <span class="text-danger">*</span></label>
                    <select name="khoa_id" id="khoa_id" class="form-control @error('khoa_id') is-invalid @enderror" required>
                        <option value="">-- Chọn Khoa --</option>
                        @foreach ($danhSachKhoa as $khoa)
                            <option value="{{ $khoa->id }}"
                                {{-- old('khoa_id', $selectedKhoaId) sẽ ưu tiên giá trị cũ (khi validation fail),
                                    sau đó mới đến $selectedKhoaId (từ controller khi create/edit) --}}
                                {{ old('khoa_id', $selectedKhoaId ?? '') == $khoa->id ? 'selected' : '' }}>
                                {{ $khoa->ten_khoa }}
                            </option>
                        @endforeach
                    </select>
                    @error('khoa_id')
                        <span class="invalid-feedback" role="alert">
                            <strong>{{ $message }}</strong>
                        </span>
                    @enderror
                </div>

            </div>
            <!-- /.card-body -->

            <div class="card-footer">
                <button type="submit" class="btn btn-primary">{{ $buttonText }}</button>
                {{-- Nút hủy, quay lại trang index với khoa đã chọn trước đó nếu có --}}
                <a href="{{ route('admin.nganh.index', ['khoa_id' => old('khoa_id', $selectedKhoaId ?? '')]) }}" class="btn btn-secondary">Hủy</a>
            </div>
        </form>
    </div>
    <!-- /.card -->
@endsection

@push('scripts')
{{-- Thêm script nếu cần thiết, ví dụ Select2 cho Khoa nếu dùng x-inputs.select --}}
@endpush
