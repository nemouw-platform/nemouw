import type { LegalContent } from "@/features/legal/types"

export const legal: LegalContent = {
  privacy: {
    title: "Privacy policy",
    description:
      "What Nemouw collects, why, who sees it, and the choices you have.",
    intro:
      "Nemouw helps patients in Lebanon find verified allied health specialists, and helps those specialists be found. This policy explains what we collect when you use the site, why we collect it, who can see it, and what you can do about it.",
    sections: [
      {
        id: "who-we-are",
        title: "Who we are",
        body: [
          "Nemouw runs this website. If you have a question about this policy or about your information, write to us at {email}.",
        ],
      },
      {
        id: "what-we-collect",
        title: "What we collect",
        body: [
          "You can search for specialists and read their profiles without an account. What we collect depends on how you use the site:",
          [
            "Visitors: when you open a specialist's profile or tap their WhatsApp button, your browser keeps a random code so we can count each visitor once a day. We store only a scrambled form of that code, with the date. We do not store your name or your IP address with it.",
            "Specialists: your name, email address and password (stored scrambled, never readable); your profile (photo, cover image, description, languages, gender, years of experience, the ages you treat, your price range, the conditions you treat, your practice locations and opening hours, and your WhatsApp number); and the documents you upload to prove your qualifications.",
            "Syndicate staff: your name, email address and role in your syndicate.",
            "Signing in: for every signed-in session we keep the device's IP address and browser, to keep accounts secure.",
          ],
        ],
      },
      {
        id: "what-is-public",
        title: "What is public",
        body: [
          "A specialist's profile is public once their syndicate has verified them: anyone can see their name, photo, description, locations, opening hours, prices and WhatsApp number. That is the purpose of the site.",
          "The documents a specialist uploads to prove their qualifications are never public. Only the staff of their syndicate and the Nemouw team can see them, to verify the specialist.",
        ],
      },
      {
        id: "how-we-use-it",
        title: "How we use it",
        body: [
          "We use your information only to run Nemouw:",
          [
            "showing verified specialists in search results and on their profiles;",
            "letting syndicates check a specialist's qualifications;",
            "sending sign-up codes and password emails;",
            "showing specialists how many people viewed their profile or contacted them;",
            "keeping accounts secure.",
          ],
          "We do not sell your information, we do not show ads, and we do not use third-party analytics or tracking tools.",
        ],
      },
      {
        id: "cookies",
        title: "Cookies and browser storage",
        body: [
          "We keep a few small items in your browser, each needed for the site to work:",
          [
            "two sign-in cookies that keep you signed in. Scripts on the page cannot read them;",
            "a cookie that remembers your language;",
            "your choice of light or dark mode;",
            "the random visitor code described above.",
          ],
          "We use no advertising cookies. Clearing your browser's data removes all of them; you will then need to sign in again.",
        ],
      },
      {
        id: "sharing",
        title: "Who we share it with",
        body: [
          "We share information only when we need to:",
          [
            "with your syndicate, if you are a specialist, so it can verify you;",
            "with the companies that host the site, store its files and send its emails, only so they can provide those services to us;",
            "with the authorities, when the law requires it.",
          ],
          "Links to WhatsApp and Google Maps open those services, which have their own privacy policies.",
        ],
      },
      {
        id: "how-long",
        title: "How long we keep it",
        body: [
          "We keep your information while your account exists. When an account is deleted, the profile leaves the search results at once, and the account's information and files are erased within 30 days.",
        ],
      },
      {
        id: "your-choices",
        title: "Your choices",
        body: [
          [
            "Specialists can see and correct their information at any time from their dashboard.",
            "You can ask us for a copy of your information, or ask us to delete your account, by writing to {email}.",
            "You can clear your browser's storage at any time to remove the visitor code.",
          ],
        ],
      },
      {
        id: "changes",
        title: "Changes to this policy",
        body: [
          "When we change this policy, we update the date at the top of this page. If a change matters for people with an account, we tell them by email before it applies.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of use",
    description:
      "The rules for using Nemouw, for patients, specialists and syndicates.",
    intro:
      "These terms apply to everyone who uses Nemouw: patients looking for care, specialists who publish a profile, and syndicate staff who verify them. By using the site, you accept them.",
    sections: [
      {
        id: "what-nemouw-is",
        title: "What Nemouw is",
        body: [
          "Nemouw is a directory. It helps patients find allied health specialists in Lebanon and contact them directly. Nemouw does not provide health care, and it is not a party to the care a specialist gives.",
          "Nemouw is not for emergencies. In an emergency, call your local emergency number or go to the nearest hospital.",
        ],
      },
      {
        id: "using-the-site",
        title: "Using the site",
        body: [
          "Searching and reading profiles is free. When you use the site, please do not:",
          [
            "copy profiles in bulk, or collect specialists' contact details to send them unwanted messages;",
            "try to break into accounts or get around the site's security;",
            "use the site in a way that breaks the law or harms others.",
          ],
        ],
      },
      {
        id: "specialist-accounts",
        title: "Specialist accounts",
        body: [
          "If you create a specialist account, you agree to:",
          [
            "give your real name and accurate information about your practice, and keep it up to date;",
            "upload only documents that are genuinely yours;",
            "keep your password to yourself, and tell us if you think someone else has used your account;",
            "keep one account per person.",
          ],
          "Your profile becomes public only after your syndicate has verified you.",
        ],
      },
      {
        id: "verification",
        title: "What “verified” means",
        body: [
          "A verified specialist is one whose syndicate has checked their qualifications. It shows that the specialist's documents were accepted at the time of the check. It does not guarantee the quality or the result of their care.",
        ],
      },
      {
        id: "your-content",
        title: "Your content",
        body: [
          "What you publish on Nemouw (your photo, your description, your practice details) remains yours. You allow Nemouw to show it on the site for as long as your profile is published. You confirm that you have the right to publish it, including any photo of other people.",
        ],
      },
      {
        id: "contacting-specialists",
        title: "Contacting a specialist",
        body: [
          "When you contact a specialist through WhatsApp or by phone, you deal with them directly. Appointments, prices, payments and the care itself are agreed between you and the specialist. Prices shown on a profile are given by the specialist, as a guide.",
        ],
      },
      {
        id: "liability",
        title: "Our responsibility",
        body: [
          "We work to keep the site available and its information accurate, but profiles are written by specialists, and we cannot promise that everything on them is complete or current. As far as the law allows, Nemouw is not responsible for the care a specialist provides, or for losses that come from relying on a profile.",
        ],
      },
      {
        id: "suspension",
        title: "Suspending an account",
        body: [
          "We, or a specialist's syndicate, may suspend a profile or an account that breaks these terms, gives false information, or puts patients at risk. You can stop using Nemouw at any time.",
        ],
      },
      {
        id: "law",
        title: "Applicable law",
        body: ["These terms are governed by Lebanese law."],
      },
      {
        id: "changes",
        title: "Changes and questions",
        body: [
          "When we change these terms, we update the date at the top of this page. If a change matters for people with an account, we tell them by email before it applies. Questions about these terms can be sent to {email}.",
        ],
      },
    ],
  },
}
