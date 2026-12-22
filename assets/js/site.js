/* Certimens — interactions minimales (aucune dépendance externe). */
(function () {
  "use strict";

  /* Menu mobile ----------------------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");

  if (toggle && nav) {
    // Le tiroir se superpose à la page. Sans verrou, le doigt qui le parcourt
    // fait défiler l'accueil derrière lui, et on se retrouve ailleurs en le
    // refermant. La classe est posée sur <html> : c'est elle qui porte le
    // défilement de la page.
    var LABELS = {
      fr: { open: "Ouvrir le menu", close: "Fermer le menu" },
      en: { open: "Open the menu", close: "Close the menu" },
    };
    var navLang = (document.documentElement.lang || "fr")
      .slice(0, 2)
      .toLowerCase();
    // 404.html is one French-marked page served for every missing address,
    // those under /en/ included. There the button speaks English, and says so
    // to a screen reader, which would otherwise read it with a French voice.
    if (navLang !== "en" && /^\/en(\/|$)/.test(window.location.pathname)) {
      navLang = "en";
      toggle.setAttribute("lang", "en");
      toggle.setAttribute("aria-label", LABELS.en.open);
    }
    var navLabels = LABELS[navLang] || LABELS.fr;
    var behind = document.querySelectorAll("main, .site-footer");

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      // Le burger devient une croix : son nom accessible doit suivre, sans
      // quoi la synthèse vocale annonce « ouvrir le menu » sur un bouton qui
      // le referme.
      toggle.setAttribute(
        "aria-label",
        open ? navLabels.close : navLabels.open
      );
      document.documentElement.classList.toggle("has-nav-open", open);
      // The page under the veil is out of reach for the eye, the pointer and
      // the Tab key; `inert` puts it out of reach for a screen reader's own
      // cursor too, which the focus ring below does not hold back.
      for (var k = 0; k < behind.length; k++) behind[k].inert = open;
      if (open) nav.scrollTop = 0;
    }

    toggle.addEventListener("click", function () {
      setOpen(!nav.classList.contains("is-open"));
    });

    // Échap referme et rend le focus au burger : le tiroir prend tout l'écran,
    // il faut pouvoir en sortir au clavier.
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
        return;
      }

      // Tiroir ouvert, la page derrière est couverte par le voile et
      // verrouillée : le focus ne doit pas y partir. Sans ce rappel, la
      // tabulation quittait le dernier lien du menu pour aller se perdre
      // dans une page qu'on ne voit pas et qu'on ne peut pas faire défiler.
      if (e.key !== "Tab" || !nav.classList.contains("is-open")) return;
      // La liste suit l'ordre du DOM — liens du tiroir, lien de langue, puis
      // burger — pour que l'anneau se referme aux deux bouts. Avec le burger
      // en tête de liste, Tab depuis le burger (dernier dans le DOM) partait
      // dans <main>, sous le voile.
      var focusable = Array.prototype.slice.call(
        nav.querySelectorAll("a[href], button:not([disabled])")
      );
      var lang = document.querySelector(".site-lang");
      if (lang && lang.offsetParent !== null) focusable.push(lang);
      focusable.push(toggle);
      focusable = focusable.filter(function (el) {
        return el === toggle || el.offsetParent !== null;
      });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // Un appui sur le voile referme aussi. Le voile est un pseudo-élément de
    // <body> : on ne peut pas l'écouter directement, mais tout ce qui est
    // dessous est inerte tant que le tiroir est ouvert, donc un clic qui
    // n'atteint ni le tiroir ni le burger est forcément un clic sur le voile.
    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      setOpen(false);
    });

    // Au-dessus de 980 px le tiroir n'existe plus : la feuille de style le
    // masque, mais le verrou de défilement, lui, survivrait à l'élargissement
    // de la fenêtre et bloquerait une page sans menu ouvert.
    var narrow = window.matchMedia("(max-width: 61.25em)");
    if (narrow.addEventListener) {
      narrow.addEventListener("change", function (e) {
        if (!e.matches) setOpen(false);
      });
    }

    // Referme le menu après un clic sur une ancre de la même page. On remonte
    // jusqu'au lien : les entrées du panneau « Solutions » portent un titre et
    // un sous-titre, donc la cible du clic est souvent un élément imbriqué.
    nav.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setOpen(false);
    });
  }

  /* Menu déroulant « Solutions » -------------------------------------------
     Le déclencheur est un bouton : le survol ouvre aussi le panneau, mais rien
     ne dépend du survol seul — au clavier, Entrée ouvre, Échap referme et
     rend le focus au bouton, et un focus qui sort du bloc le referme.

     Le délai de 150 ms à l'ouverture évite que le panneau s'ouvre quand la
     souris ne fait que traverser l'en-tête ; les 200 ms à la fermeture laissent
     la diagonale souris → premier lien sans refermer sous le curseur.

     Sous 980 px, le panneau est une sous-liste toujours dépliée (la feuille de
     style masque le déclencheur) : on ne fait alors rien du tout. */
  var DESKTOP = "(min-width: 61.3125em)";

  function setupDropdown(item) {
    var trigger = item.querySelector(".nav-menu__trigger");
    var menu = item.querySelector(".nav-menu");
    if (!trigger || !menu) return;

    var timer = null;

    function clearTimer() {
      if (timer) {
        window.clearTimeout(timer);
        timer = null;
      }
    }

    function open() {
      clearTimer();
      item.classList.add("nav-item--open");
      trigger.setAttribute("aria-expanded", "true");
    }

    function close() {
      clearTimer();
      item.classList.remove("nav-item--open");
      trigger.setAttribute("aria-expanded", "false");
    }

    function isDesktop() {
      return window.matchMedia(DESKTOP).matches;
    }

    // Le survol ouvre le panneau juste avant que le clic n'arrive : sans ce
    // garde-fou, le clic d'une souris qui vient de survoler le referme
    // aussitôt.
    var hoverOpenedAt = 0;

    trigger.addEventListener("click", function () {
      if (item.classList.contains("nav-item--open")) {
        if (Date.now() - hoverOpenedAt < 400) return;
        close();
      } else open();
    });

    item.addEventListener("mouseenter", function () {
      if (!isDesktop()) return;
      clearTimer();
      timer = window.setTimeout(function () {
        hoverOpenedAt = Date.now();
        open();
      }, 150);
    });

    item.addEventListener("mouseleave", function () {
      if (!isDesktop()) return;
      clearTimer();
      timer = window.setTimeout(close, 200);
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) close();
    });

    // Listened for on the document, not on the block: a panel opened by
    // hovering must close on Escape wherever the focus happens to be (WCAG
    // 1.4.13). The focus only goes back to the trigger if it was inside.
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && item.classList.contains("nav-item--open")) {
        var inside = item.contains(document.activeElement);
        close();
        if (inside) trigger.focus();
      }
    });

    // Un focus qui quitte le bloc referme : c'est la tabulation qui sort du
    // dernier lien, et le pendant clavier du mouseleave.
    item.addEventListener("focusout", function (e) {
      if (!item.contains(e.relatedTarget)) close();
    });

    // Un clic ailleurs dans la page referme aussi, menu ouvert au clic.
    document.addEventListener("click", function (e) {
      if (!item.contains(e.target)) close();
    });

    // Refermer le panneau quand on passe en dessous de 980 px : il y devient
    // une sous-liste, et la classe laissée derrière n'y signifierait plus rien.
    var mq = window.matchMedia(DESKTOP);
    if (mq.addEventListener) {
      mq.addEventListener("change", close);
    }
  }

  var items = document.querySelectorAll(".nav-item");
  for (var i = 0; i < items.length; i++) setupDropdown(items[i]);

  /* Formulaire de contact -------------------------------------------------
     Le message part vers la plateforme : POST /api/contact (dépôt engine,
     internal/contact) le relaie à notre boîte par e-mail, sans rien stocker.
     Le site reste statique — c'est le serveur de l'application qui reçoit.

     La route est gardée par une preuve de travail (ALTCHA) : le widget posé
     dans le formulaire demande un défi à GET /api/pow/contact/challenge, le
     résout dans le navigateur et rend une charge, que la requête porte dans
     l'en-tête X-Proof-Of-Work. Une charge ne sert qu'une fois : après chaque
     envoi, réussi ou non, le widget est remis à zéro.

     Le filet reste le mailto. Tout ce qui empêche l'envoi direct — widget non
     chargé, réseau, serveur injoignable, refus inattendu — y retombe, avec le
     bloc de repli. Une exception : un serveur joint mais muet (voir `unsure`),
     où le message est peut-être parti et où seul le bloc de repli est montré. Et le piège connu du mailto demeure : sur un poste
     d'université sans client mail local (webmail Zimbra, Roundcube, Gmail
     dans le navigateur), il ne se passe rien. D'où ce bloc, révélé juste
     après : l'adresse et le message s'y copient en un clic.

     Le libellé du message suit la langue de la page (<html lang>) : la même
     page existe en français et en anglais sous /en/, et le visiteur ne doit
     pas recevoir un brouillon dans l'autre langue. */
  var STRINGS = {
    fr: {
      subject: "[Site Certimens] Message de ",
      visitor: "un visiteur",
      name: "Nom",
      email: "Email",
      org: "Établissement",
      profile: "Profil",
      separator: " : ",
      signature: "— Envoyé depuis le formulaire de certimens.fr",
      copy: "Copier",
      copied: "Copié ✓",
      copyFail: "Copie impossible",
      sending: "Envoi en cours…",
      proving: "Vérification en cours, un instant…",
      sent: "Message envoyé. Nous répondons sous 24 heures ouvrées.",
      invalid:
        "Le message n'a pas été envoyé\u00a0: corrigez le champ signalé, puis renvoyez-le.",
      invalidMany:
        "Le message n'a pas été envoyé\u00a0: corrigez les champs signalés, puis renvoyez-le.",
      // {label} is the visible label of the field: the message names it.
      required: "Le champ «\u00a0{label}\u00a0» est obligatoire.",
      badEmail:
        "Le champ «\u00a0{label}\u00a0» ne contient pas une adresse valide. Format attendu\u00a0: nom@domaine.fr.",
      proofVerifying: "Vérification anti-robot en cours…",
      proofVerified: "Vérification anti-robot terminée.",
      errors: {
        name: "Ce nom est trop long. Raccourcissez-le.",
        email:
          "Le serveur refuse cette adresse. Vérifiez-la\u00a0: une seule adresse, de la forme nom@domaine.fr.",
        message: "Ce message est trop long. Raccourcissez-le.",
      },
      busy: "Trop de messages envoyés en peu de temps. Réessayez dans quelques minutes.",
      failed:
        "L'envoi direct a échoué\u00a0: nous ouvrons votre logiciel de messagerie à la place.",
      unsure:
        "Le serveur n'a pas répondu à temps\u00a0: votre message est peut-être parti, peut-être pas. Pour en être sûr, copiez-le ci-dessous et envoyez-le à {to}.",
      mailLong:
        "Votre message est trop long pour être transmis à votre logiciel de messagerie\u00a0: celui-ci s'ouvre sans le texte. Copiez-le avec «\u00a0Copier le message\u00a0», puis collez-le dans le mail.",
      badField: "Le champ «\u00a0{label}\u00a0» n'est pas valide\u00a0: {why}",
      proofDown:
        "Vérification indisponible. Vous pouvez envoyer quand même\u00a0: votre logiciel de messagerie prendra le relais.",
      proof: {
        // The checkbox is `required`: its label says so, as the asterisk does
        // for the fields of the form (RGAA 11.10).
        label: "Je ne suis pas un robot (obligatoire)",
        verifying: "Vérification…",
        verified: "Vérifié",
        error: "Vérification impossible. Rechargez la page et réessayez.",
        expired: "La vérification a expiré. Rechargez la page.",
        waitAlert: "Vérification en cours, un instant…",
        footer:
          // No tabindex="-1" here: a link the keyboard cannot reach is a link
          // a keyboard user does not have. Both labels say the link opens a
          // new window, as the widget's own English strings do.
          'Preuve de travail par <a href="https://altcha.org/" target="_blank" rel="noopener" aria-label="ALTCHA (site officiel, nouvelle fenêtre)">ALTCHA</a>',
        ariaLinkLabel: "ALTCHA (site officiel, nouvelle fenêtre)",
      },
      templates: {
        pilote:
          "Bonjour,\n\nNous souhaitons mettre en place un programme pilote.\n\n" +
          "Formation\u00a0: \n" +
          "Type de travail (mémoire, rapport, projet de code…)\u00a0: \n" +
          "Nombre d'étudiants\u00a0: \n" +
          "Date de lancement envisagée\u00a0: \n",
      },
    },
    en: {
      subject: "[Certimens website] Message from ",
      visitor: "a visitor",
      name: "Name",
      email: "Email",
      org: "Institution",
      profile: "Profile",
      separator: ": ",
      signature: "— Sent from the form on certimens.fr",
      copy: "Copy",
      copied: "Copied ✓",
      copyFail: "Copy failed",
      sending: "Sending…",
      proving: "Checking, one moment…",
      sent: "Message sent. We reply within one working day.",
      invalid: "The message was not sent: correct the field indicated, then send it again.",
      invalidMany:
        "The message was not sent: correct the fields indicated, then send it again.",
      required: "The “{label}” field is required.",
      badEmail:
        "The “{label}” field does not hold a valid address. Expected format: name@domain.com.",
      proofVerifying: "Anti-robot check in progress…",
      proofVerified: "Anti-robot check complete.",
      errors: {
        name: "This name is too long. Shorten it.",
        email:
          "The server refuses this address. Check it: a single address, in the form name@domain.com.",
        message: "This message is too long. Shorten it.",
      },
      busy: "Too many messages in a short time. Try again in a few minutes.",
      failed: "Direct sending failed: we are opening your mail application instead.",
      unsure:
        "The server did not answer in time: your message may have been sent, or not. To be sure, copy it below and send it to {to}.",
      mailLong:
        "Your message is too long to be handed to your mail application, which opens without the text. Copy it with “Copy the message”, then paste it into the mail.",
      badField: "The “{label}” field is not valid: {why}",
      proofDown:
        "Verification unavailable. You can send anyway: your mail application will take over.",
      // The widget ships its English strings; only the label changes, to say
      // that the checkbox is required.
      proof: {
        label: "I’m not a robot (required)",
      },
      templates: {
        pilote:
          "Hello,\n\nWe would like to set up a pilot programme.\n\n" +
          "Course: \n" +
          "Kind of work (dissertation, report, coding project…): \n" +
          "Number of students: \n" +
          "Intended start date: \n",
      },
    },
  };

  var lang = (document.documentElement.lang || "fr").slice(0, 2).toLowerCase();
  var t = STRINGS[lang] || STRINGS.fr;

  function field(form, name) {
    var el = form.elements[name];
    return el ? (el.value || "").trim() : "";
  }

  /* Copie dans le presse-papier, avec repli sur un <textarea> hors écran :
     navigator.clipboard n'existe pas sur les navigateurs anciens, et le
     visiteur qu'on cherche à rattraper ici est précisément celui dont le
     poste est mal équipé. */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      if (ok) resolve();
      else reject(new Error("copy unsupported"));
    });
  }

  /* Le bouton change son propre libellé pour dire « Copié ». À l'œil c'est
     limpide ; à la synthèse vocale, la mutation d'un bouton déjà lu ne
     remonte pas de façon fiable. Une région live posée à côté énonce le
     résultat, et elle seule.

     There are two of them, both in the page from the start: `status` (polite)
     says what succeeded or what is under way, `alert` (assertive) says what
     failed. A failure spoken through role="status" is what RGAA 7.5.2 refuses:
     a message that warns of an error is an alert. */
  function announcer(form, role) {
    var el = form.querySelector('[data-announce="' + role + '"]');
    if (!el) {
      el = document.createElement("p");
      el.className = "sr-only";
      el.setAttribute("role", role);
      el.setAttribute("aria-live", role === "alert" ? "assertive" : "polite");
      el.setAttribute("aria-atomic", "true");
      el.setAttribute("data-announce", role);
      form.appendChild(el);
    }
    return el;
  }

  function wireCopyButton(btn, getText, say) {
    btn.addEventListener("click", function () {
      var label = btn.getAttribute("data-label") || btn.textContent.trim();
      btn.setAttribute("data-label", label);
      function done(message, failed) {
        btn.textContent = message;
        // The tick is a drawing for the eye; read aloud it is a stray word.
        say(message.replace(/\s*✓/, ""), failed);
        window.setTimeout(function () {
          btn.textContent = label;
        }, 2200);
      }
      copyText(getText()).then(
        function () {
          done(t.copied);
        },
        function () {
          done(t.copyFail, true);
        }
      );
    });
  }

  var form = document.querySelector("[data-mailto-form]");

  if (form) {
    var to = form.getAttribute("data-mailto-form");
    var fallback = form.querySelector("[data-fallback]");

    /* `?sujet=pilote`, set by the button of the pilot pages in both languages,
       starts the message with what we need to answer. The parameter only picks
       one of the templates above — an unknown value does nothing, and nothing
       from the URL is written to the page. The visitor's own text (brought back
       by the browser's Back button) is left alone, and the focus does not move.
       Setting `value` and not the default leaves the field empty after a
       successful send. */
    var message = form.elements.message;
    var topic = window.URLSearchParams
      ? new URLSearchParams(window.location.search).get("sujet")
      : null;
    if (
      message &&
      !message.value &&
      topic &&
      Object.prototype.hasOwnProperty.call(t.templates, topic)
    ) {
      message.value = t.templates[topic];
      message.rows = 12; // the template stays in view, wrapped lines included
    }

    function composeBody() {
      var parts = [t.name + t.separator + field(form, "name")];
      parts.push(t.email + t.separator + field(form, "email"));
      var org = field(form, "organisation");
      if (org) parts.push(t.org + t.separator + org);
      var profile = field(form, "profile");
      if (profile) parts.push(t.profile + t.separator + profile);
      return (
        parts.join("\n") + "\n\n" + field(form, "message") + "\n\n" + t.signature
      );
    }

    /* Le repli : le client mail du visiteur, puis le bloc qui permet de s'en
       sortir à la main. */
    /* A mail client is handed the message in an address, and most of them
       give up on a long one — some open with the text cut, some do not open at
       all. Past this length the address carries the subject alone, and the
       visitor is told to paste the message, which the block below copies. */
    var MAILTO_MAX = 1800; // characters, once encoded

    function revealFallback() {
      // Le focus y va : apparaître sous un bouton qu'on vient d'actionner
      // ne se remarque pas à la synthèse vocale.
      if (fallback) {
        fallback.classList.add("is-on");
        fallback.setAttribute("tabindex", "-1");
        fallback.focus();
      }
    }

    /* Returns true when the message was too long to travel with the address. */
    function sendByMail() {
      var subject = t.subject + (field(form, "name") || t.visitor);
      var body = encodeURIComponent(composeBody());
      var oversize = body.length > MAILTO_MAX;

      window.location.href =
        "mailto:" +
        to +
        "?subject=" +
        encodeURIComponent(subject) +
        (oversize ? "" : "&body=" + body);

      // Révélé sans condition : il n'existe aucun moyen fiable de savoir si
      // le client mail s'est ouvert. Mieux vaut l'afficher toujours que de
      // laisser le visiteur devant un bouton qui n'a rien fait.
      revealFallback();
      return oversize;
    }

    /* L'envoi direct ------------------------------------------------------ */
    var api = form.getAttribute("data-contact-api");
    var proof = form.querySelector("altcha-widget");
    var submit = form.querySelector('button[type="submit"]');
    var payload = null; // la charge résolue, valable une fois
    var waiting = null; // l'envoi qui attend la fin de la vérification
    var busy = false;
    var SEND_TIMEOUT = 20000; // ms: past that, the server is as good as down

    // Le widget ne parle français que si on le lui apprend : son paquet
    // n'embarque que l'anglais, et chaque fichier de langue d'ALTCHA est une
    // copie entière du widget. Mêmes libellés que l'application.
    // (On an English page the same code only overrides the label.)
    if (t.proof && window.$altcha && window.$altcha.i18n) {
      var english = window.$altcha.i18n.get("en") || {};
      var own = {};
      var key;
      for (key in english) own[key] = english[key];
      for (key in t.proof) own[key] = t.proof[key];
      window.$altcha.i18n.set(STRINGS[lang] ? lang : "fr", own);
    }

    // When the check fails, the widget shows the raw reason, in English
    // ("Error: Failed to fetch"). What the visitor needs is what to do next.
    if (proof && typeof proof.configure === "function") {
      proof.configure({
        formatError: function () {
          return t.proofDown;
        },
      });
    }

    // The visible outcome of a submission. It is not itself a live region:
    // it sits in `display: none` until its first message, and a region that
    // appears already filled is not announced reliably. The announcement goes
    // through the off-screen region below (`say`), which is in the page from
    // the start and is the only one to speak.
    var status = document.createElement("p");
    status.className = "form__status";
    form.insertBefore(status, fallback || null);

    function show(message, kind) {
      status.className =
        "form__status is-on" + (kind ? " form__status--" + kind : "");
      status.textContent = message;
      // The outcome of a submission replaces the previous one in both regions:
      // "message sent" must not leave the last error readable beside it.
      // (An answer can come back before "sending…" has even been spoken.)
      hush("status");
      hush("alert");
      say(message, kind === "error");
    }

    // `aria-disabled` and not `disabled`: a disabled button drops the focus it
    // holds, and a keyboard user would start the page over after each send.
    // `busy` is what refuses the second submission.
    function setBusy(on) {
      busy = on;
      if (submit) submit.setAttribute("aria-disabled", String(on));
    }

    // The visitor's own fields, without the widget's checkbox. Only used while
    // the browser's validation is off (see `statechange` below): it reports
    // every field at fault, as a submission the browser validates does.
    function fieldsAreValid() {
      var valid = true;
      for (var n = 0; n < form.elements.length; n++) {
        var el = form.elements[n];
        if (proof && proof.contains(el)) continue;
        // checkValidity() fires `invalid`, which the listener below turns into
        // a message under the field.
        if (!el.checkValidity()) valid = false;
      }
      return valid;
    }

    /* The server answers one code for every refused field. Which one it is has
       to be worked out here, from the bounds it applies: they count bytes, so
       an accented text reaches them before the `maxlength` of its field does.
       Neither the name nor the message being too long, only the address is
       left — the browser accepts some that the server does not. */
    var MAX_NAME = 120;
    var MAX_MESSAGE = 5000;

    function bytes(text) {
      if (window.TextEncoder) return new TextEncoder().encode(text).length;
      return unescape(encodeURIComponent(text)).length; // browsers before 2017
    }

    /* The field that is over the server's bound, or null. Asked before the
       message leaves, so that a text the server would refuse costs neither a
       proof of work nor a round trip. */
    function tooLong(sent) {
      if (bytes(sent.name) > MAX_NAME) return "name";
      if (bytes(sent.message) > MAX_MESSAGE) return "message";
      return null;
    }

    function refusedField(sent) {
      return tooLong(sent) || "email";
    }

    // Writes the error under its field and ties it to it. It goes away as
    // soon as the field is edited. The same paragraph serves the server's
    // refusals and the browser's own checks: a second error on a field
    // replaces the text of the first.
    function mark(el, message) {
      var id = el.id + "-error";
      var error = document.getElementById(id);
      if (error) {
        error.textContent = message;
        return;
      }
      var hint = el.getAttribute("aria-describedby");
      error = document.createElement("p");
      error.id = id;
      error.className = "field__error";
      error.textContent = message;
      el.parentNode.appendChild(error);
      el.setAttribute("aria-invalid", "true");
      el.setAttribute("aria-describedby", hint ? hint + " " + id : id);
      el.addEventListener("input", function clear() {
        el.removeEventListener("input", clear);
        error.parentNode.removeChild(error);
        el.removeAttribute("aria-invalid");
        if (hint) el.setAttribute("aria-describedby", hint);
        else el.removeAttribute("aria-describedby");
      });
    }

    // A refusal from the server: the error, and the focus on the field.
    function flag(name) {
      var el = form.elements[name];
      if (!el) return;
      mark(el, t.errors[name]);
      el.focus();
    }

    /* The browser's own checks (`required`, `type="email"`) keep deciding what
       is valid, but their bubble is replaced: it names no field, it is gone
       after a few seconds and it leaves nothing in the page for whoever comes
       back to the field. Each field at fault gets a message that names it,
       under it and tied to it, with aria-invalid (RGAA 11.10); the first one
       takes the focus, and one alert says the message was not sent.
       The widget's checkbox is `required` too, and comes last in the form.
       When it is the only thing missing, nobody has anything to correct: the
       check simply has not run yet. The submission then goes through with the
       browser's validation off, and the submit handler below waits for the
       proof, as it does whenever one is under way. */
    var invalidRound = null; // fields refused during one validation pass

    function labelOf(el) {
      var label = el.labels && el.labels[0];
      if (!label) return el.name;
      // Without the asterisk, which is a mark for the eye.
      var copy = label.cloneNode(true);
      var marks = copy.querySelectorAll(".req");
      for (var q = 0; q < marks.length; q++) marks[q].parentNode.removeChild(marks[q]);
      return copy.textContent.replace(/\s+/g, " ").trim();
    }

    form.addEventListener(
      "invalid",
      function (e) {
        var el = e.target;
        if (!el.id) return;
        if (proof && proof.contains(el)) {
          // Without requestSubmit() the bubble of the browser stays.
          if (typeof form.requestSubmit !== "function") return;
          e.preventDefault();
          // Fields at fault were reported first: by the time they are
          // corrected, the check will have run.
          if (invalidRound) return;
          window.setTimeout(function () {
            form.noValidate = true; // `statechange` sets it back
            form.requestSubmit();
          }, 0);
          return;
        }
        e.preventDefault();
        // What the browser found wrong decides the wording. Anything that is
        // neither an empty field nor a malformed address gets the browser's
        // own sentence, under the name of the field.
        var template = el.validity.valueMissing
          ? t.required
          : el.validity.typeMismatch && el.type === "email"
            ? t.badEmail
            : t.badField.replace("{why}", el.validationMessage || "");
        mark(el, template.replace("{label}", labelOf(el)));
        if (invalidRound) {
          invalidRound.push(el);
          return;
        }
        invalidRound = [el];
        // Every `invalid` event of one pass is dispatched in the same task.
        window.setTimeout(function () {
          var fields = invalidRound;
          invalidRound = null;
          show(fields.length > 1 ? t.invalidMany : t.invalid, "error");
          fields[0].focus();
        }, 0);
      },
      true
    );

    // Vrai seulement si le script du widget a tourné : sinon <altcha-widget>
    // est un élément inconnu, qui ne résoudra jamais rien.
    function canSendDirect() {
      return !!(
        api &&
        proof &&
        window.fetch &&
        window.customElements &&
        window.customElements.get("altcha-widget")
      );
    }

    function resetProof() {
      payload = null;
      if (proof && typeof proof.reset === "function") proof.reset();
    }

    function giveUp() {
      waiting = null;
      setBusy(false);
      resetProof();
      show(sendByMail() ? t.mailLong : t.failed, "error");
    }

    /* The server was reached and did not answer within SEND_TIMEOUT. It may
       have relayed the message all the same: opening the mail client now would
       send it a second time and tell the visitor it had failed. They are told
       what is known — nothing — and given the block to send it by hand. */
    function unsure() {
      setBusy(false);
      resetProof();
      show(t.unsure.replace("{to}", to), "error");
      revealFallback();
    }

    // Le corps de la requête. La route ne connaît ni « établissement » ni
    // « profil » : ils entrent en tête du message, comme dans le mailto.
    function requestBody() {
      var lines = [];
      var org = field(form, "organisation");
      if (org) lines.push(t.org + t.separator + org);
      var profile = field(form, "profile");
      if (profile) lines.push(t.profile + t.separator + profile);
      var head = lines.length ? lines.join("\n") + "\n\n" : "";
      return {
        name: field(form, "name"),
        email: field(form, "email"),
        message: head + field(form, "message") + "\n\n" + t.signature,
        kind: "help",
      };
    }

    function post() {
      var spent = payload;
      payload = null;
      var body = requestBody();
      show(t.sending);
      // Without a limit, a server that accepts the connection and never
      // answers would leave the visitor on "sending" for good.
      var abort = window.AbortController ? new AbortController() : null;
      var timedOut = false;
      var limit = window.setTimeout(function () {
        timedOut = true;
        if (abort) abort.abort();
      }, SEND_TIMEOUT);
      window
        .fetch(api, {
          method: "POST",
          signal: abort ? abort.signal : undefined,
          headers: {
            "Content-Type": "application/json",
            "X-Proof-Of-Work": spent,
          },
          body: JSON.stringify(body),
        })
        .then(function (res) {
          window.clearTimeout(limit);
          if (res.status === 204) {
            setBusy(false);
            form.reset();
            resetProof();
            if (fallback) fallback.classList.remove("is-on");
            show(t.sent, "ok");
            return;
          }
          // Deux refus que le visiteur peut corriger lui-même : le mailto
          // n'y changerait rien, on les dit et on rend la main.
          if (res.status === 400 || res.status === 429) {
            setBusy(false);
            resetProof();
            show(res.status === 400 ? t.invalid : t.busy, "error");
            if (res.status === 400) flag(refusedField(body));
            return;
          }
          giveUp();
        })
        .catch(function () {
          window.clearTimeout(limit);
          if (timedOut) unsure();
          else giveUp();
        });
    }

    if (proof) {
      // The widget shows its failure in our words (formatError, above) but
      // keeps the raw reason, in English, in a `title` on the same message.
      if (window.MutationObserver) {
        new MutationObserver(function () {
          var raw = proof.querySelector(".altcha-error[title]");
          if (raw) raw.removeAttribute("title");
        }).observe(proof, { childList: true, subtree: true });
      }

      var renewing = false; // an expired proof is being computed again

      proof.addEventListener("statechange", function (e) {
        var detail = e.detail || {};
        payload =
          detail.state === "verified" && detail.payload ? detail.payload : null;
        // The widget only rewrites the label of its checkbox ("Verifying…",
        // "Verified"): a change nobody hears unless the focus is on it. The
        // check runs by itself while the visitor fills in the fields, so its
        // progress and its result go through the polite region (RGAA 7.5).
        // Not while a submission waits for it: that one has its own message.
        // Nor when an expired proof is being renewed (below): that happens
        // every ten minutes behind somebody who is writing, and changes
        // nothing for them.
        if (!waiting && !busy && !renewing) {
          if (detail.state === "verifying") say(t.proofVerifying);
          else if (detail.state === "verified") say(t.proofVerified);
        }
        if (detail.state === "verified" || detail.state === "error") {
          renewing = false;
        }
        // The widget's checkbox is `required` and stays unchecked when the
        // check fails — server down, address filtered by a campus proxy. The
        // browser then refused every submission before this script saw it, and
        // the mail fallback below never ran. While the check is failing, the
        // validation is ours: every field but that checkbox.
        form.noValidate = detail.state === "error";
        // Un défi vaut dix minutes, et un message soigné en prend parfois
        // plus : plutôt que de laisser le widget demander de recharger la
        // page — et de perdre ce qui est écrit —, on relance la vérification.
        if (detail.state === "expired" && !waiting) {
          if (typeof proof.verify === "function") {
            renewing = true;
            var again = proof.verify();
            if (again && typeof again.catch === "function") {
              again.catch(function () {});
            }
          }
          return;
        }
        if (!waiting) return;
        if (payload) {
          window.clearTimeout(waiting);
          waiting = null;
          post();
        } else if (detail.state === "error" || detail.state === "expired") {
          window.clearTimeout(waiting);
          giveUp();
        }
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;
      if (form.noValidate && !fieldsAreValid()) return;

      if (!canSendDirect()) {
        if (sendByMail()) show(t.mailLong, "error");
        return;
      }

      // The server counts bytes where `maxlength` counts characters: a long
      // accented message passes the one and not the other. Said here, under
      // the field, before a proof of work is spent on a message it would refuse.
      var over = tooLong(requestBody());
      if (over) {
        show(t.invalid, "error");
        flag(over);
        return;
      }

      setBusy(true);
      if (payload) {
        post();
        return;
      }

      // La vérification n'est pas finie. En pratique le widget retient
      // lui-même l'envoi tant qu'il n'a pas fini (sa case est « required ») :
      // l'écouteur `invalid` plus haut renvoie alors ici, validation coupée.
      // On lance, on attend, pas indéfiniment : un téléphone fatigué met
      // quelques secondes, pas trente.
      show(t.proving);
      waiting = window.setTimeout(giveUp, 30000);
      var state = typeof proof.getState === "function" ? proof.getState() : "";
      if (state !== "verifying" && typeof proof.verify === "function") {
        var started = proof.verify();
        if (started && typeof started.catch === "function") {
          started.catch(function () {});
        }
      }
    });

    var live = announcer(form, "status");
    var liveAlert = announcer(form, "alert");
    // Emptied, then filled a moment later: the same sentence said twice in a
    // row is announced twice. Only its own region is touched — the widget's
    // "check complete" must not wipe an error that is waiting to be spoken.
    var pending = { status: 0, alert: 0 }; // the announcement each region waits for

    function hush(role) {
      window.clearTimeout(pending[role]);
      (role === "alert" ? liveAlert : live).textContent = "";
    }

    function say(message, failed) {
      var role = failed ? "alert" : "status";
      var region = failed ? liveAlert : live;
      hush(role);
      pending[role] = window.setTimeout(function () {
        region.textContent = message;
      }, 60);
    }

    // Il y a deux boutons « copier l'adresse » : un à côté de l'envoi, un
    // dans le bloc de repli. Les deux doivent marcher.
    var addressButtons = form.querySelectorAll("[data-copy-address]");
    for (var a = 0; a < addressButtons.length; a++) {
      wireCopyButton(
        addressButtons[a],
        function () {
          return to;
        },
        say
      );
    }

    var messageButtons = form.querySelectorAll("[data-copy-message]");
    for (var m = 0; m < messageButtons.length; m++) {
      wireCopyButton(messageButtons[m], composeBody, say);
    }
  }
})();
