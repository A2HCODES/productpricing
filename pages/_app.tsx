import "@/styles/globals.css";
import "@fontsource/cairo"; // Import the Cairo font
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
