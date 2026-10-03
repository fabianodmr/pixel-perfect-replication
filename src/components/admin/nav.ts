import {
  Home, Package, ShoppingBag, BarChart3, Users, Palette, QrCode, Tag, Megaphone,
  MonitorSmartphone, LineChart, Wallet, Settings, HelpCircle, History, type LucideIcon,
} from "lucide-react";

/**
 * `path` is the real URL. Modules not built yet live under the /admin/$ splat
 * page ("em breve") so every sidebar link always opens something.
 */
export type NavItem = { label: string; path: string; icon: LucideIcon; ready: boolean; keywords?: string };

export const NAV_GROUPS: { title?: string; items: NavItem[] }[] = [
  { items: [{ label: "Início", path: "/admin", icon: Home, ready: true, keywords: "dashboard visão geral" }] },
  {
    title: "Vendas",
    items: [
      { label: "Pedidos", path: "/admin/pedidos", icon: Package, ready: true, keywords: "vendas produção envio" },
      { label: "Produtos", path: "/admin/produtos", icon: ShoppingBag, ready: true, keywords: "catálogo sku" },
      { label: "Estoque", path: "/admin/estoque", icon: BarChart3, ready: false, keywords: "materiais filamento" },
      { label: "Clientes", path: "/admin/clientes", icon: Users, ready: false },
    ],
  },
  {
    title: "Operação 3D",
    items: [
      { label: "Personalizados", path: "/admin/personalizados", icon: Palette, ready: false, keywords: "orçamento projeto" },
      { label: "QR Codes", path: "/admin/qrcodes", icon: QrCode, ready: true, keywords: "qr gerador plaquinha pix" },
    ],
  },
  {
    title: "Crescimento",
    items: [
      { label: "Descontos", path: "/admin/descontos", icon: Tag, ready: false, keywords: "cupom" },
      { label: "Marketing", path: "/admin/marketing", icon: Megaphone, ready: false },
      { label: "Conteúdo", path: "/admin/conteudo", icon: MonitorSmartphone, ready: false, keywords: "home banners faq" },
      { label: "Relatórios", path: "/admin/relatorios", icon: LineChart, ready: false },
      { label: "Financeiro", path: "/admin/financeiro", icon: Wallet, ready: false },
    ],
  },
];

export const NAV_FOOTER: NavItem[] = [
  { label: "Atividades", path: "/admin/atividades", icon: History, ready: true, keywords: "log histórico" },
  { label: "Configurações", path: "/admin/configuracoes", icon: Settings, ready: false },
  { label: "Ajuda", path: "/admin/ajuda", icon: HelpCircle, ready: false },
];

export const ALL_NAV: NavItem[] = [...NAV_GROUPS.flatMap((g) => g.items), ...NAV_FOOTER,
  { label: "Gerador de QR Code", path: "/gerador-qrcode", icon: QrCode, ready: true, keywords: "qr pix wifi instagram" },
  { label: "Adicionar produto", path: "/admin/produtos/novo", icon: ShoppingBag, ready: true, keywords: "novo produto" },
];
