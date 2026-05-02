# NX Platform

API Hub · Bot Hosting · Auto Quests · Auth System

## Cấu trúc project

```
nx-platform/
├── server.js              # Entry point
├── package.json
├── render.yaml            # Deploy config
├── store.js               # In-memory DB
├── middleware/
│   └── auth.js            # API key + login middleware
├── routes/
│   ├── auth.js            # Đăng ký, đăng nhập, key management
│   ├── note.js            # Note API
│   ├── cap.js             # Facebook screenshot API
│   ├── voice.js           # Text-to-Speech API
│   ├── quests.js          # Discord Auto-Quests API
│   └── bothosting.js      # Bot-hosting.net claim API
└── public/
    ├── index.html         # Bio page (trang chủ)
    ├── css/
    │   └── nx.css         # Shared dark theme CSS
    ├── js/
    │   └── nx-core.js     # Shared JS utils
    └── pages/
        ├── api.html       # API Documentation
        ├── bothosting.html # Bot Hosting UI
        ├── quests.html    # Auto Quests UI
        ├── auth.html      # Đăng nhập / Đăng ký
        ├── profile.html   # Tài khoản cá nhân
        └── admin.html     # Admin Panel
```

## Deploy lên Render.com

### Bước 1 — Push lên GitHub
```bash
git init
git add .
git commit -m "NX Platform init"
git remote add origin https://github.com/YOUR_USERNAME/nx-platform.git
git push -u origin main
```

### Bước 2 — Tạo Web Service trên Render
1. Vào [render.com](https://render.com) → **New** → **Web Service**
2. Connect GitHub repo vừa tạo
3. Render tự detect `render.yaml` → điền tự động:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** `Node`
4. Click **Create Web Service**
5. Đợi deploy xong (~2-3 phút)

### Bước 3 — Cấu hình sau deploy
- URL sẽ là: `https://nx-platform.onrender.com`
- Cập nhật Base URL trong `/pages/api.html` nếu cần
- Đăng nhập admin: ID `admin` / pass `admin123`
- **Đổi mật khẩu admin ngay sau khi đăng nhập!**

---

## API Endpoints

### Auth
| Method | Path | Mô tả |
|--------|------|-------|
| POST | `/api/auth/register` | Đăng ký tài khoản |
| POST | `/api/auth/login` | Đăng nhập |
| GET  | `/api/auth/me` | Thông tin tài khoản |
| POST | `/api/auth/activate` | Kích hoạt API Key |
| POST | `/api/auth/keys/generate` | Tạo key (admin) |
| GET  | `/api/auth/keys/all` | Danh sách key (admin) |
| DELETE | `/api/auth/keys/:v` | Xoá key (admin) |
| GET  | `/api/auth/users/all` | Danh sách user (admin) |
| DELETE | `/api/auth/users/:id` | Xoá user (admin) |
| POST | `/api/auth/admins/add` | Thêm admin (admin) |
| DELETE | `/api/auth/admins/:id` | Xoá admin (admin) |

### Note API *(cần api_key)*
| Method | Path | Mô tả |
|--------|------|-------|
| POST | `/api/note/create` | Tạo ghi chú |
| GET  | `/api/note/:uuid` | Đọc ghi chú |
| PUT  | `/api/note/:uuid` | Cập nhật ghi chú |
| DELETE | `/api/note/:uuid` | Xoá ghi chú |

### Cap API *(cần api_key)*
| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/api/cap/screenshot/:uid/:cookies` | Facebook profile HTML |

### Voice API *(cần api_key)*
| Method | Path | Mô tả |
|--------|------|-------|
| POST | `/api/voice/tts` | Text → MP3 stream |

### Auto-Quests API *(cần api_key)*
| Method | Path | Mô tả |
|--------|------|-------|
| POST | `/api/quests/run` | Chạy 1 Discord token |
| POST | `/api/quests/run-multi` | Chạy nhiều token đồng thời |

### Bot Hosting API
| Method | Path | Mô tả |
|--------|------|-------|
| GET  | `/api/bothosting/info` | Thông tin tài khoản |
| POST | `/api/bothosting/claim` | Claim xu tự động |

---

## Lưu ý

- **In-memory store**: Data reset mỗi khi Render restart (free tier ngủ sau 15p). Nếu cần persistent data thì tích hợp MongoDB Atlas.
- **Bot Hosting**: Cần captcha API key (YesCaptcha hoặc 2Captcha) để claim xu tự động.
- **Auto Quests**: Discord token phải còn hiệu lực. Quest hoàn thành mất 5-30 phút/token tùy loại quest.
- **Free tier Render**: Service ngủ sau 15 phút không có request, wake-up mất ~30s.
