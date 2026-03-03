# Image Card Gallery

Website quản lý ảnh với Next.js, shadcn UI và animations đẹp mắt.

## Tính năng

✨ **Tính năng chính:**
- 🎴 Tạo và quản lý cards
- 📸 Paste ảnh trực tiếp từ clipboard
- 🔍 Tìm kiếm và lọc cards
- 🔎 Zoom ảnh khi click
- 🗑️ Xóa cards và ảnh
- ✨ Animations mượt mà với Framer Motion
- 🎨 Giao diện đẹp với shadcn UI

## Cài đặt

1. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

2. **Chạy development server:**
   ```bash
   npm run dev
   ```

3. **Mở trình duyệt:**
   Truy cập [http://localhost:3000](http://localhost:3000)

## Hướng dẫn sử dụng

### Tạo Card mới
1. Click nút **"Thêm Card"**
2. Nhập tên cho card
3. Click **"Tạo Card"**

### Thêm ảnh vào Card
Có 2 cách để thêm ảnh:

**Cách 1: Upload file**
- Click vào button **"Thêm ảnh"** trong card
- Chọn ảnh từ máy tính

**Cách 2: Paste từ clipboard**
- Copy ảnh (Ctrl+C hoặc right-click > Copy image)
- Click vào link **"Hoặc nhấn để paste từ clipboard"**
- Ảnh sẽ được thêm vào card

### Xem ảnh phóng to
- Click vào bất kỳ ảnh nào trong card
- Ảnh sẽ zoom to ra
- Click bên ngoài hoặc nút X để đóng

### Tìm kiếm Cards
- Nhập tên card vào ô tìm kiếm
- Kết quả sẽ được lọc tự động

### Xóa Card hoặc Ảnh
- **Xóa card:** Hover vào card và click icon thùng rác ở góc trên
- **Xóa ảnh:** Hover vào ảnh và click nút X nhỏ ở góc

## Công nghệ sử dụng

- ⚡ **Next.js 14** - React Framework
- 🎨 **Tailwind CSS** - Styling
- 🧩 **shadcn UI** - UI Components
- ✨ **Framer Motion** - Animations
- 🔧 **TypeScript** - Type Safety
- 🎯 **Lucide Icons** - Beautiful Icons

## Scripts

```bash
npm run dev      # Chạy development server
npm run build    # Build production
npm run start    # Chạy production server
npm run lint     # Kiểm tra code quality
```

## Cấu trúc thư mục

```
app-meta-lol/
├── app/
│   ├── globals.css      # Global styles
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Main page
├── components/
│   └── ui/              # shadcn UI components
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       └── input.tsx
├── lib/
│   └── utils.ts         # Utility functions
└── package.json
```

## Lưu ý

- Ảnh được lưu trong bộ nhớ trình duyệt (object URLs)
- Khi refresh trang, dữ liệu sẽ bị mất
- Để lưu trữ lâu dài, cần thêm backend hoặc localStorage

## Phát triển thêm

Có thể mở rộng với:
- 💾 LocalStorage để lưu dữ liệu
- 🗄️ Database backend (MongoDB, PostgreSQL)
- ☁️ Upload ảnh lên cloud (Cloudinary, S3)
- 🏷️ Tags và categories
- 🎭 Drag & drop để sắp xếp
- 📱 Responsive tốt hơn cho mobile

---

Made with ❤️ using Next.js and shadcn UI
