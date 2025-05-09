@extends('admin.layouts.main')

@section('content')
    <div class="container-fluid">
        <div class="row">
            <div class="col-12">
                <div class="page-title-box">
                    <h4 class="page-title">Quản lý thành viên nhóm</h4>
                </div>
            </div>
        </div>

        <div class="row">
            <div class="col-12">
                <div class="card">
                    <div class="card-body">
                        <h4 class="header-title">Danh sách nhóm</h4>
                        <div class="table-responsive">
                            <table class="table table-centered mb-0">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Tên nhóm</th>
                                        <th>Mô tả</th>
                                        <th>Số thành viên</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @foreach($nhoms as $nhom)
                                        <tr>
                                            <td>{{ $loop->iteration }}</td>
                                            <td>{{ $nhom->ten_nhom }}</td>
                                            <td>{{ $nhom->mo_ta }}</td>
                                            <td>{{ $nhom->thanhVienNhoms->count() }}</td>
                                            <td>
                                                <a href="{{ route('admin.thanh-vien-nhom.by-nhom', $nhom->id) }}"
                                                   class="btn btn-primary btn-sm">
                                                    <i class="mdi mdi-account-group me-1"></i>Quản lý thành viên
                                                </a>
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
