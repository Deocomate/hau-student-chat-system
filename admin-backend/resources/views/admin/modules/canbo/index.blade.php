@extends('admin.layouts.main')

@section('title', 'Quản lý Cán bộ phòng ban')

@section('content')
    <div class="container-fluid">
        <!-- Flash messages -->
        @include('admin.partials.alert')

        <!-- Department filter -->
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">Lọc cán bộ theo phòng ban</h3>
            </div>
            <div class="card-body">
                <form action="{{ route('admin.can-bo-phong-ban.index') }}" method="GET" id="filter-form" class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label for="phong_ban_id">Chọn phòng ban:</label>
                            <select class="form-control select2" name="phong_ban_id" id="phong_ban_id">
                                <option value="">-- Chọn phòng ban --</option>
                                @foreach($danhSachPhongBan as $phongBan)
                                    <option
                                        value="{{ $phongBan->id }}" {{ $phongBanId == $phongBan->id ? 'selected' : '' }}>
                                        {{ $phongBan->ma_phong_ban }} - {{ $phongBan->ten_phong_ban }}
                                    </option>
                                @endforeach
                            </select>
                        </div>
                    </div>
                </form>
            </div>
        </div>

        <!-- Staff List -->
        <div class="card">
            <div class="card-header">
                <div class="d-flex justify-content-between align-items-center">
                    <h3 class="card-title">
                        @if($selectedPhongBan)
                            Danh sách Cán bộ phòng {{ $selectedPhongBan->ma_phong_ban }}
                            - {{ $selectedPhongBan->ten_phong_ban }}
                        @else
                            Danh sách Cán bộ phòng ban
                        @endif
                    </h3>
                    <div>
                        @if($phongBanId)
                            <a href="{{ route('admin.can-bo-phong-ban.create', ['phong_ban_id' => $phongBanId]) }}"
                               class="btn btn-primary">
                                <i class="fas fa-plus"></i> Thêm cán bộ mới
                            </a>
                        @endif
                    </div>
                </div>
            </div>
            <!-- /.card-header -->
            <div class="card-body">
                <table id="staff-table" class="table table-bordered table-striped">
                    <thead>
                    <tr>
                        <th>Mã CB</th>
                        <th>Họ và tên</th>
                        <th>Email</th>
                        <th>Vai trò</th>
                        <th>Đầu mối liên lạc</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                    </thead>
                    <tbody>
                    @forelse($danhSachCanBo as $canBo)
                        <tr>
                            <td>{{ $canBo->ma_can_bo }}</td>
                            <td>{{ $canBo->nguoiDung->ho_ten }}</td>
                            <td>{{ $canBo->nguoiDung->email }}</td>
                            <td>{{ $canBo->vai_tro_nhan_vien ?? 'N/A' }}</td>
                            <td>
                                @if($canBo->la_dau_moi_lien_lac)
                                    <span class="badge badge-success">Có</span>
                                @else
                                    <span class="badge badge-secondary">Không</span>
                                @endif
                            </td>
                            <td>
                                @if($canBo->nguoiDung->trang_thai)
                                    <span class="badge badge-success">Hoạt động</span>
                                @else
                                    <span class="badge badge-danger">Tạm khóa</span>
                                @endif
                            </td>
                            <td>
                                <div class="btn-group">
                                    <a href="{{ route('admin.can-bo-phong-ban.edit', $canBo->id) }}"
                                       class="btn btn-info btn-sm">
                                        <i class="fas fa-edit"></i> Sửa
                                    </a>
                                    <form action="{{ route('admin.can-bo-phong-ban.destroy', $canBo->id) }}"
                                          method="POST"
                                          class="d-inline delete-form" data-name="{{ $canBo->nguoiDung->ho_ten }}">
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
            $('#staff-table').DataTable({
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

            // Auto-submit form when selecting a department
            $('#phong_ban_id').change(function () {
                $('#filter-form').submit();
            });

            // Confirm delete
            $('.delete-form').on('submit', function (e) {
                e.preventDefault();
                const name = $(this).data('name');

                if (confirm(`Bạn có chắc chắn muốn xóa cán bộ "${name}" không? Hành động này không thể hoàn tác!`)) {
                    this.submit();
                }
            });
        });
    </script>
@endpush
