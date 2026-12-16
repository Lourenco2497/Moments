export const MOCK_IMAGES = {
  passadicos: require('../../assets/mocks/passadicos.jpg') as number,
  flamingos: require('../../assets/mocks/flamingos.jpg') as number,
  costaNova: require('../../assets/mocks/costa_nova.jpg') as number,
  farol: require('../../assets/mocks/farol.jpg') as number,
  dunas: require('../../assets/mocks/dunas.jpg') as number,
  salinas: require('../../assets/mocks/salinas.jpg') as number,
  bicicleta: require('../../assets/mocks/bicicleta.jpg') as number,
  parque: require('../../assets/mocks/parque.jpg') as number,
  bioria: require('../../assets/mocks/bioria.jpg') as number,
  sunset: require('../../assets/mocks/sunset.jpg') as number,
} as const;

export type MockImageKey = keyof typeof MOCK_IMAGES;

export const LOGO_LETTERING = require('../../assets/images/moments-lettering.png') as number;
