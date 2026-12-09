/// <reference types="cypress" />

// ============================================================================
// TC-POS-001 -- Katalog Produk, Keranjang, Batas Stok, & Transaksi Checkout
// Traceability : FS-002 (Katalog & Pencarian), FS-003 (Keranjang & Batas Stok),
//                FS-004 (Checkout & Pembayaran POS)
//                TCond-003, TCond-004, TCond-005, TCond-006, TCond-007, TCond-008
// Author       : Muchammad Dwi Ferdi Ilham Arifin (202310370311292)
// Deskripsi    : Menguji pencarian menu real-time, penambahan item ke keranjang,
//                pembatasan kuantitas maksimal stok, penolakan bayar kurang,
//                serta checkout sukses (Tunai & QRIS) hingga struk tercetak.
// ============================================================================

describe("TC-POS-001 - Katalog, Keranjang, Batas Stok, & Checkout POS (FS-002, FS-003, FS-004)", () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
    // Stub window.print agar dialog print bawaan browser tidak memblokir Cypress pada print.php
    cy.on("window:before:load", (win) => {
      cy.stub(win, "print").as("windowPrint");
    });
    // Setup state terisolasi: login sebagai kasir dan pastikan halaman POS siap
    cy.loginSmartKasir("kasir@smartkasir.com", "password");
    cy.url().should("include", "/kasir/pos.php");
  });

  it("1. Pencarian Katalog Produk: kasir mencari kata kunci 'Latte' dan daftar produk tersaring", () => {
    // Act: ketik kata kunci di kotak pencarian real-time
    cy.get("#searchProduct").type("Latte");

    // Assert: kartu menu yang mengandung 'Latte' tetap tampil, menu non-Latte disembunyikan
    cy.get(".product-card:visible").should("have.length.at.least", 1);
    cy.get(".product-card:visible").first().should("contain.text", "Latte");

    // Evidence
    cy.screenshot("TC-POS-01-pencarian-produk");
  });

  it("2. Tambah ke Keranjang: kasir memilih satu produk tersedia dan total tagihan terhitung otomatis", () => {
    // Act: klik kartu produk pertama yang stoknya masih tersedia
    cy.get(".product-card:not(.disabled)").first().click();

    // Assert: item tampil di detail pesanan dan nilai total input > 0
    cy.get("#cartItems .cart-item").should("have.length", 1);
    cy.get("#cartTotal").should("not.have.text", "Rp 0");
    cy.get("#cartTotalInput")
      .invoke("val")
      .then((val) => {
        expect(Number(val)).to.be.greaterThan(0);
      });

    // Evidence
    cy.screenshot("TC-POS-02-tambah-keranjang");
  });

  it("3. Batas Kuantitas Stok: kasir menginput kuantitas melebihi stok dan sistem membatasi dengan alert", () => {
    // Arrange: tambahkan 1 item tersedia ke keranjang
    cy.get(".product-card:not(.disabled)").first().click();
    cy.get("#cartItems .cart-item input[type='number']").should("be.visible");

    // Pasang listener alert browser
    const alertStub = cy.stub().as("stockAlert");
    cy.on("window:alert", alertStub);

    // Act: ubah input kuantitas menjadi 9999 (melebihi stok fisik)
    cy.get("#cartItems .cart-item input[type='number']")
      .invoke("attr", "max")
      .then((maxStock) => {
        cy.get("#cartItems .cart-item input[type='number']")
          .clear()
          .type("9999")
          .trigger("change");

        // Assert: alert batas stok muncul dan input otomatis dikembalikan ke nilai maxStock
        cy.get("@stockAlert").should("have.been.calledOnce");
        cy.get("#cartItems .cart-item input[type='number']").should(
          "have.value",
          maxStock
        );
      });

    // Evidence
    cy.screenshot("TC-POS-03-batas-stok-keranjang");
  });

  it("4. Pembayaran Tunai Kurang: kasir membayar di bawah total belanja dan transaksi ditolak", () => {
    // Arrange: pilih 1 menu ke keranjang
    cy.get(".product-card:not(.disabled)").first().click();

    // Act: pilih metode Tunai dengan nominal Rp 100 (kurang dari harga produk)
    cy.get('select[name="payment_method"]').select("Tunai (Cash)");
    cy.get('input[name="paid_amount"]').clear().type("100");
    cy.get("button.btn-checkout").click();

    // Assert: diarahkan kembali ke pos.php dengan notifikasi error uang kurang
    cy.url().should("include", "/kasir/pos.php?error=");
    cy.get(".alert.error")
      .should("be.visible")
      .and("contain.text", "Uang diterima kurang dari total bayar!");

    // Evidence
    cy.screenshot("TC-POS-04-penolakan-uang-kurang");
  });

  it("5. Checkout Tunai Valid: kasir membayar cukup dan halaman struk transaksi tampil", () => {
    // Arrange: pilih 1 menu ke keranjang dan ambil nilai total tagihan
    cy.get(".product-card:not(.disabled)").first().click();
    cy.get("#cartTotalInput")
      .invoke("val")
      .then((totalVal) => {
        const bayar = Number(totalVal) + 10000;

        // Act: isi pembayaran tunai lebih dan klik Proses & Cetak Struk
        cy.get('select[name="payment_method"]').select("Tunai (Cash)");
        cy.get('input[name="paid_amount"]').clear().type(String(bayar));
        cy.get("button.btn-checkout").click();
      });

    // Assert: dialihkan ke print.php?id=... dan struk menampilkan header SMARTKASIR & nomor INV-
    cy.url().should("include", "/kasir/print.php?id=");
    cy.get(".receipt").should("be.visible");
    cy.get(".receipt").should("contain.text", "SMARTKASIR");
    cy.get(".receipt").should("contain.text", "INV-");

    // Evidence
    cy.screenshot("TC-POS-05-checkout-tunai-struk");
  });

  it("6. Checkout QRIS / Non-Tunai Valid: kasir membayar pas via QRIS dan struk tercatat", () => {
    // Arrange: pilih 1 menu ke keranjang
    cy.get(".product-card:not(.disabled)").first().click();
    cy.get("#cartTotalInput")
      .invoke("val")
      .then((totalVal) => {
        // Act: pilih metode QRIS / Transfer dengan nominal pas
        cy.get('select[name="payment_method"]').select("QRIS / Transfer");
        cy.get('input[name="paid_amount"]').clear().type(String(totalVal));
        cy.get("button.btn-checkout").click();
      });

    // Assert: struk tercetak dengan metode QRIS / Transfer dan kembalian Rp 0
    cy.url().should("include", "/kasir/print.php?id=");
    cy.get(".receipt").should("contain.text", "QRIS / Transfer");
    cy.get(".receipt").should("contain.text", "Rp 0");

    // Evidence
    cy.screenshot("TC-POS-06-checkout-qris-struk");
  });

  it("7. Produk Stok Habis (TCond-005): kasir mengklik produk stok 0 dan sistem memblokir masuk keranjang", () => {
    const emptySku = `SKU-ZERO-${Date.now().toString().slice(-4)}`;
    const emptyName = "Produk Habis Uji";

    // Setup sementara: login admin untuk membuat produk stok 0
    cy.get(".btn-logout").click();
    cy.loginSmartKasir("admin@smartkasir.com", "password");
    cy.visit("/admin/products.php");
    cy.get('form input[name="action"][value="add"]')
      .parent()
      .within(() => {
        cy.get('input[name="sku"]').type(emptySku);
        cy.get('input[name="name"]').type(emptyName);
        cy.get('input[name="price"]').type("15000");
        cy.get('input[name="cost"]').type("9000");
        cy.get('input[name="quantity"]').clear().type("0");
        cy.get('input[name="min_stock"]').clear().type("5");
        cy.get('button[type="submit"]').click();
      });

    // Kembali login sebagai kasir di POS
    cy.get(".btn-logout").click();
    cy.loginSmartKasir("kasir@smartkasir.com", "password");
    cy.url().should("include", "/kasir/pos.php");

    // Act: cari produk stok 0, verifikasi badge Habis & class disabled, lalu klik
    cy.get("#searchProduct").type(emptyName);
    cy.contains(".product-card.disabled", emptyName)
      .should("be.visible")
      .and("contain.text", "Habis")
      .click();

    // Assert: keranjang tetap kosong (tidak ada item yang masuk)
    cy.get("#cartItems .cart-item").should("have.length", 0);

    // Evidence
    cy.screenshot("TC-POS-07-stok-habis-diblokir");

    // Cleanup: hapus produk uji agar database tetap bersih
    cy.get(".btn-logout").click();
    cy.loginSmartKasir("admin@smartkasir.com", "password");
    cy.visit("/admin/products.php");
    cy.on("window:confirm", () => true);
    cy.contains("tr", emptySku).within(() => {
      cy.get("button.btn-danger").click();
    });
    cy.get(".alert.success").should("contain.text", "Produk dihapus");
  });
});
