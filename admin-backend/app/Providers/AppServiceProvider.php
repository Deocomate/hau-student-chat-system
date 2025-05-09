<?php

namespace App\Providers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Collection;

// Thêm Collection để làm việc với kết quả DB dễ dàng hơn

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * Trong phương thức boot, chúng ta lấy dữ liệu chung cần thiết cho các view
     * và chia sẻ chúng bằng View::share().
     */
    public function boot(): void
    {
    }

}
