<?php

use App\Http\Controllers\Auth\AuthenticationController;
use App\Http\Middleware\AuthenticationMiddleware;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HauChatControllers\Admin\KhoaController;
use App\Http\Controllers\HauChatControllers\Admin\PhongBanController;
use App\Http\Controllers\HauChatControllers\Admin\NganhController;
use App\Http\Controllers\HauChatControllers\Admin\LopHocController;
use App\Http\Controllers\HauChatControllers\Admin\NhomController;
use App\Http\Controllers\HauChatControllers\Admin\SinhVienController;
use App\Http\Controllers\HauChatControllers\Admin\CanBoPhongBanController;
use App\Http\Controllers\HauChatControllers\Admin\ThanhVienNhomController;

Route::get("/", function () {
    return to_route("admin.khoa.index");
});

// Auth
Route::get('/admin/login', [AuthenticationController::class, "login"])->name("admin.login");
Route::get('/admin/logout', [AuthenticationController::class, "logout"])->name("admin.logout");
Route::post('/admin/authenticate', [AuthenticationController::class, "authenticate"])->name("admin.authenticate");

Route::prefix('admin')->name("admin.")->middleware(AuthenticationMiddleware::class)->group(function () {
    Route::resource('khoa', KhoaController::class);
    Route::resource('phong-ban', PhongBanController::class);
    Route::resource('nganh', NganhController::class);
    Route::resource('lop-hoc', LopHocController::class);
    Route::resource('nhom', NhomController::class);
    Route::resource('sinh-vien', SinhVienController::class);
    Route::resource('can-bo-phong-ban', CanBoPhongBanController::class);
    Route::resource('thanh-vien-nhom', ThanhVienNhomController::class);
    Route::get('nhom/{nhom}/thanh-vien', [ThanhVienNhomController::class, 'listByNhom'])->name('thanh-vien-nhom.by-nhom');
});

// CK Plugin
Route::any('/ckfinder/connector', '\CKSource\CKFinderBridge\Controller\CKFinderController@requestAction')
    ->name('ckfinder_connector');

Route::any('/ckfinder/browser', '\CKSource\CKFinderBridge\Controller\CKFinderController@browserAction')
    ->name('ckfinder_browser');
