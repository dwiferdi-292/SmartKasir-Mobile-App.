// ============================================================================
// SmartKasir Custom Cypress Commands
// Author : Muchammad Dwi Ferdi Ilham Arifin (202310370311292)
// ============================================================================

/**
 * Custom command untuk login ke SmartKasir berdasarkan role akun.
 * Menghindari duplikasi langkah login pada setiap spec (Maintainable Script Principle).
 */
Cypress.Commands.add("loginSmartKasir", (email, password = "password") => {
  cy.visit("/index.php");
  cy.get('input[name="email"]').clear().type(email);
  cy.get('input[name="password"]').clear().type(password);
  cy.get('button[type="submit"]').click();
});
