import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { Poppins } from "next/font/google";

// Fuente Poppins moderna y legible
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>GO Hábitos</title>
        <meta
          name="description"
          content="App para gestionar hábitos y registros personales con una interfaz moderna y enfocada en el bienestar."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/gologo.png" />
      </Head>

      <main
        className={`${poppins.className} min-h-screen w-full 
        bg-gradient-to-br from-[#E0F7FA] via-[#E8F5E9] to-[#F1F8E9] 
        flex flex-col items-center justify-start px-5 sm:px-8 py-10 
        transition-colors duration-300`}
      >
        {/* --- Contenedor central tipo "glass card" --- */}
        <section
          className="w-full max-w-5xl bg-white/80 backdrop-blur-lg 
          border border-gray-200 shadow-xl rounded-3xl p-6 sm:p-10 
          transition-all duration-300 hover:shadow-2xl"
        >
          <Component {...pageProps} />
        </section>

        {/* --- Footer con acento visual --- */}
        <footer className="mt-10 text-gray-700 text-sm text-center leading-relaxed">
          <p>
            Hecho con 💙 por{" "}
            <span className="font-semibold text-gray-900">
              Miguel Rivera y Chambito
            </span>{" "}
            — Proyecto Fullstack con{" "}
            <span className="font-semibold text-[#2563EB]">Go</span> +{" "}
            <span className="font-semibold text-[#22C55E]">Next.js</span>
          </p>
        </footer>
      </main>
    </>
  );
}
