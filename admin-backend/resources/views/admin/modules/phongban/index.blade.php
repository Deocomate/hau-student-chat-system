@extends('admin.layouts.main')

@section('title', 'Quản lý Phòng ban')

@section('content')
<div class="container-fluid">
    <!-- Flash messages -->
    @include('admin.partials.alert')

    <div class="card">
        <div class="card-header">
            <div class="d-flex justify-content-between align-items-center">
                <h3 class="card-title">Danh sách Phòng ban</h3>
                <a href="{{ route('admin.phong-ban.create') }}" class="btn btn-primary">
                    <i class="fas fa-plus"></i> Thêm phòng ban mới
                </a>
            </div>
        </div>
        <!-- /.card-header -->
        <div class="card-body">
            <table id="department-table" class="table table-bordered table-striped">
                <thead>
                    <tr>
                        <th>Mã phòng ban</th>
                        <th>Tên phòng ban</th>
                        <th>Email liên hệ</th>
                        <th>Số điện thoại liên hệ</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($danhSachPhongBan as $phongBan)
                        <tr>
                            <td>{{ $phongBan->ma_phong_ban }}</td>
                            <td>{{ $phongBan->ten_phong_ban }}</td>
                            <td>{{ $phongBan->email_lien_he }}</td>
                            <td>{{ $phongBan->so_dien_thoai_lien_he }}</td>
                            <td>
                                <div class="btn-group">
                                    <a href="{{ route('admin.phong-ban.edit', $phongBan->id) }}" class="btn btn-info btn-sm">
                                        <i class="fas fa-edit"></i> Sửa
                                    </a>
                                    <form action="{{ route('admin.phong-ban.destroy', $phongBan->id) }}" method="POST"
                                          class="d-inline delete-form" data-name="{{ $phongBan->ten_phong_ban }}">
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
                        <tr>
                            <td colspan="5" class="text-center">Không có phòng ban nào.</td>
                        </tr>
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
    $(function() {
        // Initialize DataTable
        $('#department-table').DataTable({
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

        // Confirm delete
        $('.delete-form').on('submit', function(e) {
            e.preventDefault();
            const name = $(this).data('name');

            if (confirm(`Bạn có chắc chắn muốn xóa phòng ban "${name}" không? Hành động này không thể hoàn tác!`)) {
                this.submit();
            }
        });
    });
</script>
@endpush
