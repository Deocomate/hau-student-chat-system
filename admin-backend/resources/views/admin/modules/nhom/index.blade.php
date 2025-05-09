@extends('admin.layouts.main')

@section('title', 'Quản lý Nhóm')

@section('content')
<div class="container-fluid">
    <div class="row">
        <div class="col-12">
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Danh sách Nhóm</h3>
                    <div class="card-tools">
                        <a href="{{ route('admin.nhom.create') }}" class="btn btn-primary">
                            <i class="fas fa-plus-circle"></i> Thêm Nhóm mới
                        </a>
                    </div>
                </div>
                <!-- /.card-header -->
                <div class="card-body">
                    @include('admin.partials.alert')

                    <table id="nhom-table" class="table table-bordered table-striped">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Tên nhóm</th>
                                <th>Loại nhóm</th>
                                <th>Người tạo</th>
                                <th>Ngày tạo</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach($danhSachNhom as $nhom)
                            <tr>
                                <td>{{ $nhom->id }}</td>
                                <td>
                                    <div class="d-flex align-items-center">
                                        @if($nhom->anh_dai_dien_nhom)
                                            <img src="{{ $nhom->anh_dai_dien_nhom }}" class="img-circle mr-2" style="width: 40px; height: 40px;" alt="Ảnh đại diện">
                                        @else
                                            <div class="img-circle mr-2 d-flex align-items-center justify-content-center bg-info" style="width: 40px; height: 40px;">
                                                <i class="fas fa-users"></i>
                                            </div>
                                        @endif
                                        {{ $nhom->ten_nhom }}
                                    </div>
                                </td>
                                <td>
                                    @if($nhom->loai_nhom === 'cong_khai')
                                        <span class="badge badge-success">Công khai</span>
                                    @else
                                        <span class="badge badge-warning">Riêng tư</span>
                                    @endif
                                </td>
                                <td>{{ $nhom->nguoiTao->ho_ten ?? 'N/A' }}</td>
                                <td>{{ $nhom->ngay_tao ? \Carbon\Carbon::parse($nhom->ngay_tao)->format('d/m/Y H:i') : 'N/A' }}</td>
                                <td>
                                    <div class="btn-group">
                                        <a href="{{ route('admin.nhom.show', $nhom->id) }}" class="btn btn-info btn-sm">
                                            <i class="fas fa-eye"></i>
                                        </a>
                                        <a href="{{ route('admin.nhom.edit', $nhom->id) }}" class="btn btn-primary btn-sm">
                                            <i class="fas fa-edit"></i>
                                        </a>
                                        <button type="button" class="btn btn-danger btn-sm"
                                                onclick="confirmDelete('{{ route('admin.nhom.destroy', $nhom->id) }}')">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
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
    <!-- /.row -->
</div>

<!-- Modal confirm delete -->
<div class="modal fade" id="deleteModal" tabindex="-1" role="dialog" aria-labelledby="deleteModalLabel" aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="deleteModalLabel">Xác nhận xóa</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <div class="modal-body">
                Bạn có chắc chắn muốn xóa nhóm này không? Tất cả thành viên và tin nhắn trong nhóm sẽ bị xóa.
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-dismiss="modal">Hủy</button>
                <form id="delete-form" action="" method="POST">
                    @csrf
                    @method('DELETE')
                    <button type="submit" class="btn btn-danger">Xóa</button>
                </form>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
    $(function () {
        $('#nhom-table').DataTable({
            "paging": true,
            "lengthChange": true,
            "searching": true,
            "ordering": true,
            "info": true,
            "autoWidth": false,
            "responsive": true,
            "language": {
                "search": "Tìm kiếm:",
                "lengthMenu": "Hiển thị _MENU_ mục",
                "zeroRecords": "Không tìm thấy dữ liệu",
                "info": "Hiển thị _START_ đến _END_ của _TOTAL_ mục",
                "infoEmpty": "Hiển thị 0 đến 0 của 0 mục",
                "infoFiltered": "(lọc từ _MAX_ mục)",
                "paginate": {
                    "first": "Đầu",
                    "last": "Cuối",
                    "next": "Sau",
                    "previous": "Trước"
                }
            }
        });
    });

    function confirmDelete(url) {
        $('#delete-form').attr('action', url);
        $('#deleteModal').modal('show');
    }
</script>
@endpush
