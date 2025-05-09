import { AuthProvider } from "@/contexts/AuthContext"; // Import AuthProvider
import "@/assets/css/globals.css";
import { Toaster } from "sonner";

export const metadata = {
    title: "Hau Alo", description: "Ứng dụng liên lạc sinh viên - Trường đại học Kiến Trúc Hà Nội",
};

export default function RootLayout({ children }) {
    return (<html lang="vi">
        <body>
            <AuthProvider>
                {children}
                <Toaster />
            </AuthProvider>
        </body>
    </html>);
}
