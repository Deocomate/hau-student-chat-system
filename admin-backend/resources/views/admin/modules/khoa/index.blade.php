@extends('admin.layouts.main')

@section('title', 'Quản lý Khoa')

@section('content')
    <div class="row">
        <div class="col-12">
            <div class="card">
                <div class="card-header">
                    <a href="{{ route('admin.khoa.create') }}" class="btn btn-primary">Thêm mới Khoa</a>
                </div>
                <!-- /.card-header -->
                <div class="card-body">
                    @include('admin.partials.alert') {{-- Include alert partial --}}
                    <table id="khoaTable" class="table table-bordered table-striped">
                        <thead>
                        <tr>
                            <th>STT</th>
                            <th>Mã Khoa</th>
                            <th>Tên Khoa</th>
                            <th>Ngày Tạo</th>
                            <th>Hành động</th>
                        </tr>
                        </thead>
                        <tbody>
                        @foreach ($danhSachKhoa as $index => $khoa)
                            <tr>
                                <td>{{ $index + 1 }}</td>
                                <td>{{ $khoa->ma_khoa }}</td>
                                <td>{{ $khoa->ten_khoa }}</td>
                                <td>{{ $khoa->ngay_tao->format('d/m/Y H:i:s') }}</td>
                                <td>
                                    <a href="{{ route('admin.khoa.edit', $khoa->id) }}"
                                       class="btn btn-info btn-sm"><i class="fas fa-edit"></i> Sửa</a>
                                    <form action="{{ route('admin.khoa.destroy', $khoa->id) }}"
                                          method="POST" style="display: inline-block;"
                                          onsubmit="return confirm('Bạn có chắc chắn muốn xóa khoa này không?');">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="btn btn-danger btn-sm"><i
                                                class="fas fa-trash"></i> Xóa
                                        </button>
                                    </form>
                                </td>
                            </tr>
                        @endforeach
                        </tbody>
                    </table>
                </div>
                <!-- /.card-body -->
            </div>
            <!-- /.card -->
        </div>
        <!-- /.col -->
    </div>

@endsection

@push('scripts')
    {{-- Script khởi tạo DataTable vẫn giữ lại --}}
    <script>
        $(function () {
            $("#khoaTable").DataTable({
                "responsive": true, "lengthChange": false, "autoWidth": false,
                "buttons": ["copy", "csv", "excel", "pdf", "print", "colvis"],
                "language": {
                    "url": "//cdn.datatables.net/plug-ins/1.10.25/i18n/Vietnamese.json"
                }
            }).buttons().container().appendTo('#khoaTable_wrapper .col-md-6:eq(0)');
        });
    </script>
@endpush
