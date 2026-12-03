/**
 * Chaves de todas as texturas do jogo.
 *
 * Hoje as texturas são placeholders gerados em BootScene. Para trocar por um pacote
 * CC0 (ex.: Kenney "Tiny Dungeon"), basta carregar as imagens com estas mesmas
 * chaves no preload e remover a geração correspondente em BootScene.
 */
export const TEXTURAS = {
  heroi: 'heroi',
  chao: 'chao',
  parede: 'parede',
  bau: 'bau',
  bauAberto: 'bau_aberto',
  porta: 'porta',
  portaTrancada: 'porta_trancada',
  chave: 'chave',
  sabio: 'sabio',
  placa: 'placa',
  pilar: 'pilar',
  balanca: 'balanca',
  altarFusao: 'altar_fusao',
  engrenagemLinear: 'engrenagem_linear',
  engrenagemDobradora: 'engrenagem_dobradora',
  engrenagemConstante: 'engrenagem_constante',
  encaixe: 'encaixe',
  encaixeTravado: 'encaixe_travado',
  pedestal: 'pedestal',
  alavanca: 'alavanca',
  mostrador: 'mostrador',
  balcao: 'balcao',
  mochila: 'mochila',
  mercador: 'mercador',
  trono: 'trono',
  rei: 'rei',
  tocha: 'tocha',
  cristal: 'cristal',
  projetil: 'projetil',
} as const;

export type ChaveTextura = (typeof TEXTURAS)[keyof typeof TEXTURAS];
