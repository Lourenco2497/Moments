/// <reference types="node" />
import assert from 'node:assert/strict';
import Module from 'node:module';
import test from 'node:test';
import { fromLatLng, haversineKm, lineToLatLngs, toLatLng } from '../types/geo';

// Permite que o runner Node ignore assets binários (require('...jpg/png')) usados pelo Metro bundler
const nodeRequire = Module.createRequire(import.meta.url);
const extensions = (Module as unknown as { _extensions: Record<string, (m: NodeModule, f: string) => void> })._extensions;
extensions['.jpg'] = (m) => {
  m.exports = 1;
};
extensions['.png'] = (m) => {
  m.exports = 1;
};

const { MOCK_MOMENTS, MOCK_POIS, MOCK_ROUTES } = nodeRequire('../mocks/data') as typeof import('../mocks/data');
const { NetworkError } = nodeRequire('../services/apiClient') as typeof import('../services/apiClient');
const { momentsService } = nodeRequire('../services/momentsService') as typeof import('../services/momentsService');
const { routesService } = nodeRequire('../services/routesService') as typeof import('../services/routesService');
const { useAppStore } = nodeRequire('../store/useAppStore') as typeof import('../store/useAppStore');

test('GeoJSON helpers convert coordinates accurately', () => {
  const original = { latitude: 40.6458, longitude: -8.6594 };
  const geo = fromLatLng(original);
  assert.deepEqual(geo, { type: 'Point', coordinates: [-8.6594, 40.6458] });
  assert.deepEqual(toLatLng(geo), original);

  const dist = haversineKm(
    { latitude: 40.6458, longitude: -8.6594 },
    { latitude: 40.6694, longitude: -8.6363 }
  );
  assert.ok(dist > 2 && dist < 4, `Unexpected distance: ${dist}`);
});

test('Expanded Aveiro dataset has 7 routes, 15 POIs across 4 categories, and 12 moments', () => {
  assert.equal(MOCK_ROUTES.length, 7);
  for (const route of MOCK_ROUTES) {
    const coords = lineToLatLngs(route.geometry);
    assert.ok(coords.length >= 9, `${route.id} should have >= 9 coordinates`);
  }

  assert.equal(MOCK_POIS.length, 15);
  const categories = new Set(MOCK_POIS.map((p) => p.category));
  assert.deepEqual(categories, new Set(['Património', 'Miradouro', 'Natureza', 'Apoio']));

  assert.equal(MOCK_MOMENTS.length, 12);
  const routeIds = new Set(MOCK_ROUTES.map((r) => r.id));
  for (const m of MOCK_MOMENTS) {
    assert.ok(m.routeId && routeIds.has(m.routeId), `Invalid routeId on ${m.id}`);
  }
});

test('Search catalog returns expected matches and empty when no match', () => {
  const res = routesService.searchLocalCatalog('Troncalhada', MOCK_ROUTES, MOCK_POIS, MOCK_MOMENTS);
  assert.ok(res.pois.some((p) => p.id === 'poi-troncalhada'));

  const empty = routesService.searchLocalCatalog('zzzz-inexistente', MOCK_ROUTES, MOCK_POIS, MOCK_MOMENTS);
  assert.equal(empty.routes.length, 0);
  assert.equal(empty.pois.length, 0);
  assert.equal(empty.moments.length, 0);
});

test('Walk lifecycle advances, pauses, finishes, and resets cleanly', () => {
  useAppStore.getState().resetDemo();
  const initialCompleted = useAppStore.getState().currentUser?.stats.routesCompleted ?? 0;

  useAppStore.getState().startWalk('route-passadicos-ria', 'Passadiços da Ria de Aveiro', 10.4);
  useAppStore.getState().tickWalk();
  let walk = useAppStore.getState().activeWalk;
  if (!walk) throw new Error('Expected active walk after startWalk');
  assert.equal(walk.trackIndex, 1);
  assert.ok(walk.distanceDoneKm > 0);

  useAppStore.getState().togglePauseWalk();
  useAppStore.getState().tickWalk();
  walk = useAppStore.getState().activeWalk;
  if (!walk) throw new Error('Expected paused walk');
  assert.equal(walk.status, 'paused');
  assert.equal(walk.trackIndex, 1);

  const completed = useAppStore.getState().finishWalk();
  assert.ok(completed);
  assert.equal(useAppStore.getState().activeWalk, null);
  assert.equal(useAppStore.getState().completedWalks.length, 1);
  assert.equal(useAppStore.getState().currentUser?.stats.routesCompleted, initialCompleted + 1);

  useAppStore.getState().resetDemo();
  assert.equal(useAppStore.getState().completedWalks.length, 0);
  assert.equal(useAppStore.getState().currentUser?.stats.routesCompleted, initialCompleted);
});

