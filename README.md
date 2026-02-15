# Mapa de Locais Favoritos

Uma aplicação web moderna e responsiva para descobrir, salvar e organizar seus locais favoritos em um mapa interativo. Desenvolvida com as melhores práticas de frontend moderno, com suporte a tema claro/escuro, modo offline e persistência local.

## Funcionalidades Principais

- **Mapa Interativo** - Explore com Leaflet.
- **Busca Inteligente** - Pesquise endereços com autocompletar (Nominatim)
- **Favoritos Personalizados** - Salve locais com nomes, categorias e notas
- **Responsivo** - Interface fluida para mobile, tablet e desktop
-  **Tema Claro/Escuro** - Alterne entre temas com um clique
-  **Modo Offline** - Acesse seus favoritos sem conexão
-  **Persistência Local** - IndexedDB para dados seguros no navegador
-  **Landing Page** - Apresentação profissional do sistema.

## ️ Stack Técnico

```
Frontend         Language        State         Styling
━━━━━━━━━━       ━━━━━━━━━━      ━━━━━━━━      ━━━━━━━━
React 19+        TypeScript      Zustand       Tailwind CSS
Vite 7.3+        ESLint          React Query   Framer Motion
React Router     -               Dexie         Lucide React
```

| Dependência | Versão | Propósito |
|:---|:---:|:---|
| **React** | 19.2 | Framework principal |
| **TypeScript** | ~5.9 | Type safety e DX |
| **Vite** | 7.3 | Build tool ultrarrápido |
| **Leaflet** | 1.9 | Mapa interativo |
| **React Leaflet** | 5.0 | Binding React para Leaflet |
| **Zustand** | 5.0 | Store centralizado e leve |
| **React Query** | 5.90 | Fetch com cache e erro |
| **Dexie** | 4.3 | IndexedDB wrapper |
| **Tailwind CSS** | 4.1 | Utility-first styling |
| **Framer Motion** | 12.34 | Animações suaves |
| **Lucide React** | 0.563 | Ícones SVG |
| **React Router** | 7.13 | Roteamento SPA |
| **Axios** | 1.13 | HTTP client |

## Como Usar

### Instalação e Desenvolvimento

```bash
# Clone o repositório
git clone https://github.com/GCode-S/mapa-locais-favoritos.git
cd mapa-locais-favoritos

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev

# Abra http://localhost:3000
```
##  Estrutura do Projeto

```
src/
├── pages/
│   ├── Home.tsx           # Página principal do app
│   └── LandingPage.tsx    # Landing page com apresentação
├── components/
│   ├── MapView.tsx        # Mapa interativo
│   ├── SearchBar.tsx      # Busca de locais
│   ├── FavoritesPanel.tsx # Painel de favoritos
│   ├── LocationModal.tsx  # Modal para salvar/editar local
│   └── ThemeToggle.tsx    # Toggle de tema
├── hooks/
│   ├── useGeocode.ts      # Busca de coordenadas
│   ├── useReverseGeocode.ts # Busca de endereço por coord
│   ├── useSearchLocation.ts # Busca com debounce
│   └── useWeather.ts      # Clima em tempo real
├── services/
│   ├── geocoding.ts       # API de geocoding
│   └── weather.ts         # API de clima
├── store/
│   └── useMapStore.ts     # Store Zustand centralizado
├── lib/
│   └── db.ts              # Config Dexie (IndexedDB)
└── App.tsx                # Router principal
```

## Funcionalidades Detalhadas

###  Mapa Interativo
- Centrado em Uberlândia-MG (ponto inicial)
- Zoom/pan com mouse ou toque
- Clique para capturar coordenadas
- Marcadores para seleção e favoritos
- Tema automático claro/escuro

### Busca de Locais
- Autocomplete com Nominatim
- Debounce para otimizar requisições
- Resultados formatados (rua, bairro, cidade)
- Centraliza e abre popup ao selecionar
- Loading e tratamento de erro

### Gerenciador de Favoritos
- Adicionar favoritos com nome customizado
- Editar nome, categoria e notas
- Deletar com confirmação
- Filtrar por categoria
- Visualização em grid (desktop) ou bottom-sheet (mobile)
- Clique em favorito centraliza no mapa

###  Tema Claro/Escuro
- Toggle no canto superior direito
- Persiste em localStorage
- Cores consistentes em todo o app
- Transições suaves

###  Modo Offline
- Favoritos salvos em IndexedDB
- Acessível sem conexão
- Toggle de status offline
- Sincronização automática

## Arquitetura

### State Management (Zustand)
O `useMapStore` centraliza todo estado:
```typescript
- favorites: Favorito[]
- theme: 'light' | 'dark'
- center: [lat, lng]
- zoom: number
- selectedPosition: { lat, lng }
- isOfflineMode: boolean
```

### Persistência (IndexedDB)
Dexie gerencia 3 tabelas:
- **favorites**: Locais salvos
- **settings**: Configurações (offlineMode, etc)
- **theme**: Tema preferido

### HTTP Client (Axios + React Query)
- Nominatim: Geocoding e reverse geocoding
- NOAA/Open-Meteo: Dados de clima
- Cache automático
- Retry em falhas

##  Licença

Este projeto é open source sob a licença MIT.

## Desenvolvedor

**Gabriel S.**

Projeto técnico desenvolvido como demonstração de habilidades em frontend moderno.

Desenvolvido com auxílio de **Inteligência Artificial (AI-Assisted Development)** para otimização de arquitetura e produtividade.

## Contato

- **Email**: gabriel.c.souza001@gmail.com
- **LinkedIn**: [Gabriel S.](https://www.linkedin.com/in/gcode-s/)

