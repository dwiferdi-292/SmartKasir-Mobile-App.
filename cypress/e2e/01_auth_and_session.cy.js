/// <reference types="cypress" />

// ============================================================================
// TC-AUTH-001 -- Autentikasi, Registrasi, Role Access & Sesi SmartKasir
// Traceability : FS-001 (Autentikasi), FS-008 (Validasi Akun/Registrasi)
//                TCond-001, TCond-002, TCond-011
// Author       : Muchammad Dwi Ferdi Ilham Arifin (202310370311292)
// Deskripsi    : Menguji alur login valid, penolakan kredensial salah,
//                penolakan email duplikat pada registrasi, RBAC Admin/Owner,
//                serta pemutusan sesi melalui tombol keluar (logout).
// ============================================================================

describe("TC-AUTH-001 - Autentikasi, Registrasi, & Manajemen Sesi (FS-001 & FS-008)", () => {
  beforeEach(() => {
    // Menjaga ukuran viewport konsisten agar tata letak tidak bergeser antar eksekusi
    cy.viewport(1440, 900);
  });

  it("1. Login Kasir Valid: kasir masuk dengan kredensial benar dan diarahkan ke halaman POS", () => {
    // Visit halaman login SUT
    cy.visit("/index.php");
    cy.title().should("contain", "SmartKasir - Login");

    // Locate & Act: isi kredensial kasir yang terdaftar
    cy.get('input[name="email"]').type("kasir@smartkasir.com");
    cy.get('input[name="password"]').type("password");
    cy.get('button[type="submit"]').click();

    // Assert: URL berubah ke pos.php dan elemen utama POS tampil
    cy.url().should("include", "/kasir/pos.php");
    cy.get("#searchProduct").should("be.visible");
    cy.get(".user-info").should("contain.text", "Kasir");

    // Evidence
    cy.screenshot("TC-AUT-01-login-kasir-valid");
  });

  it("2. Login Gagal: kasir memasukkan password salah dan menerima notifikasi error", () => {
    // Visit & Act: login dengan password salah
    cy.loginSmartKasir("kasir@smartkasir.com", "password_salah_123");

    // Assert: tetap di index.php dan muncul alert error
    cy.url().should("include", "index.php?error=");
    cy.get(".alert.error")
      .should("be.visible")
      .and("contain.text", "Email atau Password salah");

    // Evidence
    cy.screenshot("TC-AUT-02-login-gagal");
  });

  it("3. Registrasi Email Duplikat: pendaftar baru menggunakan email terdaftar dan ditolak", () => {
    // Visit halaman registrasi
    cy.visit("/register.php");
    cy.get("h2").should("contain.text", "Buat Akun Baru");

    // Locate & Act: isi formulir dengan email kasir yang sudah ada
    cy.get('input[name="name"]').type("Calon Kasir Duplikat");
    cy.get('input[name="email"]').type("kasir@smartkasir.com");
    cy.get('input[name="password"]').type("secret123");
    cy.get('select[name="role"]').select("kasir");
    cy.get('button[type="submit"]').click();

    // Assert: alert penolakan email duplikat tampil
    cy.get(".alert.error")
      .should("be.visible")
      .and("contain.text", "Email sudah terdaftar");

    // Evidence
    cy.screenshot("TC-REG-01-register-email-duplikat");
  });

  it("4. Logout Kasir: kasir menekan tombol Keluar dan sesi kembali ke halaman login", () => {
    // Arrange: login sebagai kasir terlebih dahulu
    cy.loginSmartKasir("kasir@smartkasir.com", "password");
    cy.url().should("include", "/kasir/pos.php");

    // Act: klik tombol Keluar di pojok kanan atas
    cy.get(".btn-logout").should("be.visible").click();

    // Assert: diarahkan kembali ke halaman login utama
    cy.url().should("include", "/index.php");
    cy.get('input[name="email"]').should("be.visible");

    // Evidence
    cy.screenshot("TC-AUT-03-logout-berhasil");
  });

  it("5. Login Admin RBAC: admin masuk dan diarahkan ke dashboard administrasi", () => {
    // Act: login dengan akun role Admin
    cy.loginSmartKasir("admin@smartkasir.com", "password");

    // Assert: masuk ke admin/dashboard.php dan KPI grid terlihat
    cy.url().should("include", "/admin/dashboard.php");
    cy.get(".kpi-grid").should("be.visible");
    cy.get(".sidebar-menu").should("contain.text", "Produk & Stok");

    // Evidence
    cy.screenshot("TC-AUT-04-login-admin-rbac");
  });

  it("6. Login Owner RBAC: owner masuk dan diarahkan ke dashboard ringkasan eksekutif", () => {
    // Act: login dengan akun role Owner
    cy.loginSmartKasir("owner@smartkasir.com", "password");

    // Assert: masuk ke owner/dashboard.php dan kartu AI Prediksi Esok terlihat
    cy.url().should("include", "/owner/dashboard.php");
    cy.get("h2").should("contain.text", "RINGKASAN EKSEKUTIF");
    cy.get(".kpi-grid").should("contain.text", "AI Prediksi Esok");

    // Evidence
    cy.screenshot("TC-AUT-05-login-owner-rbac");
  });
});
