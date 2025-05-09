@extends('admin.layouts.main')

@section('title', 'Chi tiết nhóm: ' . $nhom->ten_nhom)

@section('content')
<div class="container-fluid">
    <!-- Flash messages -->
    @include('admin.partials.alert')

    <div class="row">
        <div class="col-md-4">
            <!-- Profile Image -->
            <div class="card card-primary card-outline">
                <div class="card-body box-profile">
                    <div class="text-center">
                        @if($nhom->anh_dai_dien_nhom)
                            <img class="profile-user-img img-fluid img-circle"
                                src="{{ $nhom->anh_dai_dien_nhom }}"
                                alt="{{ $nhom->ten_nhom }}" style="width:150px;height:150px;object-fit:cover;">
                        @else
                            <div class="profile-user-img img-fluid img-circle bg-primary d-flex align-items-center justify-content-center"
                                style="width:150px;height:150px;margin:0 auto;">
                                <span class="text-white font-weight-bold" style="font-size:60px;">
                                    {{ strtoupper(substr($nhom->ten_nhom, 0, 1)) }}
                                </span>
                            </div>
                        @endif
                    </div>

                    <h3 class="profile-username text-center">{{ $nhom->ten_nhom }}</h3>

                    <p class="text-muted text-center">
                        @if($nhom->loai_nhom === 'cong_khai')
                            <span class="badge badge-success">Công khai</span>
                        @else
                            <span class="badge badge-warning">Riêng tư</span>
                        @endif
                    </p>

                    @if($nhom->mo_ta)
                        <div class="border-top pt-3 mt-3">
                            <strong><i class="fas fa-book mr-1"></i> Mô tả</strong>
                            <p class="text-muted">{{ $nhom->mo_ta }}</p>
                        </div>
                    @endif

                    <div class="border-top pt-3 mt-3">
                        <strong><i class="fas fa-calendar-alt mr-1"></i> Ngày tạo</strong>
                        <p class="text-muted">{{ date('d/m/Y H:i', strtotime($nhom->ngay_tao)) }}</p>
                    </div>

                    <div class="border-top pt-3 mt-3">
                        <strong><i class="fas fa-user mr-1"></i> Người tạo</strong>
                        <p class="text-muted">{{ $nhom->nguoiTao->ho_ten ?? 'N/A' }}</p>
                    </div>

                    <div class="border-top pt-3 mt-3">
                        <strong><i class="fas fa-users mr-1"></i> Số lượng thành viên</strong>
                        <p class="text-muted">{{ count($nhom->danhSachThanhVienNhom) }}</p>
                    </div>
                </div>
                <!-- /.card-body -->
            </div>
            <!-- /.card -->

            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Thao tác</h3>
                </div>
                <div class="card-body">
                    <a href="{{ route('admin.nhom.edit', $nhom->id) }}" class="btn btn-info btn-block">
                        <i class="fas fa-edit"></i> Sửa thông tin nhóm
                    </a>
                    <form action="{{ route('admin.nhom.destroy', $nhom->id) }}" method="POST"
                          class="mt-3 delete-form" data-name="{{ $nhom->ten_nhom }}">
                        @csrf
                        @method('DELETE')
                        <button type="submit" class="btn btn-danger btn-block">
                            <i class="fas fa-trash"></i> Xóa nhóm
                        </button>
                    </form>
                </div>
            </div>
        </div>
        <!-- /.col -->
        <div class="col-md-8">
            <div class="card">
                <div class="card-header p-2">
                    <h3 class="card-title">Danh sách thành viên</h3>
                </div><!-- /.card-header -->
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-bordered table-striped" id="members-table">
                            <thead>
                                <tr>
                                    <th>Họ tên</th>
                                    <th>Email</th>
                                    <th>Vai trò</th>
                                    <th>Ngày tham gia</th>
                                </tr>
                            </thead>
                            <tbody>
                                @forelse($nhom->danhSachThanhVienNhom as $thanhVien)
                                    <tr>
                                        <td>
                                            {{ $thanhVien->nguoiDung->ho_ten ?? 'N/A' }}
                                            @if($thanhVien->nguoi_dung_id == $nhom->nguoi_tao_id)
                                                <span class="badge badge-primary ml-2">Người tạo</span>
                                            @endif
                                        </td>
                                        <td>{{ $thanhVien->nguoiDung->email ?? 'N/A' }}</td>
                                        <td>
                                            @php
                                                $vaiTro = $thanhVien->vai_tro_trong_nhom;
                                                $badgeClass = 'badge-secondary';
                                                $displayVaiTro = 'Thành viên';

                                                if ($vaiTro === 'quan_tri_vien') {
                                                    $badgeClass = 'badge-danger';
                                                    $displayVaiTro = 'Quản trị viên';
                                                } elseif ($vaiTro === 'moderator') {
                                                    $badgeClass = 'badge-info';
                                                    $displayVaiTro = 'Điều hành viên';
                                                }
                                            @endphp
                                            <span class="badge {{ $badgeClass }}">{{ $displayVaiTro }}</span>
                                        </td>
                                        <td>{{ date('d/m/Y H:i', strtotime($thanhVien->ngay_tham_gia)) }}</td>
                                    </tr>
                                @empty
                                    <tr>
                                        <td colspan="4" class="text-center">Không có thành viên nào.</td>
                                    </tr>
                                @endforelse
                            </tbody>
                        </table>
                    </div>
                </div><!-- /.card-body -->
            </div>
            <!-- /.card -->

            <div class="card">
                <div class="card-header p-2">
                    <h3 class="card-title">Lịch sử hoạt động</h3>
                </div><!-- /.card-header -->
                <div class="card-body">
                    <div class="timeline">
                        <div>
                            <i class="fas fa-user-plus bg-primary"></i>
                            <div class="timeline-item">
                                <span class="time"><i class="fas fa-clock"></i> {{ date('d/m/Y H:i', strtotime($nhom->ngay_tao)) }}</span>
                                <h3 class="timeline-header"><strong>{{ $nhom->nguoiTao->ho_ten ?? 'Người dùng' }}</strong> đã tạo nhóm</h3>
                            </div>
                        </div>

                        <!-- You can add more timeline items for group activities here -->

                        <div>
                            <i class="fas fa-clock bg-gray"></i>
                        </div>
                    </div>
                </div><!-- /.card-body -->
            </div>
            <!-- /.card -->
        </div>
        <!-- /.col -->
    </div>
    <!-- /.row -->
</div>
@endsection

@push('scripts')
<script>
    $(function() {
        // Initialize DataTable
        $('#members-table').DataTable({
            "paging": true,
            "lengthChange": false,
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

            if (confirm(`Bạn có chắc chắn muốn xóa nhóm "${name}" không? Hành động này không thể hoàn tác!`)) {
                this.submit();
            }
        });
    });
</script>
@endpush
