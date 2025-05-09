@extends('admin.layouts.main')

@section('title', 'Quản lý Sinh viên')

@section('content')
    <div class="container-fluid">
        <!-- Flash messages -->
        @include('admin.partials.alert')

        <!-- Class filter -->
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">Lọc sinh viên theo lớp</h3>
            </div>
            <div class="card-body">
                <form action="{{ route('admin.sinh-vien.index') }}" method="GET" id="filter-form" class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="lop_hoc_id">Chọn lớp:</label>
                            <select class="form-control select2" name="lop_hoc_id" id="lop_hoc_id">
                                <option value="">-- Chọn lớp học --</option>
                                @foreach($danhSachLopHoc as $lopHoc)
                                    <option value="{{ $lopHoc->id }}" {{ $lopHocId == $lopHoc->id ? 'selected' : '' }}>
                                        {{ $lopHoc->ma_lop }} - {{ $lopHoc->ten_lop }} ({{ $lopHoc->nien_khoa }})
                                    </option>
                                @endforeach
                            </select>
                        </div>
                    </div>
                </form>
            </div>
        </div>

        <!-- Student List -->
        <div class="card">
            <div class="card-header">
                <div class="d-flex justify-content-between align-items-center">
                    <h3 class="card-title">
                        @if($selectedLopHoc)
                            Danh sách Sinh viên lớp {{ $selectedLopHoc->ma_lop }} - {{ $selectedLopHoc->ten_lop }}
                        @else
                            Danh sách Sinh viên
                        @endif
                    </h3>
                    <div>
                        @if($lopHocId)
                            <a href="{{ route('admin.sinh-vien.create', ['lop_hoc_id' => $lopHocId]) }}"
                               class="btn btn-primary">
                                <i class="fas fa-plus"></i> Thêm sinh viên mới
                            </a>
                        @endif
                    </div>
                </div>
            </div>
            <!-- /.card-header -->
            <div class="card-body">
                <table id="student-table" class="table table-bordered table-striped">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Mã SV</th>
                        <th>Họ và tên</th>
                        <th>Email</th>
                        <th>Điện thoại</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                    </thead>
                    <tbody>
                    @forelse($danhSachSinhVien as $sinhVien)
                        <tr>
                            <td>{{ $sinhVien->id }}</td>
                            <td>{{ $sinhVien->ma_sinh_vien }}</td>
                            <td>{{ $sinhVien->nguoiDung->ho_ten }}</td>
                            <td>{{ $sinhVien->nguoiDung->email }}</td>
                            <td>{{ $sinhVien->nguoiDung->so_dien_thoai }}</td>
                            <td>
                                @if($sinhVien->nguoiDung->trang_thai)
                                    <span class="badge badge-success">Hoạt động</span>
                                @else
                                    <span class="badge badge-danger">Tạm khóa</span>
                                @endif
                            </td>
                            <td>
                                <div class="btn-group">
                                    <a href="{{ route('admin.sinh-vien.edit', $sinhVien->id) }}"
                                       class="btn btn-info btn-sm">
                                        <i class="fas fa-edit"></i> Sửa
                                    </a>
                                    <form action="{{ route('admin.sinh-vien.destroy', $sinhVien->id) }}" method="POST"
                                          class="d-inline delete-form" data-name="{{ $sinhVien->nguoiDung->ho_ten }}">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="btn btn-danger btn-sm">
                                            <i class="fas fa-trash"></i> Xóa
                                        </button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                    @endforelse
                    </tbody>
                </table>
            </div>
            <!-- /.card-body -->
        </div>
        <!-- /.card -->
    </div>
@endsection

@push('scripts')
    <script>
        $(function () {
            // Initialize DataTable
            $('#student-table').DataTable({
                "paging": true,
                "lengthChange": true,
                "searching": true,
                "ordering": true,
                "info": true,
                "autoWidth": false,
                "responsive": true,
                "language": {
                    "url": "//cdn.datatables.net/plug-ins/1.10.25/i18n/Vietnamese.json"
                }
            });

            // Auto-submit form when selecting a class
            $('#lop_hoc_id').change(function () {
                $('#filter-form').submit();
            });

            // Confirm delete
            $('.delete-form').on('submit', function (e) {
                e.preventDefault();
                const name = $(this).data('name');

                if (confirm(`Bạn có chắc chắn muốn xóa sinh viên "${name}" không? Hành động này không thể hoàn tác!`)) {
                    this.submit();
                }
            });
        });
    </script>
@endpush
