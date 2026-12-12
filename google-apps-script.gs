/**
 * Google Apps Script pour recevoir les commandes COD FABA dans Google Sheets.
 * À déployer en Phase 4 comme "Application Web" (Accès : Tout le monde).
 */

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheets()[0];

    // Créer les en-têtes automatiquement si la feuille est vide
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Date / Heure",
        "Nom",
        "Téléphone",
        "Offre choisie",
        "Prix MAD",
        "Statut"
      ]);
      sheet.getRange(1, 1, 1, 6).setFontWeight("bold");
    }

    var params = e && e.parameter ? e.parameter : {};
    var now = Utilities.formatDate(new Date(), "Africa/Casablanca", "dd/MM/yyyy HH:mm:ss");
    var name = (params.name || "").trim();
    var phone = (params.phone || "").trim();
    var offer = (params.offer || "").trim();
    var price = (params.price || "").trim();
    var status = "À confirmer";

    // Préfixer le téléphone par une apostrophe pour conserver le 0 initial dans Google Sheets
    var phoneFormatted = phone ? "'" + phone : "";

    sheet.appendRow([now, name, phoneFormatted, offer, price, status]);

    /*
     * OPTIONNEL : Notification par email à chaque nouvelle commande.
     * Pour l'activer, supprimez les marques de commentaire /* et * / ci-dessous
     * et remplacez "votre-email@gmail.com" par votre adresse email.
     */
    /*
    MailApp.sendEmail({
      to: "votre-email@gmail.com",
      subject: "Nouvelle commande FABA : " + name + " (" + price + " MAD)",
      body:
        "Nouvelle commande reçue :\n\n" +
        "Date : " + now + "\n" +
        "Nom : " + name + "\n" +
        "Téléphone : " + phone + "\n" +
        "Offre : " + offer + "\n" +
        "Prix : " + price + " MAD\n" +
        "Statut : " + status
    });
    */

    return ContentService
      .createTextOutput(JSON.stringify({ result: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
