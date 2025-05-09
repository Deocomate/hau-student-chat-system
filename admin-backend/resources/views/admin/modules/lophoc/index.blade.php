@extends('admin.layouts.main')

@section('title', 'Quản lý Lớp học')

@section('content')
    <div class="card">
        <div class="card-header">
            <h3 class="card-title">Danh sách Lớp học</h3>
        </div>
        <div class="card-body">
            {{-- Form chọn Khoa và Ngành --}}
            <form method="GET" action="{{ route('admin.lop-hoc.index') }}" id="formFilterSelect" class="mb-3">
                <div class="row">
                    {{-- Chọn Khoa --}}
                    <div class="col-md-4">
                        <div class="form-group">
                            <label for="khoa_id">Chọn Khoa:</label>
                            <select name="khoa_id" id="khoa_id" class="form-control"
                                onchange="// Reset ngành và submit form
                                document.getElementById('nganh_id').value = '';
                                document.getElementById('formFilterSelect').submit();">
                                <option value="">-- Chọn Khoa --</option>
                                @foreach ($danhSachKhoa as $khoa)
                                    <option value="{{ $khoa->id }}"
                                        {{ $selectedKhoaId == $khoa->id ? 'selected' : '' }}>
                                        {{ $khoa->ten_khoa }}
                                    </option>
                                @endforeach
                            </select>
                        </div>
                    </div>

                    {{-- Chọn Ngành (chỉ hiển thị khi đã chọn Khoa) --}}
                    <div class="col-md-4">
                        <div class="form-group">
                            <label for="nganh_id">Chọn Ngành:</label>
                            <select name="nganh_id" id="nganh_id" class="form-control"
                                {{ !$selectedKhoaId ? 'disabled' : '' }}
                                onchange="document.getElementById('formFilterSelect').submit();">
                                <option value="">-- {{ $selectedKhoaId ? 'Chọn Ngành' : 'Chọn Khoa trước' }} --
                                </option>
                                @if ($selectedKhoaId)
                                    @foreach ($danhSachNganh as $nganh)
                                        <option value="{{ $nganh->id }}"
                                            {{ $selectedNganhId == $nganh->id ? 'selected' : '' }}>
                                            {{ $nganh->ten_nganh }}
                                        </option>
                                    @endforeach
                                @endif
                            </select>
                        </div>
                    </div>

                    {{-- Nút Thêm Lớp --}}
                    <div class="col-md-4 d-flex align-items-end">
                        @if ($selectedKhoaId && $selectedNganhId)
                            <a href="{{ route('admin.lop-hoc.create', ['khoa_id' => $selectedKhoaId, 'nganh_id' => $selectedNganhId]) }}"
                                class="btn btn-primary mb-3">
                                <i class="fas fa-plus mr-1"></i> Thêm Lớp học
                            </a>
                        @else
                            <a href="#" class="btn btn-primary mb-3 disabled" aria-disabled="true">
                                <i class="fas fa-plus mr-1"></i> Thêm Lớp học (Chọn Khoa và Ngành trước)
                            </a>
                        @endif
                    </div>
                </div>
            </form>

            {{-- Hiển thị thông báo lỗi chung --}}
            @include('admin.partials.alert')

            {{-- Bảng hiển thị danh sách Lớp học --}}
            @if ($selectedKhoaId && $selectedNganhId)
                @if ($danhSachLopHoc->isNotEmpty())
                    <table id="lopHocTable" class="table table-bordered table-striped">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Mã Lớp</th>
                                <th>Tên Lớp</th>
                                <th>Ngày Tạo</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($danhSachLopHoc as $index => $lopHoc)
                                <tr>
                                    <td>{{ $index + 1 }}</td>
                                    <td>{{ $lopHoc->ma_lop }}</td>
                                    <td>{{ $lopHoc->ten_lop }}</td>
                                    <td>{{ $lopHoc->ngay_tao->format('d/m/Y H:i:s') }}</td>
                                    <td>
                                        <a href="{{ route('admin.lop-hoc.edit', $lopHoc->id) }}"
                                            class="btn btn-info btn-sm">
                                            <i class="fas fa-edit"></i> Sửa
                                        </a>
                                        <form action="{{ route('admin.lop-hoc.destroy', $lopHoc->id) }}" method="POST"
                                            style="display: inline-block;"
                                            onsubmit="return confirm('Bạn có chắc chắn muốn xóa lớp học này?');">
                                            @csrf
                                            @method('DELETE')
                                            {{-- Truyền lại ID để redirect sau khi xóa --}}
                                            <input type="hidden" name="khoa_id_redirect" value="{{ $selectedKhoaId }}">
                                            <input type="hidden" name="nganh_id_redirect" value="{{ $selectedNganhId }}">
                                            <button type="submit" class="btn btn-danger btn-sm">
                                                <i class="fas fa-trash"></i> Xóa
                                            </button>
                                        </form>
                                    </td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                @else
                    <p class="text-center">Ngành này chưa có lớp học nào. <a
                            href="{{ route('admin.lop-hoc.create', ['khoa_id' => $selectedKhoaId, 'nganh_id' => $selectedNganhId]) }}">Thêm
                            lớp học mới</a>.</p>
                @endif
            @elseif ($selectedKhoaId)
                <p class="text-center">Vui lòng chọn một ngành để xem danh sách lớp học.</p>
            @else
                <p class="text-center">Vui lòng chọn Khoa và Ngành để xem danh sách lớp học.</p>
            @endif
        </div>
    </div>
@endsection

@push('scripts')
    <script>
        $(function() {
            // Khởi tạo DataTable chỉ khi bảng tồn tại
            if ($('#lopHocTable').length) {
                $("#lopHocTable").DataTable({
                    "responsive": true,
                    "lengthChange": false,
                    "autoWidth": false,
                    "buttons": ["copy", "csv", "excel", "pdf", "print", "colvis"],
                    "language": {
                        "url": "//cdn.datatables.net/plug-ins/1.10.25/i18n/Vietnamese.json"
                    }
                }).buttons().container().appendTo('#lopHocTable_wrapper .col-md-6:eq(0)');
            }
        });
    </script>
@endpush
