import { Moment, PointOfInterest, TrailRoute, User } from '@/types/models';
import { PASSADICOS_TRACK } from './passadicosTrack';

export const MOCK_USER: User = {
  id: 'user-joao',
  name: 'João Martins',
  handle: '@joaomartins',
  location: 'Esgueira, Aveiro',
  memberSince: 'Set 2026',
  bio: 'Pai, ciclista de fim de semana e fotógrafo amador. À procura de novos cantinhos da Ria.',
  interests: ['Ciclismo', 'Caminhada', 'Em família', 'Fotografia'],
  stats: {
    routesCompleted: 24,
    momentsCount: 38,
    achievementsCount: 6,
  },
};

export const MOCK_ROUTES: TrailRoute[] = [
  {
    id: 'route-passadicos-ria',
    title: 'Passadiços da Ria de Aveiro',
    area: 'Esgueira · Vilarinho',
    distanceKm: 10.4,
    durationLabel: '2 h 15 min',
    difficulty: 'Fácil',
    type: 'Ida e volta',
    surface: 'Passadiços de madeira e saibro',
    summary:
      'Percurso plano junto à Ria de Aveiro, ideal para caminhadas em família, observação de aves e passeios de bicicleta.',
    tips: ['Estacionamento junto ao Canal de São Roque', 'Pontos de água potável no Cais do Senhorio', 'Compatível com BUGA'],
    coordinates: PASSADICOS_TRACK,
    momentsCount: 42,
  },
  {
    id: 'route-costa-nova',
    title: 'Passeio na Costa Nova',
    area: 'Costa Nova · Barra',
    distanceKm: 5.2,
    durationLabel: '1 h 10 min',
    difficulty: 'Fácil',
    type: 'Circular',
    surface: 'Ciclovia e passeio marítimo',
    summary: 'Ligação entre os palheiros típicos da Costa Nova e o farol da Praia da Barra.',
    tips: ['Zona ventosa ao final da tarde', 'Vários cafés e apoios ao longo da marginal'],
    coordinates: [
      { latitude: 40.6122, longitude: -8.7493 },
      { latitude: 40.6256, longitude: -8.7485 },
      { latitude: 40.6423, longitude: -8.7478 },
    ],
    momentsCount: 19,
  },
  {
    id: 'route-sao-jacinto',
    title: 'Dunas de São Jacinto',
    area: 'Reserva Natural · São Jacinto',
    distanceKm: 7.8,
    durationLabel: '1 h 50 min',
    difficulty: 'Moderado',
    type: 'Circular',
    surface: 'Trilho em areia compacta e passadiço',
    summary: 'Percurso natural entre pinhal, dunas e zonas húmidas com observatórios de avifauna.',
    tips: ['Verificar horários do ferry no Forte da Barra', 'Levar água e proteção solar'],
    coordinates: [
      { latitude: 40.6691, longitude: -8.7285 },
      { latitude: 40.6782, longitude: -8.7364 },
      { latitude: 40.6845, longitude: -8.7241 },
    ],
    momentsCount: 14,
  },
];

export const MOCK_POIS: PointOfInterest[] = [
  {
    id: 'poi-troncalhada',
    name: 'Marinha da Troncalhada',
    category: 'Património',
    summary: 'Ecomuseu ao ar livre dedicado à extração tradicional de sal marinho na Ria de Aveiro.',
    coordinate: { latitude: 40.6458, longitude: -8.6594 },
    routeId: 'route-passadicos-ria',
  },
  {
    id: 'poi-cais-senhorio',
    name: 'Cais do Senhorio',
    category: 'Miradouro',
    summary: 'Ponto de descanso nos passadiços com vista aberta sobre os esteiros e aves da Ria.',
    coordinate: { latitude: 40.6694, longitude: -8.6363 },
    routeId: 'route-passadicos-ria',
  },
];

export const MOCK_MOMENTS: Moment[] = [
  {
    id: 'moment-1',
    title: 'Manhã calma nos passadiços',
    description: 'Luz incrível sobre a água antes da maré vazar. Ótimo troço para ir de bicicleta.',
    imageUri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
    authorId: 'user-mariana',
    authorName: 'Mariana Costa',
    authorHandle: '@mariana_explores',
    routeId: 'route-passadicos-ria',
    routeName: 'Passadiços da Ria de Aveiro',
    locationName: 'Cais da Ribeira de Esgueira',
    coordinate: { latitude: 40.6592, longitude: -8.6378 },
    category: 'Paisagem',
    visibility: 'public',
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    likesCount: 142,
    likedByMe: false,
    commentsCount: 8,
  },
  {
    id: 'moment-2',
    title: 'Flamingos no Cais do Senhorio',
    description: 'Grupo grande junto às salinas ao final da manhã. Vale a pena parar uns minutos.',
    imageUri: 'https://images.unsplash.com/photo-1497206365907-f5e630693df0?w=800',
    authorId: 'user-sara',
    authorName: 'Sara Almeida',
    authorHandle: '@sara_porto',
    routeId: 'route-passadicos-ria',
    routeName: 'Passadiços da Ria de Aveiro',
    locationName: 'Cais do Senhorio',
    coordinate: { latitude: 40.6694, longitude: -8.6363 },
    category: 'Observação de fauna',
    visibility: 'public',
    createdAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    likesCount: 98,
    likedByMe: true,
    commentsCount: 4,
  },
];

export const MOCK_COMMUNITY_PREVIEW = {
  challenge: {
    id: 'challenge-nov',
    title: 'Mês da Mobilidade Suave em Aveiro',
    progressKm: 38,
    goalKm: 100,
    daysLeft: 12,
  },
  groups: [
    { id: 'grp-1', name: 'Aveiro em Bicicleta', members: 148, topic: 'Ciclismo urbano' },
    { id: 'grp-2', name: 'Exploradores da Ria', members: 94, topic: 'Observação de aves' },
  ],
  events: [
    { id: 'evt-1', title: 'Caminhada ao pôr do sol junto à Ria', date: 'Sáb · 17:30', place: 'Cais da Fonte Nova' },
  ],
};
