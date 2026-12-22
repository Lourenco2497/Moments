/// <reference types="node" />
import assert from 'node:assert/strict';
import Module from 'node:module';
import test from 'node:test';
import { fromLatLng, haversineKm, interpolatePointAlongLine, lineToLatLngs, toLatLng } from '../types/geo';

// Permite que o runner Node ignore assets binários (require('...jpg/png')) usados pelo Metro bundler
const nodeRequire = Module.createRequire(import.meta.url);
const extensions = (Module as unknown as { _extensions: Record<string, (m: NodeModule, f: string) => void> })._extensions;
extensions['.jpg'] = (m) => {
  m.exports = 1;
};
extensions['.png'] = (m) => {
  m.exports = 1;
};

const { clusterMapMoments, countNearbyMoments } = nodeRequire('../components/map/momentClustering') as typeof import('../components/map/momentClustering');
const { appendMediaItems, isTinyDataUri, MAX_MAP_THUMBNAIL_CHARS, removeMediaItem, setPrimaryMediaItem } = nodeRequire('../utils/momentMedia') as typeof import('../utils/momentMedia');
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

test('Expanded Aveiro dataset has 7 routes, 15 POIs across 4 categories, and 14 moments', () => {
  assert.equal(MOCK_ROUTES.length, 7);
  for (const route of MOCK_ROUTES) {
    const coords = lineToLatLngs(route.geometry);
    assert.ok(coords.length >= 9, `${route.id} should have >= 9 coordinates`);
  }

  assert.equal(MOCK_POIS.length, 15);
  const categories = new Set(MOCK_POIS.map((p) => p.category));
  assert.deepEqual(categories, new Set(['Património', 'Miradouro', 'Natureza', 'Apoio']));

  assert.equal(MOCK_MOMENTS.length, 14);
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
    media: [
      {
        id: 'm-vid-1',
        uri: MOCK_MOMENTS[0].imageUri,
        type: 'video',
        source: 'camera',
      },
    ],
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
          imageUri: draft.media[0].uri,
          mediaType: 'video',
          media: draft.media,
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
      imageUri: draft.media[0].uri,
      mediaType: 'video',
      media: draft.media,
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

test('momentMedia enforces max 10 photos and 1 video without replacing existing items', () => {
  const initial = [
    { id: 'p1', uri: 1, type: 'photo' as const, source: 'camera' as const },
  ];
  const incoming11Photos = Array.from({ length: 11 }, (_, i) => ({
    id: `g-${i}`,
    uri: 2,
    type: 'photo' as const,
    source: 'gallery' as const,
  }));

  const res = appendMediaItems(initial, incoming11Photos);
  assert.equal(res.addedCount, 9);
  assert.equal(res.next.length, 10);
  assert.equal(res.next[0].id, 'p1');
  assert.ok(res.skippedReason);

  const withVid = appendMediaItems(res.next, [
    { id: 'v1', uri: 3, type: 'video', source: 'camera' },
    { id: 'v2', uri: 4, type: 'video', source: 'camera' },
  ]);
  assert.equal(withVid.addedCount, 1);
  assert.equal(withVid.next.length, 11);
  assert.ok(withVid.skippedReason);

  const reordered = setPrimaryMediaItem(withVid.next, 'g-2');
  assert.equal(reordered[0].id, 'g-2');

  const removed = removeMediaItem(reordered, 'p1');
  assert.equal(removed.length, 10);
  assert.ok(!removed.some((m) => m.id === 'p1'));
});

test('clusterMapMoments stacks nearby moments at Cais do Senhorio into a single cluster of 3', () => {
  const passadicosMoments = MOCK_MOMENTS.filter((m) => m.routeId === 'route-passadicos-ria').map((m) => ({
    id: m.id,
    title: m.title,
    coord: toLatLng(m.geometry),
    imageUrl: 'https://example.com/mock.jpg',
  }));
  const clusters = clusterMapMoments(passadicosMoments);
  assert.equal(clusters.length, 2);
  const caisCluster = clusters.find((c) => c.count === 3);
  assert.ok(caisCluster, 'Expected a 3-moment stacked cluster at Cais do Senhorio');
  assert.equal(clusters.filter((c) => c.count === 1).length, 1);
});

const { getMockThumbnailByAsset } = nodeRequire('../mocks/mockThumbnails') as typeof import('../mocks/mockThumbnails');
const { computeAchievements } = nodeRequire('../utils/achievements') as typeof import('../utils/achievements');
const { authService } = nodeRequire('../services/authService') as typeof import('../services/authService');
const { communityService } = nodeRequire('../services/communityService') as typeof import('../services/communityService');
const { evaluatePasswordStrength } = nodeRequire('../utils/passwordStrength') as typeof import('../utils/passwordStrength');

test('embedded mock thumbnails resolve to base64 data URIs for iOS WKWebView', () => {
  const thumb = getMockThumbnailByAsset(MOCK_MOMENTS[0].imageUri as number);
  assert.ok(thumb && thumb.startsWith('data:image/jpeg;base64,'));
});

test('isTinyDataUri and setMomentThumbnail support small camera thumbnails', () => {
  useAppStore.getState().resetDemo();

  const smallDataUri = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  const hugeDataUri = `data:image/jpeg;base64,${'A'.repeat(MAX_MAP_THUMBNAIL_CHARS + 100)}`;

  assert.equal(isTinyDataUri(smallDataUri), true);
  assert.equal(isTinyDataUri('file:///var/mobile/photo.jpg'), false);
  assert.equal(isTinyDataUri(hugeDataUri), false);
  assert.equal(isTinyDataUri(undefined), false);

  const targetId = useAppStore.getState().moments[0].id;
  useAppStore.getState().setMomentThumbnail(targetId, smallDataUri);
  const updated = useAppStore.getState().moments.find((m) => m.id === targetId);
  assert.equal(updated?.thumbnailUri, smallDataUri);

  useAppStore.getState().resetDemo();
});

test('computeAchievements unlocks milestones progressively from user activity', () => {
  const lockedAll = computeAchievements({
    routesCompleted: 0,
    userMomentsCount: 0,
    savedRoutesCount: 0,
    joinedGroupsCount: 0,
    joinedChallengesCount: 0,
    sessionWalksCount: 0,
  });
  assert.equal(lockedAll.filter((a) => a.unlocked).length, 0);

  const unlockedAll = computeAchievements({
    routesCompleted: 2,
    userMomentsCount: 1,
    savedRoutesCount: 1,
    joinedGroupsCount: 1,
    joinedChallengesCount: 1,
    sessionWalksCount: 3,
  });
  assert.equal(unlockedAll.length, 6);
  assert.equal(unlockedAll.filter((a) => a.unlocked).length, 6);
});

test('updateProfile, simulated auth round-trip, and communityService work consistently', async () => {
  useAppStore.getState().resetDemo();

  useAppStore.getState().updateProfile({
    name: 'João M.',
    handle: '@joao_aveiro',
    location: 'Costa Nova',
    bio: 'Nova biografia',
    interests: ['Ciclismo', 'Fotografia'],
  });
  const edited = useAppStore.getState().currentUser;
  assert.equal(edited?.name, 'João M.');
  assert.equal(edited?.handle, '@joao_aveiro');
  assert.equal(edited?.location, 'Costa Nova');
  assert.deepEqual(edited?.interests, ['Ciclismo', 'Fotografia']);

  useAppStore.getState().logout();
  assert.equal(useAppStore.getState().currentUser, null);

  const registered = await authService.registerDemo('Mariana Silva', 'mariana@ua.pt');
  useAppStore.getState().loginDemo(registered);
  assert.equal(useAppStore.getState().currentUser?.handle, '@marianasilva');

  const overview = await communityService.getOverview();
  assert.ok(overview.groups.length >= 3);
  const group = await communityService.getGroupById(overview.groups[0].id);
  const evt = await communityService.getEventById(overview.events[0].id);
  const chal = await communityService.getChallengeById(overview.challenges[0].id);
  assert.equal(group?.id, overview.groups[0].id);
  assert.equal(evt?.id, overview.events[0].id);
  assert.equal(chal?.id, overview.challenges[0].id);

  useAppStore.getState().resetDemo();
});

test('evaluatePasswordStrength classifies empty, weak, medium, and strong passwords', () => {
  assert.equal(evaluatePasswordStrength('').score, 0);
  assert.equal(evaluatePasswordStrength('abc1').score, 1);
  assert.equal(evaluatePasswordStrength('aveiro27').score, 2);
  assert.equal(evaluatePasswordStrength('MomentsAveiro2027').score, 3);
  assert.equal(evaluatePasswordStrength('caminhadanaria').score, 3);
});

test('interpolatePointAlongLine smoothly interpolates endpoints, midpoints, clamps, and short routes', () => {
  assert.equal(interpolatePointAlongLine([], 0.5), undefined);

  const single = [{ latitude: 40.64, longitude: -8.65 }];
  assert.deepEqual(interpolatePointAlongLine(single, 0.5), single[0]);

  const segment = [
    { latitude: 40.64, longitude: -8.66 },
    { latitude: 40.65, longitude: -8.66 },
  ];
  assert.deepEqual(interpolatePointAlongLine(segment, -0.5), segment[0]);
  assert.deepEqual(interpolatePointAlongLine(segment, 0), segment[0]);
  assert.deepEqual(interpolatePointAlongLine(segment, 1), segment[1]);
  assert.deepEqual(interpolatePointAlongLine(segment, 1.5), segment[1]);

  const mid = interpolatePointAlongLine(segment, 0.5);
  assert.ok(mid);
  assert.ok(Math.abs(mid.latitude - 40.645) < 1e-4);
  assert.ok(Math.abs(mid.longitude - -8.66) < 1e-6);

  // Short route (9-13 vertices) keeps moving smoothly even when distance progress advances past trackIndex
  const shortRouteCoords = lineToLatLngs(MOCK_ROUTES[1].geometry);
  assert.ok(shortRouteCoords.length >= 9 && shortRouteCoords.length <= 13);
  const p1 = interpolatePointAlongLine(shortRouteCoords, 0.25);
  const p2 = interpolatePointAlongLine(shortRouteCoords, 0.27);
  assert.ok(p1 && p2);
  assert.ok(p1.latitude !== p2.latitude || p1.longitude !== p2.longitude);
});

test('Walk simulation resumes cleanly after pausing and publishing a moment', () => {
  useAppStore.getState().resetDemo();
  useAppStore.getState().startWalk('route-costa-nova', 'Passeio na Costa Nova', 7.6);
  useAppStore.getState().tickWalk();

  const beforePause = useAppStore.getState().activeWalk;
  assert.ok(beforePause);
  const distBeforePause = beforePause.distanceDoneKm;
  const elapsedBeforePause = beforePause.elapsedSeconds;

  useAppStore.getState().togglePauseWalk();
  assert.equal(useAppStore.getState().activeWalk?.status, 'paused');

  useAppStore.getState().addMoment({
    ...MOCK_MOMENTS[0],
    id: 'moment-resume-test',
    createdAt: new Date().toISOString(),
  });

  useAppStore.getState().resumeWalk();
  assert.equal(useAppStore.getState().activeWalk?.status, 'active');

  useAppStore.getState().tickWalk();
  const afterResume = useAppStore.getState().activeWalk;
  assert.ok(afterResume);
  assert.equal(afterResume.status, 'active');
  assert.ok(afterResume.distanceDoneKm > distBeforePause);
  assert.ok(afterResume.elapsedSeconds > elapsedBeforePause);
  assert.equal(afterResume.momentsCapturedCount, 1);

  useAppStore.getState().resetDemo();
});

test('createCommunityGroup adds a test group, joins it, and clears on resetDemo', () => {
  useAppStore.getState().resetDemo();
  const initialGroupsCount = useAppStore.getState().customGroups.length;

  const created = useAppStore.getState().createCommunityGroup({
    name: 'Passeios pela Ria',
    description: 'Descobrir a região em boa companhia.',
    topic: 'Ciclismo',
  });

  assert.ok(created.id.startsWith('grp-custom-'));
  assert.equal(created.isUserCreated, true);
  assert.equal(created.membersCount, 1);
  assert.equal(created.iconKey, 'bike');
  assert.equal(useAppStore.getState().customGroups.length, initialGroupsCount + 1);
  assert.equal(useAppStore.getState().customGroups[0].id, created.id);
  assert.ok(useAppStore.getState().joinedGroupIds.includes(created.id));

  useAppStore.getState().resetDemo();
  assert.equal(useAppStore.getState().customGroups.length, 0);
  assert.ok(!useAppStore.getState().joinedGroupIds.includes(created.id));
});

test('pauseWalkForCapture and resumeWalkAfterCapture preserve manual pause state', () => {
  useAppStore.getState().resetDemo();
  useAppStore.getState().startWalk('route-passadicos-ria', 'Passadiços da Ria de Aveiro', 10.4);

  // Active walk auto-pauses when entering capture and resumes when leaving
  useAppStore.getState().pauseWalkForCapture();
  assert.equal(useAppStore.getState().activeWalk?.status, 'paused');
  assert.equal(useAppStore.getState().walkPausedForCapture, true);
  useAppStore.getState().resumeWalkAfterCapture();
  assert.equal(useAppStore.getState().activeWalk?.status, 'active');
  assert.equal(useAppStore.getState().walkPausedForCapture, false);

  // Manually paused walk stays paused after leaving capture without publishing
  useAppStore.getState().togglePauseWalk();
  assert.equal(useAppStore.getState().activeWalk?.status, 'paused');
  useAppStore.getState().pauseWalkForCapture();
  assert.equal(useAppStore.getState().walkPausedForCapture, false);
  useAppStore.getState().resumeWalkAfterCapture();
  assert.equal(useAppStore.getState().activeWalk?.status, 'paused');

  useAppStore.getState().resetDemo();
});

test('private groups enforce invite codes and createCommunityEvent links route and cover', () => {
  useAppStore.getState().resetDemo();

  const priv = useAppStore.getState().createCommunityGroup({
    name: 'Clube Secreto da Ria',
    description: 'Saídas restritas',
    topic: 'Caminhadas',
    privacy: 'private',
    inviteCode: 'ria-2027',
  });
  assert.equal(priv.privacy, 'private');
  assert.equal(priv.inviteCode, 'RIA-2027');

  // Leave group to test joining with invite code
  useAppStore.getState().toggleJoinGroup(priv.id);
  assert.ok(!useAppStore.getState().joinedGroupIds.includes(priv.id));

  const wrong = useAppStore.getState().joinPrivateGroup(priv.id, 'ERRADO');
  assert.equal(wrong.ok, false);
  assert.ok(!useAppStore.getState().joinedGroupIds.includes(priv.id));

  const ok = useAppStore.getState().joinPrivateGroup(priv.id, 'ria-2027');
  assert.equal(ok.ok, true);
  assert.ok(useAppStore.getState().joinedGroupIds.includes(priv.id));

  const pub = useAppStore.getState().createCommunityGroup({
    name: 'Passeio Aberto',
    description: 'Todos bem-vindos',
    privacy: 'public',
  });
  assert.equal(pub.privacy, 'public');
  assert.equal(pub.inviteCode, undefined);

  const evt = useAppStore.getState().createCommunityEvent({
    groupId: priv.id,
    groupName: priv.name,
    title: 'Caminhada ao amanhecer',
    dateLabel: 'Sáb · 08:00',
    place: 'Cais do Senhorio',
    routeId: 'route-passadicos-ria',
    category: 'Caminhadas',
    coverKey: 'passadicos',
    distanceNote: '10,4 km',
  });
  assert.ok(evt.id.startsWith('evt-custom-'));
  assert.equal(evt.groupId, priv.id);
  assert.equal(evt.routeId, 'route-passadicos-ria');
  assert.equal(evt.coverKey, 'passadicos');
  assert.ok(useAppStore.getState().rsvpEventIds.includes(evt.id));

  useAppStore.getState().resetDemo();
  assert.equal(useAppStore.getState().customEvents.length, 0);
});

test('avatarUri update and changeDemoPassword validate length and persist session state', () => {
  useAppStore.getState().resetDemo();

  useAppStore.getState().updateProfile({ avatarUri: 'file:///demo/avatar.jpg' });
  assert.equal(useAppStore.getState().currentUser?.avatarUri, 'file:///demo/avatar.jpg');

  const shortPass = useAppStore.getState().changeDemoPassword('123');
  assert.equal(shortPass.ok, false);
  assert.equal(useAppStore.getState().demoPasswordUpdatedAt, null);

  const validPass = useAppStore.getState().changeDemoPassword('aveiro2027');
  assert.equal(validPass.ok, true);
  assert.ok(typeof useAppStore.getState().demoPasswordUpdatedAt === 'string');

  useAppStore.getState().resetDemo();
  assert.equal(useAppStore.getState().demoPasswordUpdatedAt, null);
});

test('clusterMapMoments merges newly published nearby moments into the closest stack with updated count and thumbnails', () => {
  const baseMoments = MOCK_MOMENTS.filter((m) => m.routeId === 'route-passadicos-ria').map((m) => ({
    id: m.id,
    title: m.title,
    coord: toLatLng(m.geometry),
    imageUrl: 'https://example.com/mock.jpg',
  }));

  // ~300m north of Cais do Senhorio (40.6694, -8.6363) — inside 0.45km default radius
  const newNearbyCoord = { latitude: 40.6721, longitude: -8.6363 };
  assert.equal(countNearbyMoments(newNearbyCoord, baseMoments), 3);

  const clusters = clusterMapMoments([
    { id: 'new-no-thumb', title: 'Sem miniatura ainda', coord: newNearbyCoord },
    ...baseMoments,
  ]);
  assert.equal(clusters.length, 2);

  const stacked = clusters.find((c) => c.count === 4);
  assert.ok(stacked, 'Expected cluster of 4 moments at Cais do Senhorio');
  assert.equal(stacked.primaryImageUrl, 'https://example.com/mock.jpg');
  assert.equal(stacked.secondaryImageUrl, 'https://example.com/mock.jpg');
});

test('walk moments stay out of vertical feed posts while feed posts appear', () => {
  useAppStore.getState().resetDemo();

  const walkMoment = {
    ...MOCK_MOMENTS[0],
    id: 'moment-walk-only',
    visibility: 'public' as const,
    source: 'walk' as const,
    createdAt: new Date().toISOString(),
  };
  const feedPost = {
    ...MOCK_MOMENTS[0],
    id: 'moment-feed-post',
    visibility: 'public' as const,
    source: 'feed' as const,
    createdAt: new Date().toISOString(),
  };

  useAppStore.getState().addMoment(walkMoment);
  useAppStore.getState().addMoment(feedPost);

  const all = useAppStore.getState().moments;
  const routeMoments = all.filter((m) => m.visibility !== 'private');
  const feedPosts = all.filter((m) => m.visibility !== 'private' && m.source !== 'walk');

  assert.ok(routeMoments.some((m) => m.id === 'moment-walk-only'));
  assert.ok(routeMoments.some((m) => m.id === 'moment-feed-post'));
  assert.ok(!feedPosts.some((m) => m.id === 'moment-walk-only'));
  assert.ok(feedPosts.some((m) => m.id === 'moment-feed-post'));

  useAppStore.getState().resetDemo();
});

test('hasSeenWelcome gates initial app entry until login or demo entry and resets on logout', () => {
  useAppStore.getState().resetDemo();
  assert.equal(useAppStore.getState().hasSeenWelcome, false);

  useAppStore.getState().loginDemo();
  assert.equal(useAppStore.getState().hasSeenWelcome, true);

  useAppStore.getState().logout();
  assert.equal(useAppStore.getState().hasSeenWelcome, false);
  assert.equal(useAppStore.getState().currentUser, null);

  useAppStore.getState().resetDemo();
  assert.equal(useAppStore.getState().hasSeenWelcome, false);
});
