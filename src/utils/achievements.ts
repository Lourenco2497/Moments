export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  progressLabel: string;
  unlocked: boolean;
}

export interface AchievementInput {
  routesCompleted: number;
  userMomentsCount: number;
  savedRoutesCount: number;
  joinedGroupsCount: number;
  joinedChallengesCount: number;
  sessionWalksCount: number;
}

export function computeAchievements(input: AchievementInput): AchievementItem[] {
  return [
    {
      id: 'first-route',
      title: 'Primeiro Passo na Ria',
      description: 'Completa o teu primeiro percurso na região de Aveiro.',
      progressLabel: `${Math.min(1, input.routesCompleted)}/1 percurso`,
      unlocked: input.routesCompleted >= 1,
    },
    {
      id: 'first-moment',
      title: 'Cronista de Aveiro',
      description: 'Publica pelo menos um momento geolocalizado durante um passeio.',
      progressLabel: `${Math.min(1, input.userMomentsCount)}/1 momento`,
      unlocked: input.userMomentsCount >= 1,
    },
    {
      id: 'saved-route',
      title: 'Guardião de Rotas',
      description: 'Guarda um percurso nos favoritos para explorar mais tarde.',
      progressLabel: `${Math.min(1, input.savedRoutesCount)}/1 guardado`,
      unlocked: input.savedRoutesCount >= 1,
    },
    {
      id: 'joined-group',
      title: 'Espírito de Comunidade',
      description: 'Adere a um grupo local de caminhadas ou ciclismo.',
      progressLabel: `${Math.min(1, input.joinedGroupsCount)}/1 grupo`,
      unlocked: input.joinedGroupsCount >= 1,
    },
    {
      id: 'joined-challenge',
      title: 'Pedais da Mobilidade Suave',
      description: 'Participa num desafio mensal da comunidade.',
      progressLabel: `${Math.min(1, input.joinedChallengesCount)}/1 desafio`,
      unlocked: input.joinedChallengesCount >= 1,
    },
    {
      id: 'three-walks',
      title: 'Explorador Persistente',
      description: 'Regista 3 passeios completos com o acompanhamento ativo.',
      progressLabel: `${Math.min(3, input.sessionWalksCount)}/3 passeios`,
      unlocked: input.sessionWalksCount >= 3,
    },
  ];
}
