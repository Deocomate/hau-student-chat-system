@extends('admin.layouts.main')

@php
    $isEdit = isset($khoa);
    $title = $isEdit ? 'Chỉnh sửa Khoa' : 'Thêm mới Khoa';
    $formAction = $isEdit ? route('admin.khoa.update', $khoa->id) : route('admin.khoa.store');
@endphp

@section('title', $title)

@section('content')
    <div class="row">
        <div class="col-md-12">
            <div class="card card-primary">
                <div class="card-header">
                    <h3 class="card-title">Thông tin Khoa</h3>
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

                        {{-- Sử dụng Blade Input Component --}}
                        <x-inputs.text label="Mã Khoa" name="ma_khoa"
                                       :value="old('ma_khoa', $isEdit ? $khoa->ma_khoa : '')" required/>

                        <x-inputs.text label="Tên Khoa" name="ten_khoa"
                                       :value="old('ten_khoa', $isEdit ? $khoa->ten_khoa : '')" required/>

                    </div>
                    <!-- /.card-body -->

                    <div class="card-footer">
                        <button type="submit" class="btn btn-primary">{{ $isEdit ? 'Cập nhật' : 'Thêm mới' }}</button>
                        <a href="{{ route('admin.khoa.index') }}" class="btn btn-secondary">Hủy bỏ</a>
                    </div>
                </form>
            </div>
            <!-- /.card -->
        </div>
    </div>
@endsection
