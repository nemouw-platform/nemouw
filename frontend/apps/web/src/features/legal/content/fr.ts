import type { LegalContent } from "@/features/legal/types"

export const legal: LegalContent = {
  privacy: {
    title: "Politique de confidentialité",
    description:
      "Ce que Nemouw collecte, pourquoi, qui le voit et les choix dont vous disposez.",
    intro:
      "Nemouw aide les patients au Liban à trouver des spécialistes paramédicaux vérifiés, et aide ces spécialistes à être trouvés. Cette politique explique ce que nous collectons lorsque vous utilisez le site, pourquoi, qui peut le voir et ce que vous pouvez faire.",
    sections: [
      {
        id: "who-we-are",
        title: "Qui nous sommes",
        body: [
          "Nemouw gère ce site. Pour toute question sur cette politique ou sur vos informations, écrivez-nous à {email}.",
        ],
      },
      {
        id: "what-we-collect",
        title: "Ce que nous collectons",
        body: [
          "Vous pouvez chercher des spécialistes et lire leurs profils sans compte. Ce que nous collectons dépend de votre utilisation du site :",
          [
            "Visiteurs : lorsque vous ouvrez le profil d'un spécialiste ou touchez son bouton WhatsApp, votre navigateur garde un code aléatoire pour que nous comptions chaque visiteur une fois par jour. Nous n'enregistrons qu'une forme brouillée de ce code, avec la date. Nous n'enregistrons ni votre nom ni votre adresse IP avec lui.",
            "Spécialistes : votre nom, votre adresse e-mail et votre mot de passe (enregistré brouillé, jamais lisible) ; votre profil (photo, image de couverture, description, langues, genre, années d'expérience, âges pris en charge, fourchette de prix, troubles pris en charge, lieux d'exercice et horaires, numéro WhatsApp) ; et les documents que vous envoyez pour prouver vos qualifications.",
            "Personnel des syndicats : votre nom, votre adresse e-mail et votre rôle dans votre syndicat.",
            "Connexion : pour chaque session connectée, nous gardons l'adresse IP et le navigateur de l'appareil, pour protéger les comptes.",
          ],
        ],
      },
      {
        id: "what-is-public",
        title: "Ce qui est public",
        body: [
          "Le profil d'un spécialiste devient public une fois que son syndicat l'a vérifié : tout le monde peut voir son nom, sa photo, sa description, ses lieux d'exercice, ses horaires, ses prix et son numéro WhatsApp. C'est le but du site.",
          "Les documents qu'un spécialiste envoie pour prouver ses qualifications ne sont jamais publics. Seuls le personnel de son syndicat et l'équipe Nemouw peuvent les voir, pour le vérifier.",
        ],
      },
      {
        id: "how-we-use-it",
        title: "Comment nous les utilisons",
        body: [
          "Nous utilisons vos informations uniquement pour faire fonctionner Nemouw :",
          [
            "montrer les spécialistes vérifiés dans les résultats de recherche et sur leurs profils ;",
            "permettre aux syndicats de vérifier les qualifications d'un spécialiste ;",
            "envoyer les codes d'inscription et les e-mails de mot de passe ;",
            "montrer aux spécialistes combien de personnes ont vu leur profil ou les ont contactés ;",
            "protéger les comptes.",
          ],
          "Nous ne vendons pas vos informations, nous n'affichons pas de publicité et nous n'utilisons aucun outil d'analyse ou de suivi tiers.",
        ],
      },
      {
        id: "cookies",
        title: "Cookies et stockage du navigateur",
        body: [
          "Nous gardons quelques petits éléments dans votre navigateur, tous nécessaires au fonctionnement du site :",
          [
            "deux cookies de connexion qui vous gardent connecté. Les scripts de la page ne peuvent pas les lire ;",
            "un cookie qui retient votre langue ;",
            "votre choix de mode clair ou sombre ;",
            "le code visiteur aléatoire décrit plus haut.",
          ],
          "Nous n'utilisons aucun cookie publicitaire. Effacer les données de votre navigateur les supprime tous ; il faudra ensuite vous reconnecter.",
        ],
      },
      {
        id: "sharing",
        title: "Avec qui nous les partageons",
        body: [
          "Nous ne partageons des informations que lorsque c'est nécessaire :",
          [
            "avec votre syndicat, si vous êtes spécialiste, pour qu'il puisse vous vérifier ;",
            "avec les entreprises qui hébergent le site, stockent ses fichiers et envoient ses e-mails, uniquement pour qu'elles nous fournissent ces services ;",
            "avec les autorités, lorsque la loi l'exige.",
          ],
          "Les liens vers WhatsApp et Google Maps ouvrent ces services, qui ont leurs propres politiques de confidentialité.",
        ],
      },
      {
        id: "how-long",
        title: "Combien de temps nous les gardons",
        body: [
          "Nous gardons vos informations tant que votre compte existe. Lorsqu'un compte est supprimé, le profil quitte immédiatement les résultats de recherche, et les informations et fichiers du compte sont effacés dans les 30 jours.",
        ],
      },
      {
        id: "your-choices",
        title: "Vos choix",
        body: [
          [
            "Les spécialistes peuvent consulter et corriger leurs informations à tout moment depuis leur tableau de bord.",
            "Vous pouvez nous demander une copie de vos informations, ou la suppression de votre compte, en écrivant à {email}.",
            "Vous pouvez effacer le stockage de votre navigateur à tout moment pour supprimer le code visiteur.",
          ],
        ],
      },
      {
        id: "changes",
        title: "Modifications de cette politique",
        body: [
          "Lorsque nous modifions cette politique, nous mettons à jour la date en haut de cette page. Si un changement concerne les personnes ayant un compte, nous les prévenons par e-mail avant qu'il ne s'applique.",
        ],
      },
    ],
  },
  terms: {
    title: "Conditions d'utilisation",
    description:
      "Les règles d'utilisation de Nemouw, pour les patients, les spécialistes et les syndicats.",
    intro:
      "Ces conditions s'appliquent à toute personne qui utilise Nemouw : les patients qui cherchent des soins, les spécialistes qui publient un profil et le personnel des syndicats qui les vérifie. En utilisant le site, vous les acceptez.",
    sections: [
      {
        id: "what-nemouw-is",
        title: "Ce qu'est Nemouw",
        body: [
          "Nemouw est un annuaire. Il aide les patients à trouver des spécialistes paramédicaux au Liban et à les contacter directement. Nemouw ne fournit pas de soins et n'est pas partie aux soins qu'un spécialiste dispense.",
          "Nemouw n'est pas fait pour les urgences. En cas d'urgence, appelez le numéro d'urgence local ou rendez-vous à l'hôpital le plus proche.",
        ],
      },
      {
        id: "using-the-site",
        title: "Utiliser le site",
        body: [
          "Chercher et lire des profils est gratuit. En utilisant le site, merci de ne pas :",
          [
            "copier des profils en masse, ni collecter les coordonnées des spécialistes pour leur envoyer des messages non sollicités ;",
            "tenter d'accéder aux comptes d'autrui ou de contourner la sécurité du site ;",
            "utiliser le site d'une manière contraire à la loi ou nuisible à autrui.",
          ],
        ],
      },
      {
        id: "specialist-accounts",
        title: "Comptes de spécialiste",
        body: [
          "Si vous créez un compte de spécialiste, vous vous engagez à :",
          [
            "donner votre vrai nom et des informations exactes sur votre pratique, et les tenir à jour ;",
            "n'envoyer que des documents qui sont réellement les vôtres ;",
            "garder votre mot de passe pour vous, et nous prévenir si vous pensez que quelqu'un d'autre a utilisé votre compte ;",
            "n'avoir qu'un compte par personne.",
          ],
          "Votre profil ne devient public qu'après sa vérification par votre syndicat.",
        ],
      },
      {
        id: "verification",
        title: "Ce que signifie « vérifié »",
        body: [
          "Un spécialiste vérifié est un spécialiste dont le syndicat a contrôlé les qualifications. Cela montre que ses documents ont été acceptés au moment du contrôle. Cela ne garantit ni la qualité ni le résultat de ses soins.",
        ],
      },
      {
        id: "your-content",
        title: "Votre contenu",
        body: [
          "Ce que vous publiez sur Nemouw (votre photo, votre description, les détails de votre pratique) reste à vous. Vous autorisez Nemouw à l'afficher sur le site tant que votre profil est publié. Vous confirmez avoir le droit de le publier, y compris toute photo d'autres personnes.",
        ],
      },
      {
        id: "contacting-specialists",
        title: "Contacter un spécialiste",
        body: [
          "Lorsque vous contactez un spécialiste par WhatsApp ou par téléphone, vous traitez directement avec lui. Les rendez-vous, les prix, les paiements et les soins eux-mêmes sont convenus entre vous et le spécialiste. Les prix affichés sur un profil sont indiqués par le spécialiste, à titre indicatif.",
        ],
      },
      {
        id: "liability",
        title: "Notre responsabilité",
        body: [
          "Nous faisons en sorte que le site reste disponible et ses informations exactes, mais les profils sont rédigés par les spécialistes, et nous ne pouvons pas garantir que tout y est complet ou à jour. Dans la mesure permise par la loi, Nemouw n'est pas responsable des soins dispensés par un spécialiste, ni des pertes liées à la confiance accordée à un profil.",
        ],
      },
      {
        id: "suspension",
        title: "Suspension d'un compte",
        body: [
          "Nous, ou le syndicat d'un spécialiste, pouvons suspendre un profil ou un compte qui enfreint ces conditions, donne de fausses informations ou met des patients en danger. Vous pouvez cesser d'utiliser Nemouw à tout moment.",
        ],
      },
      {
        id: "law",
        title: "Droit applicable",
        body: ["Ces conditions sont régies par le droit libanais."],
      },
      {
        id: "changes",
        title: "Modifications et questions",
        body: [
          "Lorsque nous modifions ces conditions, nous mettons à jour la date en haut de cette page. Si un changement concerne les personnes ayant un compte, nous les prévenons par e-mail avant qu'il ne s'applique. Vos questions sur ces conditions peuvent être envoyées à {email}.",
        ],
      },
    ],
  },
}
