# Mèo rước Dê

Trang đám cưới của Minh & Hồng: cuộn truyện 7 hồi, photobooth, album, lời chúc, cây điều ước, gieo quẻ.

## Chạy trên máy
    npm install
    npm run dev        # http://localhost:3000

Cần file `.env.local` (xem `.env.example`): `MONGODB_URI`, `UPLOADTHING_TOKEN`, `ADMIN_KEY`.
File này chứa mật khẩu, không đưa lên git.

## Đưa lên mạng (Vercel)
1. Đẩy code lên GitHub, rồi Import project trên vercel.com.
2. Thêm 3 biến môi trường như trong `.env.local`.
3. MongoDB Atlas > Network Access: cho phép `0.0.0.0/0` (Vercel không có IP cố định).
4. Deploy, rồi tạo mã QR từ link để in ra bàn tiệc.

Nếu chạy trên máy báo `querySrv ECONNREFUSED`, thêm `DNS_SERVERS=8.8.8.8,1.1.1.1` vào `.env.local`.

Camera chỉ hoạt động trên https (hoặc localhost).

## Quản lý
Vào `/quan-ly`, nhập `ADMIN_KEY` để xóa nội dung xấu, xem điều ước kín và thêm ảnh thật vào từng hồi.

## Sửa nội dung
- Ngày lễ: `lib/config.js`
- Lời dẫn từng hồi: `app/page.js`
- Trò chơi, câu chuyện: `components/Games.js`
- Quẻ: `lib/que.js`
- Nhân vật: `lib/art.js`, khung ảnh: `lib/frames.js`
