// ===== PRODUTOS =====
// Por enquanto a lista fica aqui no front (dados de exemplo).
// Quando a API do Douglas estiver pronta, esta lista vem de GET /api/produtos
// e o resto das telas continua igual, porque elas usam o tipo Produto.

export type Produto = {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  categoria: string;
  imagem: string;
  disponivel: boolean;
  destaque?: boolean; // aparece com selo (ex.: combo promocional)
};

// Dados da loja (também viriam da API/configuração depois).
export const LOJA = {
  nome: "Culinária do Portugal",
  tagline: "Comida de buteco · congelados para fritar",
  cidade: "Ariquemes · RO",
  instagram: "https://www.instagram.com/culinarias_do_portugal",
  instagramArroba: "@culinarias_do_portugal",
  whatsapp: "5569993586744", // 69 99358-6744
  // Retirada no balcão (primeira entrega é só retirada, sem taxa de entrega).
  enderecoRetirada: "Combine o ponto de retirada pelo WhatsApp",
};

export const CATEGORIAS = ["Todos", "Croquetes", "Combos"] as const;

export const PRODUTOS: Produto[] = [
  {
    id: "croq-carne-mandioca",
    nome: "Croquete de Carne com Mandioca",
    descricao: "Congelado, pronto para fritar. Crocante por fora, macio por dentro.",
    preco: 23,
    categoria: "Croquetes",
    imagem: "/produtos/carne-mandioca.webp",
    disponivel: true,
  },
  {
    id: "croq-carne-seca",
    nome: "Croquete de Carne Seca com Mandioca",
    descricao: "Recheio puxado de carne seca desfiada com mandioca.",
    preco: 27,
    categoria: "Croquetes",
    imagem: "/produtos/carne-seca.webp",
    disponivel: true,
  },
  {
    id: "croq-frango",
    nome: "Croquete de Frango com Mandioca",
    descricao: "Frango temperado com mandioca. Perfeito para a mesa do buteco.",
    preco: 23,
    categoria: "Croquetes",
    imagem: "/produtos/frango.png",
    disponivel: true,
  },
  {
    id: "croq-pernil",
    nome: "Croquete de Pernil Suíno com Pimenta Biquinho",
    descricao: "Pernil suíno com um toque de pimenta biquinho.",
    preco: 25,
    categoria: "Croquetes",
    imagem: "/produtos/pernil.png",
    disponivel: true,
  },
  {
    id: "combo-4-sabores",
    nome: "Combo 4 Sabores · 80 unidades",
    descricao: "80 croquetes congelados nos 4 sabores. Ideal para reuniões e vendas.",
    preco: 89.9,
    categoria: "Combos",
    imagem: "/produtos/combo.webp",
    disponivel: true,
    destaque: true,
  },
];
