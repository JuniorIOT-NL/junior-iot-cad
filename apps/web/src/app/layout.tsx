import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./dashboard.css";
import "./historyView.css";
import "./notes.css";
import "./tape.css";
import "./myShapes.css";
import "./shapeLibrary.css";
import "./attachments.css";
import "./viewCube.css";
import "./secondView.css";
import "./viewScrollbars.css";
import "./shortcuts.css";
import "./ribbonButtons.css";
import "./sketchImage.css";
import "./sketchLock.css";
import "./dashboardSelect.css";
import "./focusMode.css";
import "./fileBackups.css";
import "./drawingDimensions.css";
import "./juniorIot.css";
import { DiagnoseStrip } from "@/components/DiagnoseStrip";
import { HtmlSettingsRestore } from "@/components/HtmlSettingsRestore";
import { PointerKind } from "@/components/PointerKind";
import { NewVersionNotice } from "@/components/NewVersionNotice";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";
import { BRAND_LOGO_FAVICON_BOOT_SCRIPT } from "@/lib/brandLogo";
import { DOM_MUTATION_GUARD_SCRIPT } from "@/lib/domMutationGuard";
import { EDITOR_PROFILE_ELEMENT_ID, parseEditorProfile } from "@/lib/editorProfile";
import { LANGUAGE_BOOT_SCRIPT, type MessageKey } from "@/lib/i18n";
import { MESSAGES_DE } from "@/lib/messages.de";
import { MESSAGES_EN } from "@/lib/messages.en";
import { WelcomeGuideBody } from "@/components/WelcomeGuide";
import { LANGUAGES } from "@/lib/languages";
import { SHAPE_COLORS_BOOT_SCRIPT } from "@/lib/shapeColors";
import { SIMPLE_MODE_BOOT_SCRIPT } from "@/lib/simpleMode";
import { STORAGE_STAND_IN_SCRIPT } from "@/lib/storageStandIn";
import { TOOLBAR_SIZE_BOOT_SCRIPT } from "@/lib/toolbarSize";
import { VIEW_CUBE_POSITION_BOOT_SCRIPT } from "@/lib/viewCubePosition";

const NAME = "Junior IOT CAD";
const TITLE = "Junior IOT CAD V0.2 – 3D-ontwerpen voor iedereen";
const DESCRIPTION = "Educatieve 3D-CAD zonder account. Gebaseerd op Layerling en SketchForge-3D, met STL-export voor 3D-printen.";

// Tells search engines what layerling is: a free web application, not an
// article about one.
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: NAME,
  description: DESCRIPTION,
  applicationCategory: "DesignApplication",
  operatingSystem: "Any (web browser)",
  inLanguage: [...LANGUAGES],
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  sameAs: ["https://github.com/JuniorIOT-NL/junior-iot-cad"],
};

// Chrome and Edge announce "this can be installed" once, often before React is
// running. The event is kept for the start page's install button
// (InstallAppHint); preventDefault only stops the small bar on phones.
const INSTALL_PROMPT_SCRIPT = `window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__layerlingInstallPrompt=e;window.dispatchEvent(new Event("layerling-install-prompt"))});window.addEventListener("appinstalled",function(){window.__layerlingInstallPrompt=null;window.dispatchEvent(new Event("layerling-install-prompt"))});`;

export const metadata: Metadata = {
  // Damit die Bilder fuer Linkvorschauen als volle Adresse im Kopf stehen -
  // relative Angaben liest kein Forum und kein Messenger aus.
  title: TITLE,
  description: DESCRIPTION,
  applicationName: NAME,
  other: { "junior-iot-source": process.env.NEXT_PUBLIC_JUNIOR_SOURCE_URL?.trim() || "https://github.com/JuniorIOT-NL/junior-iot-cad/tree/junior-iot-v0.2" },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/assets/junior-iot/Junior-IOT-vierkant-760x760.png", type: "image/png", sizes: "760x760" }],
    apple: { url: "/assets/junior-iot/Junior-IOT-vierkant-760x760.png", type: "image/png" },
  },
  openGraph: {
    type: "website",
    siteName: NAME,
    title: TITLE,
    description: DESCRIPTION,
    locale: "nl_NL",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  // Faerbt die Leiste des Browsers und, wenn layerling als App laeuft, deren
  // Titelzeile. Die Werte sind die der Werkzeugleiste, hell wie dunkel.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FEC41D" },
    { media: "(prefers-color-scheme: dark)", color: "#17191C" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const editorProfile = parseEditorProfile(process.env.LAYERLING_EDITOR_PROFILE ?? "");
  return (
    // Translate tools add classes such as translated-ltr to <html>; that must not end in a hydration error (#191).
    // The browser may translate into a language layerling does not speak (#681); the page's language is set first
    // thing, so it does not translate a language into itself, and names people gave stay out of it (translate="no").
    <html lang="en" data-junior-iot="v02" data-theme="light" style={{ colorScheme: "light" }} suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/assets/theme/junior-iot-palette.css?v=0.2" />
        <link rel="preload" href="/assets/junior-iot/Montserrat-Variable.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
        {/* First of all: a browser that refuses its storage throws wherever a setting is read. */}
        <script dangerouslySetInnerHTML={{ __html: STORAGE_STAND_IN_SCRIPT }} />
        {/* Fresh installs start in the bright Junior IOT theme; preserve existing preferences. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("layerling.theme")===null)localStorage.setItem("layerling.theme","light")}catch{}` }} />
        <script dangerouslySetInnerHTML={{ __html: LANGUAGE_BOOT_SCRIPT }} />
        {/* Before any of React's scripts: a page rearranged by Translate must not crash it (#186). */}
        <script dangerouslySetInnerHTML={{ __html: DOM_MUTATION_GUARD_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: TOOLBAR_SIZE_BOOT_SCRIPT }} />
        {editorProfile ? (
          <script
            id={EDITOR_PROFILE_ELEMENT_ID}
            type="application/json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(editorProfile).replace(/</g, "\\u003c") }}
          />
        ) : null}
        <script dangerouslySetInnerHTML={{ __html: SIMPLE_MODE_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: SHAPE_COLORS_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: VIEW_CUBE_POSITION_BOOT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: BRAND_LOGO_FAVICON_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INSTALL_PROMPT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }} />
        <HtmlSettingsRestore />
        <PointerKind />
        <GermanStaticIntro />
        {children}
        <ServiceWorkerRegistration />
        <DiagnoseStrip />
        <NewVersionNotice />
      </body>
    </html>
  );
}

/**
 * The German half of the start page's text for search engines and link previews (the English half is StaticIntro in
 * page.tsx). The layout renders on the server only, so the German sentences it reads stay out of the JavaScript every
 * visitor loads; the page itself fetches them only for a German visitor (Antigravity round 31). In <noscript>, as
 * before: crawlers without JavaScript read it, a browser never draws it and Chrome's language guess does not see it (#191),
 * so it needs no mark against translation (the layout keeps the page translatable, #681).
 */
function GermanStaticIntro() {
  const tr = (key: MessageKey) => MESSAGES_DE[key] ?? MESSAGES_EN[key] ?? key;
  return (
    <noscript>
      <main className="visually-hidden">
        <section lang="de">
          <h2>{tr("welcome.teaserTitle")}</h2>
          <WelcomeGuideBody tr={tr} />
        </section>
      </main>
    </noscript>
  );
}
