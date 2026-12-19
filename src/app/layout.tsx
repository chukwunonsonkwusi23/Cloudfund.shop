import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Splashscreen from "../../components/custom/SplashScreen";
import Wrapper from "../../components/header/Wrapper";
import "./globals.css";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
import NextTopLoader from "nextjs-toploader";
export const metadata: Metadata = {
  metadataBase: new URL("https://cloudfund-shop.vercel.app"),
  title: {
    default: "Cloudfund.Shop | Independent Marketplace",
    template: "%s | Cloudfund.Shop",
  },
  description:
    "Discover products from approved independent shops, shop across categories, and track your Cloudfund marketplace orders.",
  icons: {
    apple: "/icon.png",
  },
  openGraph: {
    title: "Cloudfund.Shop | Independent Marketplace",
    description:
      "Discover products from approved independent shops and shop across categories on Cloudfund.",
    url: "/",
    siteName: "Cloudfund.Shop",
    locale: "en_NG",
    images: [
      {
        url: "/cloudfund.png?v=20261219",
        width: 819,
        height: 369,
        alt: "Cloudfund.Shop — Buy, Sell, We Deliver",
      },
    ],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${inter.variable}`}>
        <AppRouterCacheProvider>
          <Splashscreen>
            <NextTopLoader
              color="var(--primary)"
              initialPosition={0.08}
              crawlSpeed={200}
              height={6}
              crawl={true}
              // showSpinner={true}
              easing="ease"
              speed={200}
              shadow="0 0 10px #fff,0 0 5px var(--primary)"
            />
            <Wrapper>{children}</Wrapper>
          </Splashscreen>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
