<ul class="nav nav-pills nav-sidebar flex-column" data-widget="treeview" role="menu"
    data-accordion="false">

    <!-- ADMIN BASE -->
    <li class="nav-header">Quản lý HauChat</li>
    {{-- Quản lý Tổ chức --}}
    <x-menus.menu-bar icon="fas fa-sitemap" name="Tổ chức" route="#">
        <x-menus.menu-item name="Khoa" :route="route('admin.khoa.index')"/>
        <x-menus.menu-item name="Ngành" :route="route('admin.nganh.index')"/>
        <x-menus.menu-item name="Lớp học" :route="route('admin.lop-hoc.index')"/>
        <x-menus.menu-item name="Phòng ban" :route="route('admin.phong-ban.index')"/>
        {{-- <x-menus.menu-item name="Phòng ban" :route="route('admin.phong-ban.index')"/> --}}
    </x-menus.menu-bar>

    {{-- Quản lý Người dùng --}}
    <x-menus.menu-bar icon="fas fa-users" name="Người dùng" route="#">
        {{-- <x-menus.menu-item name="Tài khoản" :route="route('admin.nguoi-dung.index')"/> --}}
        <x-menus.menu-item name="Sinh viên" :route="route('admin.sinh-vien.index')"/>
        <x-menus.menu-item name="Cán bộ phòng ban" :route="route('admin.can-bo-phong-ban.index')"/>
    </x-menus.menu-bar>

    {{-- Quản lý Nhóm --}}
    <x-menus.menu-bar icon="fas fa-user-friends" name="Nhóm" :route="route('admin.nhom.index')">
        <x-menus.menu-item name="Danh sách nhóm" :route="route('admin.nhom.index')"/>
    </x-menus.menu-bar>

</ul>
