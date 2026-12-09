# Panduan Lengkap Modul 5 (Automated Testing - Cypress)
**Praktikan:** Muchammad Dwi Ferdi Ilham Arifin (NIM: `202310370311292`) | **Kelas:** PKPL - B  
**SUT:** SmartKasir (Point of Sale System) — Web App (`http://localhost/SMARTKASIR`)  
**Tool Wajib (Web):** Cypress `v13.17.0` (Node `v22.19.0`, npm `10.9.3`)

---

## 1. Apa Saja yang Sudah Selesai Saya Kerjakan di Workspace

Seluruh proyek **Cypress E2E Automation** sudah terpasang dan **SUDAH DITES LIVE** terhadap `http://localhost/SMARTKASIR`:

- `package.json` & `cypress.config.js` (`baseUrl: http://localhost/SMARTKASIR`, `video: true`, `viewport: 1440x900`)
- `cypress/support/commands.js` (`cy.loginSmartKasir(email, password)`) & `cypress/support/e2e.js`
- **3 Spec Files (15 Test Cases, 15/15 PASSING — 0 Failing, Durasi ~1 menit):**
  1. `cypress/e2e/01_auth_and_session.cy.js` (**TC-AUTH-001** — `FS-001` & `FS-008`, `TCond-001`, `TCond-002`, `TCond-011`) -> **6 passing (24s)**
  2. `cypress/e2e/02_pos_catalog_cart_checkout.cy.js` (**TC-POS-001** — `FS-002`, `FS-003`, `FS-004`, `TCond-003` s.d. `TCond-008`) -> **6 passing (15s)**
  3. `cypress/e2e/03_orders_stock_and_admin.cy.js` (**TC-BACKOFFICE-001** — `FS-005`, `FS-006`, `FS-007`, `TCond-009`, `TCond-010`) -> **3 passing (20s)**
- **Bukti Otomatis Tersimpan:**
  - **15 Screenshot Fitur**: ada di folder `cypress/screenshots/`
  - **3 Rekaman Video MP4**: ada di folder `cypress/videos/`

---

## 2. Checklist Aktivitas Pre-Lab yang Tinggal Kamu Lakukan (Sebelum H-1 Lab Session)

Sesuai **Modul 5 Halaman 29–30**:
1. **Ambil Screenshot Bukti Environment** (di PowerShell biasa):
   ```powershell
   cd C:\laragon\www\SMARTKASIR
   node --version
   npm --version
   npx cypress --version
   ```
   *(Catatan: Jika menjalankan di terminal bawaan VS Code/IDE dan muncul error `--smoke-test`, jalankan dulu `$env:ELECTRON_RUN_AS_NODE = ""`)*
2. **Rekam Video Layar End-to-End (Untuk Upload YouTube Unlisted):**
   - Pastikan **Laragon (Apache & MySQL)** menyala.
   - Mulai rekam layar (OBS / Xbox Game Bar `Win + G` / Snipping Tool Video).
   - Jalankan perintah ini di PowerShell:
     ```powershell
     cd C:\laragon\www\SMARTKASIR
     npx cypress run
     ```
   - Pastikan rekaman memperlihatkan runner Cypress mulai berjalan, ke-15 test case dari 3 spec dieksekusi, dan ringkasan akhir **`All specs passed! (15 passing)`**.
   - *(Opsional tapi bagus saat demo)*: Buka `npx cypress open` sebentar di video untuk menunjukkan mode interaktif E2E jika diinginkan, atau cukup `npx cypress run` sesuai Figure 3.7 Modul 5.
   - Upload video ke **YouTube sebagai Unlisted** dan salin link-nya.
3. **Isi Automated Testing Report Template** (bisa pakai Prompt Claude AI di bawah ini), lalu tempelkan screenshot & link YouTube Unlisted, lalu kumpulkan ke **i-Lab paling lambat H-1 sebelum Lab Session**!
4. **Push ke GitHub** (branch baru misal `modul5-cypress` atau `testing` sesuai kebiasaan repo kamu).
