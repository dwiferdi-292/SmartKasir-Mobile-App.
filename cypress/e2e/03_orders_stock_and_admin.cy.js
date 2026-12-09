/// <reference types="cypress" />

// ============================================================================
// TC-BACKOFFICE-001 -- Riwayat Pemesanan, Quick Restock, & Master Produk
// Traceability : FS-005 (Riwayat Pemesanan), FS-006 (Manajemen Stok),
//                FS-007 (Master & Harga Produk Admin)
//                TCond-009, TCond-010
// Author       : Muchammad Dwi Ferdi Ilham Arifin (202310370311292)
// Deskripsi    : Menguji filter riwayat transaksi kasir, fitur Quick Restock
//                serta pencatatan log mutasi stok, dan pengelolaan produk baru
//                oleh Admin (beserta pembersihan data uji otomatis).
// ============================================================================

describe("TC-BACKOFFICE-001 - Riwayat Pemesanan, Stok Kasir, & Master Produk (FS-005, FS-006, FS-007)", () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
    // Stub window.print agar dialog print bawaan browser tidak memblokir Cypress saat cetak ulang struk
    cy.on("window:before:load", (win) => {
      cy.stub(win, "print").as("windowPrint");
    });
  });

  it("1. Filter Riwayat Pemesanan: kasir memfilter transaksi hari ini dan daftar transaksi tampil", () => {
    // Arrange: login sebagai kasir dan buka halaman Riwayat Pemesanan
    cy.loginSmartKasir("kasir@smartkasir.com", "password");
    cy.visit("/kasir/orders.php?range=today");

    // Assert: judul halaman, KPI summary, dan tabel transaksi hari ini tampil
    cy.get("h1").should("contain.text", "Riwayat Pemesanan & Transaksi");
    cy.get(".kpi-grid").should("contain.text", "Total Transaksi");
    cy.get(".table-modern tbody tr").should("have.length.at.least", 1);

    // Evidence
    cy.screenshot("TC-ORD-01-riwayat-pemesanan");
  });

  it("2. Cetak Ulang Struk (TCond-009): kasir membuka struk ulang dari riwayat pemesanan", () => {
    // Arrange: login sebagai kasir dan buka halaman Riwayat Pemesanan hari ini
    cy.loginSmartKasir("kasir@smartkasir.com", "password");
    cy.visit("/kasir/orders.php?range=today");

    // Act: hapus target="_blank" agar terbuka di tab yang sama, lalu klik tombol Struk pertama
    cy.get('a[title="Cetak Ulang Struk"]')
      .first()
      .invoke("removeAttr", "target")
      .click();

    // Assert: halaman print.php tampil dengan struk dan kode invoice INV-
    cy.url().should("include", "/kasir/print.php?id=");
    cy.get(".receipt").should("be.visible");
    cy.get(".receipt").should("contain.text", "SMARTKASIR");
    cy.get(".receipt").should("contain.text", "INV-");

    // Evidence
    cy.screenshot("TC-ORD-02-cetak-ulang-struk");
  });

  it("3. Quick Restock Kasir: kasir menambah stok produk dan notifikasi sukses serta log tercatat", () => {
    // Arrange: login sebagai kasir dan buka halaman Manajemen Stok
    cy.loginSmartKasir("kasir@smartkasir.com", "password");
    cy.visit("/kasir/stock.php");

    // Act: buka modal Restok Cepat, pilih produk pertama, tambah 5 unit, dan simpan
    cy.contains("button", "Restok Cepat").click();
    cy.get("#restockModal").should("be.visible");
    cy.get("#restockProductSelect option")
      .eq(1)
      .invoke("val")
      .then((productId) => {
        cy.get("#restockProductSelect").select(productId);
      });
    cy.get('#restockModal input[name="quantity"]').clear().type("5");
    cy.get('#restockModal input[name="notes"]')
      .clear()
      .type("Automated Cypress Restock Test");
    cy.get('#restockModal button[type="submit"]').click();

    // Assert: redirect dengan pesan sukses penambahan stok
    cy.url().should("include", "/kasir/stock.php?success=");
    cy.get(".alert.success")
      .should("be.visible")
      .and("contain.text", "Stok berhasil ditambahkan (+5 unit)");

    // Verifikasi catatan muncul di tab Riwayat Mutasi Stok
    cy.visit("/kasir/stock.php?tab=logs");
    cy.get(".table-modern tbody").should(
      "contain.text",
      "Automated Cypress Restock Test"
    );

    // Evidence
    cy.screenshot("TC-STK-01-quick-restock-dan-log");
  });

  it("4. Master Produk Admin: admin menambahkan produk baru valid lalu membersihkannya kembali", () => {
    const uniqueSku = `SKU-CY-${Date.now().toString().slice(-4)}`;
    const productName = "Cypress Test Espresso";

    // Arrange: login sebagai admin dan buka halaman Produk & Inventaris
    cy.loginSmartKasir("admin@smartkasir.com", "password");
    cy.visit("/admin/products.php");

    // Act: isi formulir Tambah Produk Baru
    cy.get('form input[name="action"][value="add"]')
      .parent()
      .within(() => {
        cy.get('input[name="sku"]').type(uniqueSku);
        cy.get('input[name="name"]').type(productName);
        cy.get('input[name="price"]').type("25000");
        cy.get('input[name="cost"]').type("15000");
        cy.get('input[name="quantity"]').clear().type("20");
        cy.get('input[name="min_stock"]').clear().type("5");
        cy.get('button[type="submit"]').click();
      });

    // Assert: produk baru muncul di tabel daftar master produk dengan pesan sukses
    cy.get(".alert.success")
      .should("be.visible")
      .and("contain.text", "Produk berhasil ditambahkan");
    cy.get(".table-modern tbody").should("contain.text", productName);

    // Evidence sebelum cleanup
    cy.screenshot("TC-ADM-01-tambah-produk-admin");

    // Cleanup: hapus produk uji agar database tetap bersih (Controlled Data Principle)
    cy.on("window:confirm", () => true);
    cy.contains("tr", uniqueSku).within(() => {
      cy.get("button.btn-danger").click();
    });
    cy.get(".alert.success").should("contain.text", "Produk dihapus");
  });
});
