# Troubleshooting Guide - Notix Frontend

## Masalah yang Telah Diperbaiki

### 1. ✅ Tampilan Login Menabrak Clerk Component
**Masalah:** Card wrapper menimpa UI Clerk
**Solusi:** 
- Hapus card wrapper yang berlebihan
- Biarkan Clerk handle UI sendiri
- Tambahkan spacing yang proper

### 2. ✅ Auto Redirect Sebelum Input Password
**Masalah:** Router guard terlalu agresif, redirect sebelum Clerk selesai load
**Solusi:**
- Perbaiki router guard untuk menunggu `isLoaded` dari Clerk
- Gunakan `watch` yang proper untuk state Clerk
- Tambah loading screen di App.vue

### 3. ✅ Dashboard Kosong Setelah Login
**Masalah:** 
- User ID tidak di-set untuk API calls
- `useUser()` dipanggil di luar component context
**Solusi:**
- Buat function `setUserId()` di api.js
- Call `setUserId()` di DashboardLayout saat user login
- Fix axios interceptor

## File yang Dimodifikasi

1. `/src/views/SignIn.vue` - Simplified layout
2. `/src/views/SignUp.vue` - Simplified layout  
3. `/src/router/index.js` - Fixed auth guard
4. `/src/services/api.js` - Fixed user ID handling
5. `/src/layouts/DashboardLayout.vue` - Added setUserId call
6. `/src/App.vue` - Added loading state
7. `/src/style.css` - Added Clerk style fixes

## Testing Checklist

- [ ] Login page tampil dengan benar (tidak ada overlap)
- [ ] Bisa ketik email dan password tanpa auto-redirect
- [ ] Setelah login, redirect ke dashboard
- [ ] Dashboard menampilkan sidebar dan konten
- [ ] User info muncul di sidebar bawah
- [ ] Bisa navigate antar menu
- [ ] Bisa generate API key
- [ ] Bisa create device (jika sudah ada API key)

## Common Issues

### Issue: "No API key" warning di Devices
**Fix:** Go to API Keys page → Generate New Key → Use This Key

### Issue: Dashboard tidak load data
**Fix:** 
1. Check browser console untuk error
2. Pastikan backend running di localhost:3000
3. Check `.env` file untuk VITE_API_BASE_URL

### Issue: Clerk login tidak muncul
**Fix:**
1. Verify VITE_CLERK_PUBLISHABLE_KEY di `.env`
2. Clear browser cache
3. Restart dev server

## Development Flow

1. **Start Backend:**
```bash
cd backend
npm run dev
```

2. **Start Frontend:**
```bash
cd frontend
npm run dev
```

3. **Access:**
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## Quick Test

```bash
# Test backend health
curl http://localhost:3000/health

# Test frontend
open http://localhost:5173
```
