# Học Từ Đường AI (SafeSchool Go)

Bộ mã nguồn & cấu hình hoàn chỉnh sẵn sàng đẩy lên **GitHub** và deploy trực tiếp trên **Render** (hỗ trợ cả **Web Service bảo mật khóa Gemini API** lẫn **Static Site**).

## 1. Cấu trúc thư mục
- `package.json`: Khai báo dependencies (React 18, Vite 5, Lucide Icons, Express 4) và scripts `build`, `start`.
- `vite.config.js`: Cấu hình biên dịch React ra thư mục `dist/` và proxy `/api` khi chạy local.
- `server.js`: Máy chủ Node.js/Express phục vụ giao diện `dist/` kèm endpoint bảo mật `POST /api/gemini` (tự động chuyển sang chế độ Mô phỏng Sư phạm AI nếu chưa cấu hình `GEMINI_API_KEY`).
- `render.yaml`: File cấu hình Render Blueprint giúp tự động điền toàn bộ lệnh Build/Start chỉ với 1 cú nhấp.
- `public/_redirects`: Hỗ trợ điều hướng SPA khi deploy dạng Static Site.
- `src/App.jsx`: Mã nguồn Web-App Prototype đầy đủ 5 phân hệ tương tác (bạn có thể giữ nguyên hoặc ghi đè bằng bản `App.jsx` tùy chỉnh của riêng bạn).

## 2. Chạy thử trên máy tính (Local)
```bash
npm install
npm run build
npm start
```
Mở trình duyệt tại `http://localhost:3000`.

## 3. Đẩy lên GitHub & Deploy trên Render

### Bước 1: Đẩy toàn bộ file trong thư mục này lên GitHub
Đảm bảo file `package.json` nằm ngay ở cấp thư mục gốc của Repository:
```bash
git init
git add .
git commit -m "Initial deploy SafeSchool Go"
git branch -M main
git remote add origin https://github.com/<TEN_GITHUB>/<TEN_REPO>.git
git push -u origin main
```

### Bước 2: Deploy trên Render (Chọn 1 trong 2 cách)
- **Cách 1 — Tự động bằng Blueprint (`render.yaml`):**
  Vào Render -> **New +** -> **Blueprint** -> chọn Repo GitHub -> nhập `GEMINI_API_KEY` (hoặc để trống nếu chạy chế độ mô phỏng) -> bấm **Apply**.
- **Cách 2 — Cấu hình thủ công Web Service:**
  - **Build Command:** `npm install && npm run build`
  - **Start Command:** `npm start`
  - **Environment Variables:** `GEMINI_API_KEY` = `<khóa API lấy tại aistudio.google.com>`
