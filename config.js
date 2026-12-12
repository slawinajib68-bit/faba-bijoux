/**
 * Configuration centralisée de la boutique FABA
 * Modifiez simplement ces valeurs pour mettre à jour le site.
 */
window.FABA_CONFIG = {
  brandName: "FABA",
  productName: "Bracelet Perles & Or FABA",

  // Numéro WhatsApp (format international sans + ni espaces, ex: 2126XXXXXXXX)
  whatsappNumber: "212645484730",
  displayPhone: "06 45 48 47 30",

  // ID Meta Pixel
  metaPixelId: "1002930245790158",

  // URL de votre Web App Google Apps Script (à remplir en Phase 4)
  googleScriptUrl: "https://script.google.com/macros/s/AKfycbzLoaGEAMjwjwm4Yx-ZNQuH93c05yv6CNoO7ZQsIzPVWEi0fGvosYVHAC-oHuHeEEEMVg/exec",

  // Devise affichée et devise Meta Pixel
  currencyDisplay: "DH",
  currencyCode: "MAD",

  // Offres disponibles (modifiez les prix en DH ici)
  offers: [
    {
      id: "1-piece",
      title: "1 Bracelet FABA",
      subtitle: "Livré dans son coffret chic + Livraison gratuite",
      badge: "",
      price: 200,
      oldPrice: 300
    },
    {
      id: "bracelet-collier",
      title: "Pack Bracelet + Collier FABA",
      subtitle: "L'ensemble complet Perles & Or • Économisez 50 DH",
      badge: "Le plus choisi",
      price: 350,
      oldPrice: 600
    }
  ]
};
