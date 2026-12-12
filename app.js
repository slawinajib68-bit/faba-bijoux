(function () {
  "use strict";

  var cfg = window.FABA_CONFIG || {};
  var isThankYouPage = window.location.pathname.indexOf("merci") !== -1;

  /* -----------------------------------------------------------
   * 1. Meta Pixel (PageView sur toutes les pages, Purchase sur merci.html)
   * ----------------------------------------------------------- */
  function initMetaPixel() {
    var pixelId = (cfg.metaPixelId || "").trim();
    if (!pixelId) return;

    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", pixelId);
    window.fbq("track", "PageView");
  }

  initMetaPixel();

  /* -----------------------------------------------------------
   * 2. Mise à jour globale du nom de marque & année
   * ----------------------------------------------------------- */
  var brand = cfg.brandName || "FABA";
  ["brand-name-header", "brand-name-footer", "ty-brand"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.textContent = brand;
  });
  var yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* -----------------------------------------------------------
   * 3. Logique dédiée à merci.html
   * ----------------------------------------------------------- */
  if (isThankYouPage) {
    var rawOrder = sessionStorage.getItem("faba_last_order");
    var pendingPurchase = sessionStorage.getItem("faba_pending_purchase");
    var order = null;

    if (rawOrder) {
      try {
        order = JSON.parse(rawOrder);
      } catch (e) {
        order = null;
      }
    }

    if (order) {
      var summaryEl = document.getElementById("ty-summary");
      if (summaryEl) summaryEl.style.display = "block";
      var setTxt = function (id, val) {
        var el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      setTxt("ty-name", order.name);
      setTxt("ty-phone", order.phone);
      setTxt("ty-offer", order.offerTitle);
      setTxt("ty-price", order.price + " " + (cfg.currencyDisplay || "DH"));

      // Déclenchement unique de Purchase après soumission réussie
      if (pendingPurchase === "1" && typeof window.fbq === "function") {
        window.fbq("track", "Purchase", {
          value: Number(order.price),
          currency: cfg.currencyCode || "MAD",
          content_name: order.offerTitle
        });
        sessionStorage.removeItem("faba_pending_purchase");
      }
    }

    var tyWaBtn = document.getElementById("ty-whatsapp-btn");
    if (tyWaBtn && cfg.whatsappNumber) {
      var msg = order
        ? "Bonjour " + brand + ", je viens de commander : " + order.offerTitle + " (" + order.price + " DH) au nom de " + order.name + " (" + order.phone + "). Je souhaite confirmer ma livraison."
        : "Bonjour " + brand + ", je viens de passer commande sur votre site.";
      tyWaBtn.href = "https://wa.me/" + cfg.whatsappNumber + "?text=" + encodeURIComponent(msg);
    }
    return;
  }

  /* -----------------------------------------------------------
   * 4. Page produit (index.html) — Galerie photos
   * ----------------------------------------------------------- */
  var galleryImages = [
    "./assets/bracelet-1.jpg",
    "./assets/bracelet-detail.jpg",
    "./assets/bracelet-collier.jpg"
  ];
  var currentSlide = 0;
  var galleryMain = document.querySelector(".gallery-main");
  var mainImg = document.getElementById("gallery-main-img");
  var thumbBtns = document.querySelectorAll(".thumb-btn");
  var dotBtns = document.querySelectorAll(".gallery-dot");
  var prevBtn = document.getElementById("gallery-prev");
  var nextBtn = document.getElementById("gallery-next");
  var zoomBtn = document.getElementById("gallery-zoom-btn");

  // Lightbox Zoom
  var lightboxModal = document.getElementById("lightbox-modal");
  var lightboxStage = document.getElementById("lightbox-stage");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxClose = document.getElementById("lightbox-close");
  var lightboxThumbs = document.querySelectorAll(".lightbox-thumb");

  function setSlide(index) {
    currentSlide = (index + galleryImages.length) % galleryImages.length;
    if (mainImg) {
      mainImg.style.opacity = "0.5";
      mainImg.src = galleryImages[currentSlide];
      mainImg.onload = function () {
        mainImg.style.opacity = "1";
      };
    }
    if (lightboxImg) {
      lightboxImg.src = galleryImages[currentSlide];
      lightboxImg.classList.remove("is-zoomed");
    }
    thumbBtns.forEach(function (btn, idx) {
      btn.classList.toggle("active", idx === currentSlide);
    });
    dotBtns.forEach(function (btn, idx) {
      btn.classList.toggle("active", idx === currentSlide);
    });
    lightboxThumbs.forEach(function (btn, idx) {
      btn.classList.toggle("active", idx === currentSlide);
    });
  }

  function openLightbox() {
    if (!lightboxModal || !lightboxImg) return;
    lightboxImg.src = galleryImages[currentSlide];
    lightboxImg.classList.remove("is-zoomed");
    lightboxModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.hidden = true;
    document.body.style.overflow = "";
    if (lightboxImg) lightboxImg.classList.remove("is-zoomed");
  }

  function bindSwipe(el) {
    if (!el) return;
    var startX = 0;
    el.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length === 1) {
        startX = e.touches[0].clientX;
      }
    }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      if (lightboxImg && lightboxImg.classList.contains("is-zoomed")) return;
      var diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 40) {
        setSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
      }
    }, { passive: true });
  }

  bindSwipe(galleryMain);
  bindSwipe(lightboxStage);

  thumbBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSlide(Number(btn.getAttribute("data-index")) || 0);
    });
  });

  dotBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSlide(Number(btn.getAttribute("data-index")) || 0);
    });
  });

  lightboxThumbs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSlide(Number(btn.getAttribute("data-index")) || 0);
    });
  });

  if (prevBtn) prevBtn.addEventListener("click", function () { setSlide(currentSlide - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { setSlide(currentSlide + 1); });
  if (mainImg) mainImg.addEventListener("click", openLightbox);
  if (zoomBtn) zoomBtn.addEventListener("click", openLightbox);
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);

  if (lightboxImg) {
    lightboxImg.addEventListener("click", function (e) {
      e.stopPropagation();
      lightboxImg.classList.toggle("is-zoomed");
    });
  }

  if (lightboxModal) {
    lightboxModal.addEventListener("click", function (e) {
      if (e.target === lightboxModal || e.target === lightboxStage) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightboxModal && !lightboxModal.hidden) {
      closeLightbox();
    }
  });

  /* -----------------------------------------------------------
   * 5. Sélecteur d'offre dynamique depuis config.js
   * ----------------------------------------------------------- */
  var offers = Array.isArray(cfg.offers) && cfg.offers.length ? cfg.offers : [];
  var selectedOffer = offers[0] || { id: "1-piece", title: "1 Bracelet FABA", price: 200, oldPrice: 300 };
  var offersContainer = document.getElementById("offers-container");
  var priceDisplay = document.getElementById("display-price");
  var oldPriceDisplay = document.getElementById("display-old-price");
  var savingsDisplay = document.getElementById("display-savings");
  var stickyPriceText = document.getElementById("sticky-price-text");
  var currencyLabel = cfg.currencyDisplay || "DH";

  function updateDisplayedPrices() {
    if (priceDisplay) priceDisplay.textContent = selectedOffer.price + " " + currencyLabel;
    if (stickyPriceText) stickyPriceText.textContent = selectedOffer.price + " " + currencyLabel;
    if (oldPriceDisplay) {
      oldPriceDisplay.textContent = selectedOffer.oldPrice ? selectedOffer.oldPrice + " " + currencyLabel : "";
    }
    if (savingsDisplay) {
      var diff = (selectedOffer.oldPrice || 0) - selectedOffer.price;
      savingsDisplay.textContent = diff > 0 ? "Économisez " + diff + " " + currencyLabel : "Offre spéciale";
    }
  }

  function renderOffers() {
    if (!offersContainer) return;
    offersContainer.innerHTML = "";
    offers.forEach(function (offer, idx) {
      var card = document.createElement("div");
      card.className = "offer-card" + (offer.id === selectedOffer.id ? " selected" : "");
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", offer.id === selectedOffer.id ? "true" : "false");
      card.setAttribute("tabindex", "0");

      var badgeHtml = offer.badge ? '<span class="offer-badge">' + offer.badge + "</span>" : "";
      card.innerHTML =
        badgeHtml +
        '<div class="offer-left">' +
        '  <span class="offer-radio" aria-hidden="true"></span>' +
        "  <div>" +
        '    <div class="offer-title">' + offer.title + "</div>" +
        '    <div class="offer-sub">' + offer.subtitle + "</div>" +
        "  </div>" +
        "</div>" +
        '<div class="offer-price">' + offer.price + " " + currencyLabel + "</div>";

      var selectThis = function () {
        selectedOffer = offer;
        renderOffers();
        updateDisplayedPrices();
      };

      card.addEventListener("click", selectThis);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectThis();
        }
      });

      if (idx > 0) card.style.marginTop = "10px";
      offersContainer.appendChild(card);
    });
  }

  renderOffers();
  updateDisplayedPrices();

  /* -----------------------------------------------------------
   * 6. Bouton WhatsApp flottant
   * ----------------------------------------------------------- */
  var waFloat = document.getElementById("whatsapp-float-btn");
  if (waFloat && cfg.whatsappNumber) {
    var waHello = "Bonjour " + brand + ", j'ai une question concernant le bracelet Perles & Or.";
    waFloat.href = "https://wa.me/" + cfg.whatsappNumber + "?text=" + encodeURIComponent(waHello);
  }

  /* -----------------------------------------------------------
   * 7. Accordéon FAQ
   * ----------------------------------------------------------- */
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    var trigger = item.querySelector(".faq-trigger");
    var panel = item.querySelector(".faq-panel");
    if (!trigger || !panel) return;

    trigger.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      faqItems.forEach(function (other) {
        other.classList.remove("open");
        var t = other.querySelector(".faq-trigger");
        var p = other.querySelector(".faq-panel");
        if (t) t.setAttribute("aria-expanded", "false");
        if (p) p.style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  /* -----------------------------------------------------------
   * 8. Barre fixe mobile (masquée quand le formulaire est visible)
   * ----------------------------------------------------------- */
  var stickyBar = document.getElementById("mobile-sticky-cta");
  var stickyBtn = document.getElementById("sticky-order-btn");
  var orderFormSection = document.getElementById("order-form");
  var nameInput = document.getElementById("customer-name");

  if (stickyBtn && orderFormSection) {
    stickyBtn.addEventListener("click", function () {
      orderFormSection.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(function () {
        if (nameInput) nameInput.focus();
      }, 450);
    });
  }

  if (stickyBar && orderFormSection && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          stickyBar.classList.toggle("hidden", entry.isIntersecting);
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(orderFormSection);
  }

  /* -----------------------------------------------------------
   * 9. Validation & soumission du formulaire COD
   * ----------------------------------------------------------- */
  var form = document.getElementById("cod-order-form");
  var phoneInput = document.getElementById("customer-phone");
  var honeypotInput = document.getElementById("website");
  var nameError = document.getElementById("error-name");
  var phoneError = document.getElementById("error-phone");
  var submitBtn = document.getElementById("submit-btn");
  var isSubmitting = false;

  function showError(inputEl, errEl, message) {
    if (inputEl) inputEl.classList.add("is-error");
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.add("visible");
    }
  }

  function clearError(inputEl, errEl) {
    if (inputEl) inputEl.classList.remove("is-error");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.remove("visible");
    }
  }

  function normalizeAndValidateMoroccanPhone(raw) {
    var cleaned = (raw || "").replace(/[\s.\-()]/g, "");
    var regex = /^(?:0[67]\d{8}|\+212[67]\d{8})$/;
    if (!regex.test(cleaned)) {
      return null;
    }
    return cleaned;
  }

  if (nameInput) {
    nameInput.addEventListener("input", function () {
      clearError(nameInput, nameError);
    });
  }
  if (phoneInput) {
    phoneInput.addEventListener("input", function () {
      clearError(phoneInput, phoneError);
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (isSubmitting) return;

      // Honeypot anti-spam
      if (honeypotInput && honeypotInput.value.trim() !== "") {
        return;
      }

      var valid = true;
      var fullName = (nameInput ? nameInput.value : "").trim();
      var normalizedPhone = normalizeAndValidateMoroccanPhone(phoneInput ? phoneInput.value : "");

      if (fullName.length < 2) {
        showError(
          nameInput,
          nameError,
          "Merci d'indiquer votre nom complet (المرجو إدخال الاسم الكامل)."
        );
        valid = false;
      }

      if (!normalizedPhone) {
        showError(
          phoneInput,
          phoneError,
          "Numéro invalide. Exemple : 0612345678 ou +212612345678 (رقم الهاتف خاصو يبدا بـ 06 أو 07)."
        );
        valid = false;
      }

      if (!valid) return;

      // Protection anti-double-clic
      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Envoi en cours... / <span class="ar">جاري تأكيد الطلب...</span></span>';
      }

      var orderData = {
        name: fullName,
        phone: normalizedPhone,
        offerTitle: selectedOffer.title,
        price: selectedOffer.price
      };

      sessionStorage.setItem("faba_last_order", JSON.stringify(orderData));
      sessionStorage.setItem("faba_pending_purchase", "1");

      var scriptUrl = (cfg.googleScriptUrl || "").trim();

      // Si Google Apps Script n'est pas encore connecté (Phase 2 aperçu local), redirection directe vers merci.html
      if (!scriptUrl) {
        setTimeout(function () {
          window.location.href = "./merci.html";
        }, 450);
        return;
      }

      var payload = new URLSearchParams({
        name: orderData.name,
        phone: orderData.phone,
        offer: orderData.offerTitle,
        price: String(orderData.price)
      });

      fetch(scriptUrl, {
        method: "POST",
        mode: "no-cors",
        body: payload
      })
        .then(function () {
          window.location.href = "./merci.html";
        })
        .catch(function () {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>Confirmer ma commande • <span class="ar">تأكيد الطلب</span></span>';
          }
          showError(
            phoneInput,
            phoneError,
            "Connexion instable. Merci de réessayer ou de commander sur WhatsApp."
          );
        });
    });
  }
})();