test('momentsService respects simulateNetworkFailure and creates moments when online', async () => {
  useAppStore.getState().resetDemo();
  const baseInput = {
    title: 'Teste na Ria',
    description: 'Momento simulado',
    imageUri: MOCK_MOMENTS[0].imageUri,
    mediaType: 'photo' as const,
    authorId: 'user-joao',
    authorName: 'João Martins',
    authorHandle: '@joaomartins',
    routeId: 'route-passadicos-ria',
    routeName: 'Passadiços da Ria de Aveiro',
    locationName: 'Cais do Senhorio',
    geometry: fromLatLng({ latitude: 40.6694, longitude: -8.6363 }),
    category: 'Paisagem',
    visibility: 'private' as const,
  };

  await assert.rejects(
    () => momentsService.createMoment(baseInput, { simulateNoGps: false, simulateNetworkFailure: true }),
    (err: unknown) => err instanceof NetworkError
  );

  const created = await momentsService.createMoment(baseInput, {
    simulateNoGps: false,
    simulateNetworkFailure: false,
  });
  useAppStore.getState().addMoment(created);
  assert.equal(useAppStore.getState().moments[0].id, created.id);
  assert.equal(useAppStore.getState().moments[0].visibility, 'private');

  useAppStore.getState().resetDemo();
});

const { walksService } = nodeRequire('../services/walksService') as typeof import('../services/walksService');

test('publishDraft preserves form state on NetworkError and supports video + private visibility', async () => {
  useAppStore.getState().resetDemo();

  useAppStore.getState().setPublishDraft({
    imageUri: MOCK_MOMENTS[0].imageUri,
    mediaType: 'video',
    saveToGallery: true,
    title: 'Vídeo nos passadiços',
    description: 'Teste com falha de rede',
    category: 'Observação de aves',
    visibility: 'private',
    locationName: 'Cais do Senhorio',
    coordinate: { latitude: 40.6694, longitude: -8.6363 },
    routeId: 'route-passadicos-ria',
    routeName: 'Passadiços da Ria de Aveiro',
  });

  useAppStore.getState().updatePublishDraft({ title: 'Vídeo editado' });
  const draft = useAppStore.getState().publishDraft;
  if (!draft) throw new Error('Expected publishDraft');
  assert.equal(draft.title, 'Vídeo editado');

  await assert.rejects(
    () =>
      momentsService.createMoment(
        {
          title: draft.title,
          description: draft.description,
          imageUri: draft.imageUri,
          mediaType: draft.mediaType,
          authorId: 'user-joao',
          authorName: 'João Martins',
          authorHandle: '@joaomartins',
          routeId: draft.routeId,
          routeName: draft.routeName,
          locationName: draft.locationName,
          geometry: fromLatLng(draft.coordinate),
          category: draft.category,
          visibility: draft.visibility,
        },
        { simulateNoGps: false, simulateNetworkFailure: true }
      ),
    (err: unknown) => err instanceof NetworkError
  );

  assert.equal(useAppStore.getState().publishDraft?.title, 'Vídeo editado');

  const created = await momentsService.createMoment(
    {
      title: draft.title,
      description: draft.description,
      imageUri: draft.imageUri,
      mediaType: draft.mediaType,
      authorId: 'user-joao',
      authorName: 'João Martins',
      authorHandle: '@joaomartins',
      routeId: draft.routeId,
      routeName: draft.routeName,
      locationName: draft.locationName,
      geometry: fromLatLng(draft.coordinate),
      category: draft.category,
      visibility: draft.visibility,
    },
    { simulateNoGps: false, simulateNetworkFailure: false }
  );
  useAppStore.getState().addMoment(created);
  useAppStore.getState().clearPublishDraft();

  assert.equal(useAppStore.getState().publishDraft, null);
  assert.equal(useAppStore.getState().moments[0].mediaType, 'video');
  const publicFeed = useAppStore.getState().moments.filter((m) => m.visibility !== 'private');
  assert.ok(!publicFeed.some((m) => m.id === created.id));

  const savedWalk = await walksService.saveCompletedWalk({
    id: 'walk-test-1',
    routeId: 'route-passadicos-ria',
    routeTitle: 'Passadiços da Ria de Aveiro',
    completedAt: new Date().toISOString(),
    distanceKm: 3.6,
    durationSeconds: 3120,
    momentsCapturedCount: 1,
  });
  assert.equal(savedWalk.distanceKm, 3.6);

  useAppStore.getState().resetDemo();
});
