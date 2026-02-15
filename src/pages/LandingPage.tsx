import { useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin, Github, ArrowRight, GlobeX, LibraryBig } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import { useMapStore } from "../store/useMapStore";

export default function LandingPage() {
  const navigate = useNavigate();
  const theme = useMapStore((s) => s.theme);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center px-6 transition-colors duration-300 ${
      theme === "light"
        ? "bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 text-white"
        : "bg-gradient-to-br from-purple-900 via-slate-900 to-gray-900 text-white"
    }`}>
      <ThemeToggle  />

      {/* Título principal */}
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center max-w-3xl"
      >
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          Mapa de Locais Favoritos
        </h1>

        <p className="text-lg md:text-xl opacity-90 leading-relaxed">
          Uma aplicação moderna de geolocalização que permite buscar, visualizar
          e salvar locais de forma intuitiva, com persistência local e experiência otimizada para mobile e web.
        </p>
      </motion.div>

      {/* Cards de destaque */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="grid md:grid-cols-3 gap-6 mt-16 max-w-5xl w-full"
      >
        <div className={`rounded-2xl p-6 shadow-xl backdrop-blur-lg transition-colors ${
          theme === "light"
            ? "bg-white/20 border border-white/30"
            : "bg-white/10 border border-white/20"
        }`}>
          <MapPin className="mb-4" size={28} />
          <h3 className="font-semibold text-lg mb-2">Busca Inteligente</h3>
          <p className="text-sm opacity-90">
            Pesquisa otimizada priorizando resultados locais e experiência fluida.
          </p>
        </div>

        <div className={`rounded-2xl p-6 shadow-xl backdrop-blur-lg transition-colors ${
          theme === "light"
            ? "bg-white/20 border border-white/30"
            : "bg-white/10 border border-white/20"
        }`}>
          <GlobeX className="mb-4" size={28} />
          <h3 className="font-semibold text-lg mb-2">Persistência Offline</h3>
          <p className="text-sm opacity-90">
            Utiliza IndexedDB para armazenamento seguro no navegador.
          </p>
        </div>

        <div className={`rounded-2xl p-6 shadow-xl backdrop-blur-lg transition-colors ${
          theme === "light"
            ? "bg-white/20 border border-white/30"
            : "bg-white/10 border border-white/20"
        }`}>
          <LibraryBig className="mb-4" size={28} />
          <h3 className="font-semibold text-lg mb-2">Arquitetura Moderna</h3>
          <p className="text-sm opacity-90">
            Desenvolvido com React, Zustand, Leaflet e boas práticas de arquitetura.
          </p>
        </div>
      </motion.div>

      {/* Seção desenvolvedor */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-16 text-center max-w-2xl"
      >
        <p className="text-sm opacity-80 mb-2">
          Desenvolvido por
        </p>

        <h2 className="text-2xl font-bold mb-4">
          GCode-S
        </h2>

        <p className="text-sm opacity-90 leading-relaxed">
          Projeto desenvolvido como demonstração técnica de habilidades em
          frontend moderno, gerenciamento de estado e integração com APIs.
          Parte da concepção e estruturação do sistema contou com o suporte de
          ferramentas de Inteligência Artificial para otimização de arquitetura
          e produtividade.
        </p>
      </motion.div>

      {/* Botões */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4 }}
        className="flex flex-col md:flex-row gap-6 mt-12"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/app")}
          className={`font-semibold px-8 py-4 rounded-full shadow-xl transition flex items-center justify-center gap-2 ${
            theme === "light"
              ? "bg-white text-blue-700 hover:bg-blue-50"
              : "bg-white text-purple-900 hover:bg-gray-100"
          }`}
        >
          Acessar Aplicação
          <ArrowRight size={18} />
        </motion.button>

        <motion.a
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          href="https://github.com/GCode-S/mapa-locais-favoritos"
          target="_blank"
          rel="noopener noreferrer"
          className={`border px-8 py-4 rounded-full font-semibold transition flex items-center justify-center gap-2 ${
            theme === "light"
              ? "border-white hover:bg-white/20"
              : "border-white/60 hover:bg-white/10"
          }`}
        >
          <Github size={18} />
          Ver Repositório
        </motion.a>
      </motion.div>

      {/* Rodapé discreto */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ delay: 1.6 }}
        className="absolute bottom-6 text-xs"
      >
        © 2026 • Projeto técnico demonstrativo
      </motion.div>
    </div>
  );
}
