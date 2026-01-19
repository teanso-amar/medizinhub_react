import ApolloProviderWrapper from "@/providers/apollo-provider";
import "./globals.css";
import { Source_Sans_3 } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer"
import { CartProvider } from "@/context/CartContext";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  variable: "--font-source-sans",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={sourceSans.variable}>
      <body>
        <ApolloProviderWrapper>
          <CartProvider>
              <Header />
              <main>{children}</main>
              <Footer />
          </CartProvider>
        </ApolloProviderWrapper>
      </body>
    </html>
  );
}