import Script from "next/script";
import "./globals.css";
import PublicShell from "@/components/PublicShell";

export const metadata = {
  title: "PT Visa Indo",
  description:
    "Perusahaan di bidang penjualan dan perdagangan batu bara dengan fokus pada komunikasi profesional dan kemitraan bisnis.",
  icons: {
    icon: "/images/logo-visa.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <PublicShell>{children}</PublicShell>

        <Script id="google-translate-init" strategy="afterInteractive">
          {`
            window.googleTranslateElementInit = function () {
              if (
                window.location.pathname.startsWith('/admin') ||
                window.location.pathname.startsWith('/login')
              ) {
                return;
              }
              const target = document.getElementById('google_translate_element');
              if (!target || !window.google?.translate?.TranslateElement) return;
              new window.google.translate.TranslateElement(
                {
                  pageLanguage: 'id',
                  includedLanguages: 'id,en,ja,zh-CN,ko',
                  autoDisplay: false,
                },
                'google_translate_element'
              );
            };
          `}
        </Script>
        <Script
          src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}