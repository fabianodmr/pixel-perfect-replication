import headset from "@/assets/p-headset.jpg";
import dragon from "@/assets/p-dragon.jpg";
import lamp from "@/assets/p-lamp.jpg";
import name from "@/assets/p-name.jpg";
import arcade from "@/assets/p-arcade.jpg";
import vase from "@/assets/p-vase.jpg";
import hero from "@/assets/hero.jpg";
import process from "@/assets/process.jpg";

export type Category = "gamer" | "geek" | "decoracao" | "presentes" | "personalizados";

export const categories: { slug: Category; name: string; image: string; blurb: string }[] = [
  { slug: "gamer", name: "Gamer", image: hero, blurb: "Suportes e peças para o seu setup" },
  { slug: "geek", name: "Geek & Cultura Pop", image: arcade, blurb: "Colecionáveis e figuras" },
  { slug: "decoracao", name: "Decoração", image: lamp, blurb: "Luminárias, vasos e mais" },
  { slug: "presentes", name: "Presentes", image: dragon, blurb: "Para quem é fora do comum" },
  { slug: "personalizados", name: "Personalizados", image: name, blurb: "Sua ideia, nossa produção" },
];

export type Badge = "MAIS VENDIDO" | "NOVO" | "EDIÇÃO LIMITADA" | "ÚLTIMAS UNIDADES";

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  benefits: string[];
  price: number;
  compareAt?: number;
  rating: number;
  reviews: number;
  badge?: Badge;
  categories: Category[];
  images: string[];
  colors: string[];
  details: { material: string; dimensions: string; weight: string; production: string; leadTime: string };
  tags: string[];
};

