describe('panier', () => {
  it('affiche le titre prévu', () => {
    cy.visit('/');

    // Échec intentionnel : la page affiche « Votre panier ».
    cy.get('h1').should('have.text', 'Panier vide');
  });
});
