// src/pages/auth/LoginPage.jsx
'use client';

import React, {useState, useEffect} from 'react'; // Added useEffect
import Link from 'next/link';
import Image from 'next/image';
import {useRouter} from 'next/navigation';
import {useAuth} from '@/contexts/AuthContext';

// Import components from shadcn/ui
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/ui/card";

// Import the logo image
import hauLogo from '@/assets/images/hau-logo-primary.png';

function LoginPage() {
    const [maDangNhap, setMaDangNhap] = useState('');
    const [matKhau, setMatKhau] = useState('');
    const [error, setError] = useState('');
    const {login, loading, isAuthenticated} = useAuth(); // Get login, loading, and isAuthenticated state
    const router = useRouter();

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated && !loading) {
            console.log("Already authenticated, redirecting from login page...");
            router.push('/'); // Redirect to home/chat page
        }
    }, [isAuthenticated, loading, router]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(''); // Clear previous errors

        if (!maDangNhap || !matKhau) {
            setError('Vui lòng nhập đầy đủ mã đăng nhập và mật khẩu.');
            return;
        }

        try {
            const loginSuccess = await login({maDangNhap, matKhau}); // Call login from context
            if (loginSuccess) {
                console.log("Login successful, redirecting...");
                router.push('/'); // Redirect on successful login signal from context
            } else {
                // This case might not be reached if login throws an error, but included for completeness
                setError('Đăng nhập thất bại. Vui lòng thử lại.');
            }
        } catch (err) {
            // Handle errors thrown by the login function in AuthContext
            const errorMessage = err.response?.data?.message || err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.';
            setError(errorMessage);
            console.error("Login error caught in LoginPage:", err);
        }
    };

    // HAU primary blue color
    const hauPrimaryColor = "bg-blue-600";
    const hauPrimaryHoverColor = "hover:bg-blue-700";
    const hauPrimaryTextColor = "text-blue-600";
    const hauPrimaryTextHoverColor = "hover:text-blue-700";

    // Prevent rendering login form if already authenticated and redirecting
    if (isAuthenticated && !loading) {
        return <div>Đang chuyển hướng...</div>; // Or a loading spinner
    }

    return (<div
        className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-gray-50 to-blue-100 p-4">
        <Card className="w-full max-w-md shadow-lg border-t-4 border-blue-600">
            <CardHeader className="space-y-2 text-center">
                <div className="flex justify-center mb-4">
                    <Image
                        src={hauLogo}
                        alt="Logo Đại học Kiến trúc Hà Nội"
                        width={80}
                        height={80}
                        priority
                    />
                </div>
                <CardTitle className="text-2xl font-bold tracking-tight">
                    Đăng Nhập Hau Alo
                </CardTitle>
                <CardDescription>
                    Sử dụng tài khoản HAU ID của bạn để tiếp tục
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
                {error && (<div className="rounded-md border border-red-200 bg-red-50 p-3 text-center">
                    <p className="text-sm font-medium text-destructive">{error}</p>
                </div>)}
                <form onSubmit={handleSubmit} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="maDangNhap">Mã đăng nhập / Mã sinh viên</Label>
                        <Input
                            id="maDangNhap"
                            placeholder="Nhập mã sinh viên hoặc mã đăng nhập"
                            required
                            value={maDangNhap}
                            onChange={(e) => setMaDangNhap(e.target.value)}
                            className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            disabled={loading} // Disable input while loading
                            autoComplete="username" // Added autocomplete
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="matKhau">Mật khẩu</Label>
                        <Input
                            id="matKhau"
                            type="password"
                            placeholder="Nhập mật khẩu của bạn"
                            required
                            value={matKhau}
                            onChange={(e) => setMatKhau(e.target.value)}
                            className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            disabled={loading} // Disable input while loading
                            autoComplete="current-password" // Added autocomplete
                        />
                    </div>
                    <Button type="submit" className={`w-full ${hauPrimaryColor} ${hauPrimaryHoverColor} text-white`}
                            disabled={loading}>
                        {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                    </Button>
                </form>
            </CardContent>
            <CardFooter className="flex flex-col items-center space-y-2">
                <p className="text-center text-sm text-muted-foreground">
                    Chưa có tài khoản?{' '}
                    <Link href="/register"
                          className={`font-medium ${hauPrimaryTextColor} ${hauPrimaryTextHoverColor} hover:underline`}>
                        Đăng ký
                    </Link>
                </p>
                <Link href="/forgot-password"
                      className={`text-sm font-medium ${hauPrimaryTextColor} ${hauPrimaryTextHoverColor} hover:underline`}>
                    Quên mật khẩu?
                </Link>
            </CardFooter>
        </Card>
    </div>);
}

export default LoginPage;
