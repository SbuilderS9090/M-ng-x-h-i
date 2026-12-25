# Mạng Xã Hội Sinh Viên

Ứng dụng di động **Mạng xã hội sinh viên** xây dựng bằng **React Native (Expo SDK 58)** kết hợp **Node.js + Express + MongoDB + JWT + Cloudinary**.

## Cấu trúc thư mục

- `backend/` — RESTful API (Node.js, Express 5, Mongoose, JWT, bcrypt, Multer + Cloudinary/local upload).
- `AppDauTien/` — Ứng dụng Mobile Expo (React Navigation Stack & Bottom Tabs, AsyncStorage, Axios, ImagePicker, Camera QR, QR Code SVG, Local Notifications).

## Hướng dẫn chạy Backend

```bash
cd backend
npm install
# Chỉnh sửa .env nếu dùng MongoDB Atlas hoặc Cloudinary (mặc định dùng MongoDB local 127.0.0.1:27017 và lưu ảnh tại /uploads)
npm run dev
```

Tài khoản mẫu được tự động khởi tạo lần đầu:
- **Email:** `minhanh@sv.edu.vn` (hoặc MSSV `22520001`)
- **Mật khẩu:** `123456`

## Hướng dẫn chạy Frontend (Expo Go)

```bash
cd AppDauTien
npm install
npx expo start
```

- Quét mã QR bằng **Expo Go** trên điện thoại cùng mạng Wi-Fi (ứng dụng tự suy ra IP máy tính từ Expo Dev Server, hoặc có thể chỉnh trực tiếp tại màn hình Đăng nhập -> *Cấu hình địa chỉ Backend*).

## Đóng gói file `.apk` (EAS Build)

```bash
cd AppDauTien
npx eas-cli@latest build -p android --profile preview
```