export const products: Product[] = [
  {
    slug: "suporte-controle-orbit",
    name: "Suporte de Controle Orbit",
    tagline: "Seu controle sempre à mão e o setup sempre bonito.",
    description: "Base estável com encaixe preciso para controles de PlayStation e Xbox. Deixa a mesa organizada e transforma o controle em peça de destaque.",
    benefits: ["Encaixe universal PS5 / Xbox", "Base antiderrapante", "Acabamento fosco premium", "Detalhe em laranja opcional"],
    price: 89.9, compareAt: 109.9, rating: 4.9, reviews: 214, badge: "MAIS VENDIDO",
    categories: ["gamer", "presentes"], images: [hero, process],
    colors: ["Preto", "Preto + Laranja", "Branco"],
    details: { material: "PLA+ premium", dimensions: "12 x 10 x 14 cm", weight: "120 g", production: "Impressão 3D própria", leadTime: "Envio em até 3 dias úteis" },
    tags: ["controle", "playstation", "xbox", "suporte", "setup"],
  },
  {
    slug: "suporte-headset-arc",
    name: "Suporte de Headset Arc",
    tagline: "Linhas limpas para guardar seu headset com estilo.",
    description: "Design curvo e minimalista com base pesada que não tomba. Seu headset fica protegido e o setup ganha presença.",
    benefits: ["Base estável com anel em destaque", "Compatível com qualquer headset", "Visual minimalista", "Montagem sem ferramentas"],
    price: 119.9, rating: 4.8, reviews: 132, badge: "NOVO",
    categories: ["gamer"], images: [headset, process],
    colors: ["Preto + Laranja", "Preto total"],
    details: { material: "PETG resistente", dimensions: "14 x 14 x 27 cm", weight: "260 g", production: "Impressão 3D própria", leadTime: "Envio em até 3 dias úteis" },
    tags: ["headset", "suporte", "setup", "fone"],
  },
  {
    slug: "dragao-low-poly",
    name: "Dragão Low Poly",
    tagline: "Uma peça de coleção que chama atenção em qualquer estante.",
    description: "Escultura geométrica com acabamento em duas cores. Perfeito para estante, setup ou como presente para fãs de fantasia.",
    benefits: ["Detalhes geométricos precisos", "Duas cores de filamento", "Ótimo para presente", "Leve e resistente"],
    price: 149.9, rating: 5.0, reviews: 87, badge: "EDIÇÃO LIMITADA",
    categories: ["geek", "presentes", "decoracao"], images: [dragon, process],
    colors: ["Grafite + Laranja", "Preto + Branco"],
    details: { material: "PLA silk", dimensions: "18 x 12 x 20 cm", weight: "190 g", production: "Impressão 3D própria", leadTime: "Envio em até 5 dias úteis" },
    tags: ["dragão", "geek", "colecionável", "presente"],
  },
  {
    slug: "luminaria-hex",
    name: "Luminária Hex",
    tagline: "Luz quente e geométrica para deixar seu espaço aconchegante.",
    description: "Luminária hexagonal com LED de luz quente. Cria um clima perfeito no quarto, setup ou escritório.",
    benefits: ["LED quente incluso", "Alimentação USB", "Luz difusa e suave", "Design hexagonal exclusivo"],
    price: 129.9, compareAt: 149.9, rating: 4.9, reviews: 156,
    categories: ["decoracao", "presentes", "gamer"], images: [lamp, process],
    colors: ["Branco", "Laranja"],
    details: { material: "PLA translúcido", dimensions: "16 x 6 x 15 cm", weight: "180 g", production: "Impressão 3D própria", leadTime: "Envio em até 3 dias úteis" },
    tags: ["luminária", "decoração", "setup", "luz"],
  },
  {
    slug: "placa-nickname",
    name: "Placa Nickname Personalizada",
    tagline: "Seu nome ou nickname em 3D, do jeito que você imaginou.",
    description: "Placa em relevo com o seu nickname, nome ou marca. Escolha as cores e deixe o setup com a sua identidade.",
    benefits: ["Texto personalizado", "Escolha de cores", "Relevo em camadas", "Produzido especialmente para você"],
    price: 99.9, rating: 4.9, reviews: 301, badge: "MAIS VENDIDO",
    categories: ["personalizados", "gamer", "presentes"], images: [name, process],
    colors: ["Preto + Laranja", "Preto + Branco", "Branco + Laranja"],
    details: { material: "PLA+ premium", dimensions: "Até 25 x 6 cm", weight: "150 g", production: "Sob encomenda", leadTime: "Produção em até 7 dias úteis" },
    tags: ["personalizado", "nickname", "nome", "placa", "setup"],
  },
  {
    slug: "mini-arcade-8bit",
    name: "Mini Arcade 8-Bit",
    tagline: "Nostalgia dos fliperamas em uma miniatura caprichada.",
    description: "Réplica em miniatura de gabinete arcade, com detalhes em laranja. Ideal para colecionadores e fãs de retrô.",
    benefits: ["Detalhes de joystick e botões", "Acabamento em duas cores", "Peça de coleção", "Ótimo presente geek"],
    price: 79.9, rating: 4.7, reviews: 64, badge: "ÚLTIMAS UNIDADES",
    categories: ["geek", "presentes"], images: [arcade, process],
    colors: ["Preto + Laranja"],
    details: { material: "PLA+ premium", dimensions: "7 x 7 x 12 cm", weight: "90 g", production: "Impressão 3D própria", leadTime: "Envio em até 3 dias úteis" },
    tags: ["arcade", "retrô", "geek", "fliperama"],
  },
  {
    slug: "vaso-twist",
    name: "Vaso Geométrico Twist",
    tagline: "Um toque de design para suas plantas e sua mesa.",
    description: "Vaso com torção geométrica e textura fosca. Combina com suculentas e deixa qualquer ambiente mais moderno.",
    benefits: ["Furo de drenagem opcional", "Textura fosca", "Ideal para suculentas", "Leve e resistente"],
    price: 59.9, rating: 4.8, reviews: 98,
    categories: ["decoracao", "presentes"], images: [vase, process],
    colors: ["Grafite", "Branco", "Laranja"],
    details: { material: "PETG", dimensions: "10 x 10 x 13 cm", weight: "110 g", production: "Impressão 3D própria", leadTime: "Envio em até 3 dias úteis" },
    tags: ["vaso", "decoração", "planta"],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const byCategory = (c: Category) => products.filter((p) => p.categories.includes(c));

export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const installments = (n: number) => `ou 3x de ${brl(n / 3)} sem juros`;
export const pix = (n: number) => n * 0.95;

export const FREE_SHIPPING = 199;
export const WHATSAPP = "5511999999999";
export const waLink = (msg: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
export const WA_DEFAULT = "Olá! Vim pelo site da Superior Criativo e gostaria de tirar uma dúvida.";
export const WA_CUSTOM = "Olá! Vim pela página de personalizados da Superior Criativo e gostaria de falar sobre uma ideia.";

export const reviews = [
  { name: "Lucas M.", product: "Suporte de Controle Orbit", image: hero, text: "Acabamento impecável, chegou super bem embalado. Meu setup ficou outro nível.", rating: 5 },
  { name: "Ana P.", product: "Placa Nickname Personalizada", image: name, text: "Pedi com o nick do meu namorado e ele amou. Atendimento rápido pelo WhatsApp.", rating: 5 },
  { name: "Rafael S.", product: "Dragão Low Poly", image: dragon, text: "Muito mais bonito pessoalmente. Já estou de olho na próxima peça.", rating: 5 },
];
