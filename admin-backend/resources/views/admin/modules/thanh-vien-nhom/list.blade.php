@extends('admin.layouts.main')

@section('content')
    <div class="container-fluid">
        <div class="row">
            <div class="col-12">
                <div class="page-title-box">
                    <div class="page-title-right">
                        <a href="{{ route('admin.thanh-vien-nhom.index') }}" class="btn btn-secondary">
                            <i class="mdi mdi-arrow-left me-1"></i>Quay lại
                        </a>
                    </div>
                    <h4 class="page-title">Quản lý thành viên - Nhóm: {{ $nhom->ten_nhom }}</h4>
                </div>
            </div>
        </div>

        <div class="row">
            <div class="col-12">
                <div class="card">
                    <div class="card-body">
                        <h4 class="header-title mb-3">Thêm thành viên mới</h4>

                        <form action="{{ route('admin.thanh-vien-nhom.store') }}" method="POST" class="row g-3">
                            @csrf
                            <input type="hidden" name="nhom_id" value="{{ $nhom->id }}">

                            <div class="col-md-5">
                                <select name="nguoi_dung_id" class="form-select" required>
                                    <option value="">Chọn người dùng</option>
                                    @foreach($nguoiDungs as $nguoiDung)
                                        <option value="{{ $nguoiDung->id }}">
                                            {{ $nguoiDung->ho_ten }} ({{ $nguoiDung->email }})
                                        </option>
                                    @endforeach
                                </select>
                            </div>

                            <div class="col-md-5">
                                <input type="text" class="form-control" name="vai_tro_trong_nhom"
                                       placeholder="Vai trò trong nhóm" required>
                            </div>

                            <div class="col-md-2">
                                <button type="submit" class="btn btn-primary w-100">
                                    <i class="mdi mdi-plus-circle me-1"></i>Thêm
                                </button>
                            </div>
                        </form>

                        @if(session('success'))
                            <div class="alert alert-success mt-3">
                                {{ session('success') }}
                            </div>
                        @endif

                        @if(session('error'))
                            <div class="alert alert-danger mt-3">
                                {{ session('error') }}
                            </div>
                        @endif

                        <div class="table-responsive mt-4">
                            <table class="table table-centered mb-0">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Họ tên</th>
                                        <th>Email</th>
                                        <th>Vai trò</th>
                                        <th>Ngày tham gia</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @foreach($thanhViens as $thanhVien)
                                        <tr>
                                            <td>{{ $loop->iteration }}</td>
                                            <td>{{ $thanhVien->nguoiDung->ho_ten }}</td>
                                            <td>{{ $thanhVien->nguoiDung->email }}</td>
                                            <td>
                                                <form action="{{ route('admin.thanh-vien-nhom.update', $thanhVien->id) }}"
                                                      method="POST" class="d-flex">
                                                    @csrf
                                                    @method('PUT')
                                                    <input type="text" class="form-control form-control-sm me-2"
                                                           name="vai_tro_trong_nhom"
                                                           value="{{ $thanhVien->vai_tro_trong_nhom }}">
                                                    <button type="submit" class="btn btn-info btn-sm">
                                                        <i class="mdi mdi-content-save"></i>
                                                    </button>
                                                </form>
                                            </td>
                                            <td>{{ $thanhVien->ngay_tham_gia }}</td>
                                            <td>
                                                <form action="{{ route('admin.thanh-vien-nhom.destroy', $thanhVien->id) }}"
                                                      method="POST" class="d-inline">
                                                    @csrf
                                                    @method('DELETE')
                                                    <button type="submit" class="btn btn-danger btn-sm"
                                                            onclick="return confirm('Bạn có chắc muốn xóa thành viên này?')">
                                                        <i class="mdi mdi-trash-can"></i>
                                                    </button>
                                                </form>
                                            </td>
                                        </tr>
                                    @endforeach
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
@endsection
