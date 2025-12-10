# 🔧 Fix: API Key 401 Unauthorized Error

## Masalah
Setelah generate API key, ketika add device muncul error:
```
POST http://localhost:3000/api/v1/devices 401 (Unauthorized)
Error: API key is required
```

## Root Cause
API key tidak terkirim ke backend atau tidak tersimpan di localStorage dengan benar.

## Debugging Steps

### 1. Buka Browser Console (F12)

Anda akan melihat log seperti ini:
```
🔑 API Key from localStorage: ntx_xxxxx... atau NOT FOUND
📤 Request: POST /devices Headers: {...}
```

### 2. Cek localStorage

Di console, ketik:
```javascript
localStorage.getItem('notix_api_key')
```

**Hasilnya harus:** `"ntx_xxxxxxxxxxxx..."` (bukan null)

### 3. Manual Test

Jika API key NOT FOUND, set manual di console:
```javascript
localStorage.setItem('notix_api_key', 'ntx_your_actual_api_key_here')
```

Kemudian refresh page.

## Solusi Lengkap

### ✅ Cara 1: Generate & Activate API Key dengan Benar

1. **Buka halaman API Keys**
   - Klik menu "API Keys" di sidebar

2. **Generate New Key**
   - Klik button "Generate New Key"
   - Masukkan nama (e.g., "My API Key")
   - Klik "Generate"

3. **PENTING: Copy API Key**
   - Modal akan muncul dengan API key baru
   - **SALIN API KEY INI** (format: `ntx_xxxxxxx`)
   - Klik **"Use This Key"** (bukan "Close" dulu!)

4. **Verify**
   - Buka browser console (F12)
   - Ketik: `localStorage.getItem('notix_api_key')`
   - Harus muncul API key yang baru dibuat

5. **Test**
   - Pergi ke halaman "Devices"
   - Warning "No API key" harus hilang
   - Coba "Add Device"

### ✅ Cara 2: Set API Key Manual (Jika Sudah Ada API Key)

Jika Anda sudah generate API key sebelumnya tapi lupa atau hilang:

1. **Generate lagi API key baru** (langkah di atas)
   
   ATAU

2. **Jika masih punya API key yang lama:**
   ```javascript
   // Di browser console
   localStorage.setItem('notix_api_key', 'ntx_paste_api_key_disini')
   ```
   
3. **Refresh halaman**

### ✅ Cara 3: Test Backend Langsung

Untuk memastikan backend bekerja:

```bash
# Generate API key via curl (ganti user_id sesuai Clerk)
curl -X POST http://localhost:3000/api/v1/apikeys/generate \
  -H "x-user-id: YOUR_CLERK_USER_ID" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Key"}'

# Response akan berisi apiKey: "ntx_xxxxx"
# Copy apiKey tersebut

# Test create device
curl -X POST http://localhost:3000/api/v1/devices \
  -H "x-api-key: ntx_xxxxx" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Device"}'
```

## Alur yang Benar

```
1. Login ke Dashboard
   ↓
2. Klik "API Keys" di sidebar
   ↓
3. Klik "Generate New Key"
   ↓
4. Masukkan nama → Klik "Generate"
   ↓
5. MODAL MUNCUL dengan API key
   ↓
6. Klik "Use This Key" (PENTING!)
   ↓
7. Alert: "API key activated!"
   ↓
8. Pergi ke "Devices"
   ↓
9. Klik "Add Device"
   ↓
10. Device berhasil dibuat ✅
```

## Common Mistakes

❌ **Salah:** Klik "Close" langsung setelah generate (API key tidak di-activate)
✅ **Benar:** Klik "Use This Key" dulu, baru close

❌ **Salah:** Copy API key tapi tidak klik "Use This Key"
✅ **Benar:** Klik "Use This Key" untuk menyimpan ke localStorage

❌ **Salah:** Generate API key tapi tidak login dengan user yang sama
✅ **Benar:** Pastikan login dengan user yang sama yang generate API key

## Verification Checklist

Sebelum add device, pastikan:

- [ ] Sudah login ke dashboard
- [ ] Sudah generate API key
- [ ] Sudah klik "Use This Key"
- [ ] Console log menunjukkan: `🔑 API Key from localStorage: ntx_...`
- [ ] Di halaman Devices, tidak ada warning "No API key"
- [ ] Backend running di localhost:3000
- [ ] MongoDB running

## Debug Commands

Paste di browser console:

```javascript
// Cek API key
console.log('API Key:', localStorage.getItem('notix_api_key'))

// Cek semua localStorage
console.log('All localStorage:', {...localStorage})

// Clear dan reset
localStorage.clear()
location.reload()

// Test API call manual
fetch('http://localhost:3000/api/v1/devices', {
  headers: {
    'x-api-key': localStorage.getItem('notix_api_key')
  }
}).then(r => r.json()).then(console.log)
```

## Jika Masih Error

### Check Backend Console

Backend harus menunjukkan:
```
GET /api/v1/devices 200 (jika berhasil)
GET /api/v1/devices 401 (jika API key salah)
```

### Check Backend Database

```bash
# Connect ke MongoDB
mongosh notix

# Check API keys
db.apikeys.find()

# Check jika ada API key aktif
db.apikeys.find({active: true})
```

### Restart Everything

```bash
# Stop backend (Ctrl+C)
# Stop frontend (Ctrl+C)

# Clear everything
cd frontend
rm -rf node_modules/.vite

# Restart
cd ../backend
npm run dev

# New terminal
cd ../frontend  
npm run dev
```

## Contact Support

Jika masih error setelah semua langkah di atas:
1. Screenshot browser console (F12)
2. Screenshot Network tab (filter: devices)
3. Copy backend console logs
4. Share ke developer
