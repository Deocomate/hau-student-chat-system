@extends('admin.layouts.main')

@section('title', 'Quản lý Ngành')

@section('content')
    <div class="card">
        <div class="card-header">
            <h3 class="card-title">Danh sách Ngành</h3>
        </div>
        <div class="card-body">
            {{-- Form chọn Khoa --}}
            <form method="GET" action="{{ route('admin.nganh.index') }}" id="formKhoaSelect" class="mb-3">
                <div class="row">
                    <div class="col-md-4">
                        <div class="form-group">
                            <label for="khoa_id">Chọn Khoa:</label>
                            <select name="khoa_id" id="khoa_id" class="form-control" onchange="document.getElementById('formKhoaSelect').submit();">
                                <option value="">-- Chọn Khoa --</option>
                                @foreach ($danhSachKhoa as $khoa)
                                    <option value="{{ $khoa->id }}" {{ $selectedKhoaId == $khoa->id ? 'selected' : '' }}>
                                        {{ $khoa->ten_khoa }}
                                    </option>
                                @endforeach
                            </select>
                        </div>
                    </div>
                    <div class="col-md-8 d-flex align-items-end">
                        @if ($selectedKhoaId)
                            <a href="{{ route('admin.nganh.create', ['khoa_id' => $selectedKhoaId]) }}" class="btn btn-primary mb-3">
                                <i class="fas fa-plus mr-1"></i> Thêm Ngành
                            </a>
                        @else
                             <a href="#" class="btn btn-primary mb-3 disabled" aria-disabled="true">
                                <i class="fas fa-plus mr-1"></i> Thêm Ngành (Chọn khoa trước)
                            </a>
                        @endif
                    </div>
                </div>
            </form>

            {{-- Bảng hiển thị danh sách Ngành --}}
            @if ($selectedKhoaId)
                @if($danhSachNganh->isNotEmpty())
                    <table id="nganhTable" class="table table-bordered table-striped">
                        <thead>
                        <tr>
                            <th>STT</th>
                            <th>Mã Ngành</th>
                            <th>Tên Ngành</th>
                            <th>Ngày Tạo</th>
                            <th>Hành động</th>
                        </tr>
                        </thead>
                        <tbody>
                        @foreach ($danhSachNganh as $index => $nganh)
                            <tr>
                                <td>{{ $index + 1 }}</td>
                                <td>{{ $nganh->ma_nganh }}</td>
                                <td>{{ $nganh->ten_nganh }}</td>
                                <td>{{ $nganh->ngay_tao->format('d/m/Y H:i:s') }}</td>
                                <td>
                                    <a href="{{ route('admin.nganh.edit', $nganh->id) }}" class="btn btn-info btn-sm">
                                        <i class="fas fa-edit"></i> Sửa
                                    </a>
                                    <form action="{{ route('admin.nganh.destroy', $nganh->id) }}" method="POST" style="display: inline-block;" onsubmit="return confirm('Bạn có chắc chắn muốn xóa ngành này?');">
                                        @csrf
                                        @method('DELETE')
                                        {{-- Truyền lại khoa_id để redirect sau khi xóa --}}
                                        <input type="hidden" name="khoa_id_redirect" value="{{ $selectedKhoaId }}">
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
                    <p class="text-center">Khoa này chưa có ngành nào. <a href="{{ route('admin.nganh.create', ['khoa_id' => $selectedKhoaId]) }}">Thêm ngành mới</a>.</p>
                @endif
            @else
                <p class="text-center">Vui lòng chọn một khoa để xem danh sách ngành.</p>
            @endif
        </div>
    </div>
@endsection

@push('scripts')
    <script>
        $(function () {
            // Khởi tạo DataTable chỉ khi bảng tồn tại
            if ($('#nganhTable').length) {
                $("#nganhTable").DataTable({
                    "responsive": true,
                    "lengthChange": false,
                    "autoWidth": false,
                    "buttons": ["copy", "csv", "excel", "pdf", "print", "colvis"],
                    "language": {
                        "url": "//cdn.datatables.net/plug-ins/1.10.25/i18n/Vietnamese.json" // Đường dẫn tới file ngôn ngữ tiếng Việt
                    }
                }).buttons().container().appendTo('#nganhTable_wrapper .col-md-6:eq(0)');
            }
        });
    </script>
@endpush
