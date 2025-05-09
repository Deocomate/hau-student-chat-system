/** @type {import('tailwindcss').Config} */
module.exports = {
    // ... các cấu hình khác của bạn (darkMode, content, etc.)
    theme: {
        container: {
            // ... cấu hình container nếu có
        }, extend: {
            colors: {
                // --- Màu sắc HAU đã có ---
                'hau-blue': { // Đổi tên màu xanh gốc cho rõ ràng hơn (tùy chọn)
                    DEFAULT: '#005bac', // Thay bằng mã màu HEX chính xác của màu xanh gốc nếu có
                    '600': '#005bac', // Giả định màu gốc là shade 600
                    '700': '#004a8c', // Sắc thái đậm hơn cho hover/active
                    // Thêm các sắc thái khác nếu cần (50, 100, ..., 900)
                },

                // --- Màu sắc HAU mới bổ sung ---
                'hau-cyan': { // Đặt tên cho màu xanh mới
                    DEFAULT: '#00a0e9', // Thay bằng mã màu HEX chính xác nếu có (đây là màu ước lượng)
                    '500': '#00a0e9', // Giả định màu này là shade 500
                    '600': '#0091d1', // Sắc thái đậm hơn
                },
                'hau-grey': { // Đặt tên cho màu xám mới
                    DEFAULT: '#808080', // Thay bằng mã màu HEX chính xác nếu có (đây là màu ước lượng)
                    '500': '#808080', // Giả định màu này là shade 500
                    '400': '#a0a0a0', // Sắc thái nhạt hơn
                    '600': '#606060', // Sắc thái đậm hơn
                },

                // --- Cấu hình màu sắc của shadcn/ui (giữ nguyên hoặc tùy chỉnh) ---
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))", // Có thể trỏ var(--primary) sang màu hau-blue của bạn trong globals.css
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))", // Có thể trỏ var(--secondary) sang màu hau-grey hoặc hau-cyan
                    foreground: "hsl(var(--secondary-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))", // Có thể trỏ var(--accent) sang màu hau-cyan
                    foreground: "hsl(var(--accent-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))",
                },
                card: {
                    DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))",
                },
            }, borderRadius: {
                // ... cấu hình borderRadius nếu có
            }, keyframes: {
                // ... cấu hình keyframes nếu có
            }, animation: {
                // ... cấu hình animation nếu có
            },
        },
    }, plugins: [require("tailwindcss-animate")], // Giữ plugin của shadcn/ui
}
