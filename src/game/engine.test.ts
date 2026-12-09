import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGameAction,
  coordsEqual,
  createMatchState,
  getCenterCoord,
  getPlayerObjectiveDistance,
  getValidPawnMoves,
  validateWallPlacement,
  wallsConflict,
} from './engine';
import { LEVELS } from './levels';
import { chooseBotAction } from './bot';
import { PlayerCount } from './types';

test('all 6 levels have non-conflicting preset walls and valid open paths for 2P, 3P, and 4P', () => {
  const counts: PlayerCount[] = [2, 3, 4];
  for (const level of LEVELS) {
    // Verify preset walls do not conflict with each other
    for (let i = 0; i < level.presetWalls.length; i++) {
      const a = level.presetWalls[i];
      assert.ok(a.r >= 0 && a.r < level.boardSize - 1, `${level.id} wall ${i} r out of bounds`);
      assert.ok(a.c >= 0 && a.c < level.boardSize - 1, `${level.id} wall ${i} c out of bounds`);
      for (let j = i + 1; j < level.presetWalls.length; j++) {
        assert.equal(
          wallsConflict(a, level.presetWalls[j]),
          false,
          `${level.id} has conflicting preset walls ${i} and ${j}`
        );
      }
    }

    for (const count of counts) {
      const state = createMatchState(level.id, count);
      assert.equal(state.players.length, count);
      for (const p of state.players) {
        const dist = getPlayerObjectiveDistance(
          p,
          state.goalMode,
          state.boardSize,
          state.walls,
          state.crownHolderId
        );
        assert.ok(
          Number.isFinite(dist) && dist > 0,
          `${level.id} (${count}P) player ${p.id} has invalid starting distance ${dist}`
        );
      }
    }
  }
});

test('2P, 3P, and 4P spawn on distinct sides with proper clockwise turn order and wall counts', () => {
  const s2 = createMatchState('classic-bazaar', 2);
  assert.deepEqual(
    s2.players.map((p) => p.id),
    ['south', 'north']
  );
  assert.equal(s2.players[0].wallsLeft, 10);

  const s3 = createMatchState('classic-bazaar', 3);
  assert.deepEqual(
    s3.players.map((p) => p.id),
    ['south', 'west', 'north']
  );
  assert.equal(s3.players[0].wallsLeft, 6);

  const s4 = createMatchState('classic-bazaar', 4);
  assert.deepEqual(
    s4.players.map((p) => p.id),
    ['south', 'west', 'north', 'east']
  );
  assert.equal(s4.players[0].wallsLeft, 5);
});

test('straight jump and diagonal jump follow official Quoridor rules', () => {
  const state = createMatchState('classic-bazaar', 2);
  // Place south at (5,4) and north at (4,4)
  state.players[0].pos = { r: 5, c: 4 };
  state.players[1].pos = { r: 4, c: 4 };

  // Unblocked straight jump should allow (3,4) and NOT diagonal (4,3)/(4,5)
  const straightMoves = getValidPawnMoves(state, 'south');
  assert.ok(straightMoves.some((m) => coordsEqual(m, { r: 3, c: 4 })));
  assert.equal(
    straightMoves.some((m) => coordsEqual(m, { r: 4, c: 3 })),
    false
  );

  // Place horizontal wall directly behind north pawn at (3,4) -> blocks straight jump
  state.walls.push({ r: 3, c: 4, orientation: 'H', owner: 'north' });
  const diagMoves = getValidPawnMoves(state, 'south');
  assert.equal(
    diagMoves.some((m) => coordsEqual(m, { r: 3, c: 4 })),
    false
  );
  assert.ok(diagMoves.some((m) => coordsEqual(m, { r: 4, c: 3 })));
  assert.ok(diagMoves.some((m) => coordsEqual(m, { r: 4, c: 5 })));
});

test('4P jump cannot jump two consecutive pawns and falls back to diagonal jump', () => {
  const state = createMatchState('classic-bazaar', 4);
  state.players[0].pos = { r: 5, c: 4 }; // south
  state.players[1].pos = { r: 4, c: 4 }; // west
  state.players[2].pos = { r: 3, c: 4 }; // north directly behind west!
  state.players[3].pos = { r: 4, c: 8 }; // east far away

  const moves = getValidPawnMoves(state, 'south');
  assert.equal(
    moves.some((m) => coordsEqual(m, { r: 2, c: 4 })),
    false
  );
  assert.equal(
    moves.some((m) => coordsEqual(m, { r: 3, c: 4 })),
    false
  );
  assert.ok(moves.some((m) => coordsEqual(m, { r: 4, c: 3 })));
  assert.ok(moves.some((m) => coordsEqual(m, { r: 4, c: 5 })));
});

test('wall validation rejects overlapping, crossing, and path-sealing walls', () => {
  const state = createMatchState('classic-bazaar', 2);
  state.walls.push({ r: 4, c: 4, orientation: 'H', owner: 'south' });

  // Exact overlap
  assert.equal(validateWallPlacement(state, 'south', { r: 4, c: 4, orientation: 'H' }).valid, false);
  // Half overlap
  assert.equal(validateWallPlacement(state, 'south', { r: 4, c: 5, orientation: 'H' }).valid, false);
  // Perpendicular crossing
  assert.equal(validateWallPlacement(state, 'south', { r: 4, c: 4, orientation: 'V' }).valid, false);

  // Build a box trapping north at (0,4): left V at (0,3), right V at (0,4), wait — enclose (0,4)-(0,5)
  const trapState = createMatchState('classic-bazaar', 2);
  trapState.players[1].pos = { r: 0, c: 0 };
  trapState.walls.push({ r: 0, c: 0, orientation: 'V', owner: 'south' });
  // Putting H at (0,0) would completely seal (0,0) in top-left corner? Wait: (0,0) has V wall on right (0,0) and H wall below (0,0) -> trapped!
  const sealCheck = validateWallPlacement(trapState, 'south', { r: 0, c: 0, orientation: 'H' });
  assert.equal(sealCheck.valid, false);
  assert.ok(sealCheck.reason && sealCheck.reason.length > 0);
});

test('Center Crown 2P level awards instant victory when stepping on center square', () => {
  const state = createMatchState('royal-chowk', 2);
  const center = getCenterCoord(state.boardSize);
  state.players[0].pos = { r: center.r + 1, c: center.c };
  const next = applyGameAction(state, { type: 'move', playerId: 'south', to: center });
  assert.ok(next !== null);
  assert.equal(next.winnerId, 'south');
  assert.deepEqual(next.rankings, ['south', 'north']);
});

test('3P and 4P matches continue after 1st place finishes until full podium is decided', () => {
  // 3P Royal Chowk: South finishes 1st at center -> match MUST continue for West vs North!
  const state = createMatchState('royal-chowk', 3);
  const center = getCenterCoord(state.boardSize);
  state.players[0].pos = { r: center.r + 1, c: center.c }; // south
  state.players[1].pos = { r: center.r, c: center.c - 1 }; // west

  const after1st = applyGameAction(state, { type: 'move', playerId: 'south', to: center });
  assert.ok(after1st !== null);
  assert.equal(after1st.winnerId, null, 'Match should continue after 1st finishes in 3P');
  assert.deepEqual(after1st.rankings, ['south']);
  assert.equal(after1st.players[0].finished, true);
  assert.equal(after1st.players[0].finishRank, 1);
  // Crown respawns at center so remaining players can compete for 2nd!
  assert.ok(after1st.crownPos && coordsEqual(after1st.crownPos, center));
  // Next turn belongs to West (index 1)
  assert.equal(after1st.players[after1st.currentTurnIndex].id, 'west');

  // West steps on center to take 2nd -> only North remains, so match ends with full podium [south, west, north]
  const after2nd = applyGameAction(after1st, { type: 'move', playerId: 'west', to: center });
  assert.ok(after2nd !== null);
  assert.equal(after2nd.winnerId, 'south');
  assert.deepEqual(after2nd.rankings, ['south', 'west', 'north']);
  assert.equal(after2nd.players[1].finishRank, 2);
  assert.equal(after2nd.players[2].finishRank, 3);
});

test('Crown & Escape level lets player claim crown, rival steal it by jumping, and crown holder win on opposite edge', () => {
  let state = createMatchState('crown-escape', 2);
  const center = getCenterCoord(state.boardSize);
  state.players[0].pos = { r: center.r + 1, c: center.c };
  state.players[1].pos = { r: center.r - 1, c: center.c };

  // South claims crown at center
  const afterClaim = applyGameAction(state, { type: 'move', playerId: 'south', to: center });
  assert.ok(afterClaim !== null);
  assert.equal(afterClaim.winnerId, null);
  assert.equal(afterClaim.crownHolderId, 'south');
  assert.equal(afterClaim.lastAction?.claimedCrown, true);

  // North jumps directly over South from (3,4) to (5,4) and steals the Crown!
  const afterSteal = applyGameAction(afterClaim, {
    type: 'move',
    playerId: 'north',
    to: { r: center.r + 1, c: center.c },
  });
  assert.ok(afterSteal !== null);
  assert.equal(afterSteal.crownHolderId, 'north');
  assert.equal(afterSteal.lastAction?.stoleCrown, true);
  assert.equal(afterSteal.players[1].hasCrown, true);
  assert.equal(afterSteal.players[0].hasCrown, false);

  // Move North near bottom edge and cross to win
  afterSteal.currentTurnIndex = 1;
  afterSteal.players[1].pos = { r: 7, c: 4 };
  const winState = applyGameAction(afterSteal, {
    type: 'move',
    playerId: 'north',
    to: { r: 8, c: 4 },
  });
  assert.ok(winState !== null);
  assert.equal(winState.winnerId, 'north');
});

test('AI bot always chooses legal actions and can simulate a 4-player match cleanly', () => {
  let state = createMatchState('grand-darbar', 4);
  for (let i = 0; i < 40 && state.winnerId === null; i++) {
    const action = chooseBotAction(state);
    assert.ok(action !== null, `Bot returned null on turn ${i}`);
    const next = applyGameAction(state, action);
    assert.ok(next !== null, `Bot proposed illegal action on turn ${i}: ${JSON.stringify(action)}`);
    state = next;
  }
  assert.ok(state.turnCount > 0);
});

test('stickLimit supports Unlimited (never decrements) and custom numeric stick limits', () => {
  const unlimited = createMatchState('classic-bazaar', 2, undefined, 'unlimited');
  assert.equal(unlimited.unlimitedSticks, true);
  const startCount = unlimited.players[0].wallsLeft;
  const afterStick = applyGameAction(unlimited, {
    type: 'wall',
    playerId: 'south',
    wall: { r: 4, c: 4, orientation: 'H' },
  });
  assert.ok(afterStick !== null);
  assert.equal(afterStick.players[0].wallsLeft, startCount, 'Unlimited sticks should not decrement');

  const limited = createMatchState('classic-bazaar', 4, undefined, 4);
  assert.equal(limited.unlimitedSticks, false);
  assert.equal(limited.players[0].wallsLeft, 4);
  const afterLimStick = applyGameAction(limited, {
    type: 'wall',
    playerId: 'south',
    wall: { r: 4, c: 4, orientation: 'H' },
  });
  assert.ok(afterLimStick !== null);
  assert.equal(afterLimStick.players[0].wallsLeft, 3);
});

test('custom designed board validates open paths and initializes matches properly', async () => {
  const { CUSTOM_LEVEL_ID, sym4 } = await import('./levels');
  const { validateCustomBoardWalls } = await import('./engine');
  const symmetricWalls = sym4(9, 2, 2, 'H');
  assert.equal(validateCustomBoardWalls(9, 'crown_then_opposite', symmetricWalls).valid, true);

  const customState = createMatchState(CUSTOM_LEVEL_ID, 4, undefined, 10, {
    name: 'My Desi Arena',
    boardSize: 9,
    goalMode: 'crown_then_opposite',
    presetWalls: symmetricWalls,
  });
  assert.equal(customState.levelId, CUSTOM_LEVEL_ID);
  assert.equal(customState.customBoardName, 'My Desi Arena');
  assert.equal(customState.walls.length, 4);
  assert.equal(customState.players[0].wallsLeft, 10);
});

test('URL language router redirects /or and /od to /odia, /english to /en, and defaults to en', async () => {
  const { resolveLanguageFromPath } = await import('../i18n/router');
  assert.deepEqual(resolveLanguageFromPath('/'), { lang: 'en', redirectPath: null });
  assert.deepEqual(resolveLanguageFromPath('/en'), { lang: 'en', redirectPath: null });
  assert.deepEqual(resolveLanguageFromPath('/odia'), { lang: 'odia', redirectPath: null });
  assert.deepEqual(resolveLanguageFromPath('/or'), { lang: 'odia', redirectPath: '/odia' });
  assert.deepEqual(resolveLanguageFromPath('/od'), { lang: 'odia', redirectPath: '/odia' });
  assert.deepEqual(resolveLanguageFromPath('/OR/'), { lang: 'odia', redirectPath: '/odia' });
  assert.deepEqual(resolveLanguageFromPath('/english'), { lang: 'en', redirectPath: '/en' });
  assert.deepEqual(resolveLanguageFromPath('/English/'), { lang: 'en', redirectPath: '/en' });
});

test('SBXXXX room code generator always creates valid SB + 4 alphanumeric codes', async () => {
  const { generateRoomCode, isValidRoomCode } = await import('./webrtc');
  for (let i = 0; i < 25; i++) {
    const code = generateRoomCode();
    assert.match(code, /^SB[A-Z0-9]{4}$/);
    assert.equal(isValidRoomCode(code), true);
  }
  assert.equal(isValidRoomCode('GALI42'), false);
  assert.equal(isValidRoomCode('SB1A2B'), true);
});

test('all 6 levels are strictly C4 90-degree rotationally symmetric and give identical starting distances in 2P, 3P, and 4P', () => {
  const counts: PlayerCount[] = [2, 3, 4];

  for (const level of LEVELS) {
    const wallKeys = new Set(level.presetWalls.map((w) => `${w.orientation}-${w.r}-${w.c}`));
    for (const w of level.presetWalls) {
      const rotR = w.c;
      const rotC = level.boardSize - 2 - w.r;
      const rotO = w.orientation === 'H' ? 'V' : 'H';
      assert.ok(
        wallKeys.has(`${rotO}-${rotR}-${rotC}`),
        `${level.id} wall ${w.orientation}(${w.r},${w.c}) is missing its 90-degree rotated twin ${rotO}(${rotR},${rotC})`
      );
    }

    for (const count of counts) {
      const state = createMatchState(level.id, count);
      const distances = state.players.map((p) => ({
        side: p.id,
        dist: getPlayerObjectiveDistance(
          p,
          state.goalMode,
          state.boardSize,
          state.walls,
          state.crownHolderId
        ),
      }));
      const firstDist = distances[0].dist;
      for (const d of distances) {
        assert.equal(
          d.dist,
          firstDist,
          `${level.id} (${count}P) is unfair: ${d.side} has distance ${d.dist} vs ${distances[0].side} distance ${firstDist}`
        );
      }
    }
  }
});

test('custom board wall history supports undo, redo, branching, and clear cleanly', async () => {
  const {
    createWallHistory,
    getCurrentWalls,
    canUndoWallHistory,
    canRedoWallHistory,
    pushWallHistory,
    undoWallHistory,
    redoWallHistory,
  } = await import('./customBoardHistory');

  let h = createWallHistory([]);
  assert.equal(canUndoWallHistory(h), false);
  assert.equal(canRedoWallHistory(h), false);
  assert.equal(getCurrentWalls(h).length, 0);

  const step1 = [{ r: 2, c: 2, orientation: 'H' as const, owner: 'stone' as const }];
  const step2 = [
    ...step1,
    { r: 4, c: 4, orientation: 'V' as const, owner: 'stone' as const },
  ];

  h = pushWallHistory(h, step1);
  h = pushWallHistory(h, step2);
  assert.equal(getCurrentWalls(h).length, 2);
  assert.equal(canUndoWallHistory(h), true);
  assert.equal(canRedoWallHistory(h), false);

  h = undoWallHistory(h);
  assert.equal(getCurrentWalls(h).length, 1);
  assert.equal(canRedoWallHistory(h), true);

  h = undoWallHistory(h);
  assert.equal(getCurrentWalls(h).length, 0);
  assert.equal(canUndoWallHistory(h), false);

  h = redoWallHistory(h);
  assert.equal(getCurrentWalls(h).length, 1);

  // Branching from middle truncates redo tail
  const branch = [{ r: 1, c: 5, orientation: 'V' as const, owner: 'stone' as const }];
  h = pushWallHistory(h, branch);
  assert.equal(canRedoWallHistory(h), false);
  assert.equal(getCurrentWalls(h)[0].r, 1);
});

test('Easy, Smart, and Master bots all play legal moves and Master blocks an imminent opponent win', () => {
  for (const difficulty of ['easy', 'smart', 'master'] as const) {
    let state = createMatchState('classic-bazaar', 2);
    for (let turn = 0; turn < 14 && state.winnerId === null; turn++) {
      const action = chooseBotAction(state, difficulty, () => 0.1);
      assert.ok(action !== null, `${difficulty} bot returned null on turn ${turn}`);
      const next = applyGameAction(state, action);
      assert.ok(next !== null, `${difficulty} bot made illegal action`);
      state = next;
    }
    assert.ok(state.turnCount > 0);
  }

  // Threat scenario: North is 1 step away from winning on row 8, South is far back with walls left
  const threat = createMatchState('classic-bazaar', 2);
  threat.players[0].pos = { r: 6, c: 4 }; // South (active)
  threat.players[1].pos = { r: 7, c: 4 }; // North 1 step from row 8!
  threat.currentTurnIndex = 0;

  const masterAction = chooseBotAction(threat, 'master');
  assert.ok(masterAction !== null);
  assert.equal(
    masterAction.type,
    'wall',
    'Master bot should place a blocking wall to stop an imminent 1-turn opponent win'
  );
  const afterMaster = applyGameAction(threat, masterAction);
  assert.ok(afterMaster !== null);
  const northDistAfter = getPlayerObjectiveDistance(
    afterMaster.players[1],
    afterMaster.goalMode,
    afterMaster.boardSize,
    afterMaster.walls,
    afterMaster.crownHolderId
  );
  assert.ok(northDistAfter > 1, `Expected Master wall to delay North beyond 1 step, got ${northDistAfter}`);
});

test('shareRoom builds canonical room invite links and WhatsApp share URLs', async () => {
  const { buildRoomInviteUrl, buildShareText, buildWhatsAppShareUrl } = await import('./shareRoom');
  assert.equal(
    buildRoomInviteUrl('SB1A2B', 'https://desiquoridor.app', '/'),
    'https://desiquoridor.app/en?room=SB1A2B'
  );
  assert.equal(
    buildRoomInviteUrl('SB1A2B', 'https://desiquoridor.app', '/odia'),
    'https://desiquoridor.app/odia?room=SB1A2B'
  );
  const msg = buildShareText(
    'Join my Desi Quoridor online room ({code}) on {board}!',
    'SB1A2B',
    'Royal Chowk'
  );
  assert.equal(msg, 'Join my Desi Quoridor online room (SB1A2B) on Royal Chowk!');
  const wa = buildWhatsAppShareUrl(msg, 'https://desiquoridor.app/en?room=SB1A2B');
  assert.ok(wa.startsWith('https://wa.me/?text='));
  assert.ok(wa.includes('SB1A2B'));
});

test('all bots claim an adjacent unclaimed Center Crown in Crown & Escape 4P endgame scenario', () => {
  const s = createMatchState('crown-escape', 4);
  s.players[0].finished = true;
  s.players[0].finishRank = 1;
  s.players[1].finished = true;
  s.players[1].finishRank = 2;
  s.players[2].pos = { r: 4, c: 3 }; // Red (north)
  s.players[3].pos = { r: 3, c: 3 }; // Orange (east)
  s.rankings = ['south', 'west'];
  s.currentTurnIndex = 2;
  s.crownHolderId = null;
  s.crownPos = { r: 4, c: 4 };
  s.walls.push(
    { r: 3, c: 4, orientation: 'H', owner: 'north' },
    { r: 4, c: 4, orientation: 'V', owner: 'west' },
    { r: 4, c: 3, orientation: 'H', owner: 'east' },
    { r: 3, c: 2, orientation: 'V', owner: 'north' },
    { r: 2, c: 2, orientation: 'H', owner: 'north' },
    { r: 2, c: 4, orientation: 'H', owner: 'south' }
  );

  for (const difficulty of ['easy', 'smart', 'master'] as const) {
    const action = chooseBotAction(s, difficulty, () => 0.1);
    assert.ok(action !== null);
    assert.equal(action.type, 'move', `${difficulty} bot should move onto Center Crown`);
    if (action.type === 'move') {
      assert.deepEqual(
        action.to,
        { r: 4, c: 4 },
        `${difficulty} bot must step on (4,4) to claim the Center Crown`
      );
    }
  }
});

test('validateWallPlacement keeps Center Crown reachable for remaining players while Crown is held in 4P', () => {
  const s = createMatchState('crown-escape', 4);
  const center = getCenterCoord(s.boardSize);
  // Put south holding Crown outside center, and partially enclose center (4,4) on 3 sides
  s.crownHolderId = 'south';
  s.crownPos = null;
  s.players[0].hasCrown = true;
  s.players[0].pos = { r: 2, c: 4 };
  s.players[1].pos = { r: 4, c: 0 };
  s.players[2].pos = { r: 0, c: 4 };
  s.players[3].pos = { r: 4, c: 8 };
  s.walls.push(
    { r: 3, c: 4, orientation: 'H', owner: 'north' },
    { r: 4, c: 4, orientation: 'V', owner: 'west' },
    { r: 4, c: 3, orientation: 'H', owner: 'east' }
  );
  // Placing V(3,3) seals the final left entrance of (4,4) so remaining players could never reach respawned Crown!
  const sealCheck = validateWallPlacement(s, 'south', { r: 3, c: 3, orientation: 'V' });
  assert.equal(sealCheck.valid, false);
  assert.ok(center.r === 4 && center.c === 4);
});

test('3P/4P multi-pawn walled corridor jam still provides an emergency legal escape move', () => {
  const s = createMatchState('crown-escape', 4);
  s.players[2].pos = { r: 4, c: 7 }; // north
  s.players[3].pos = { r: 4, c: 6 }; // east
  s.players[0].pos = { r: 4, c: 5 }; // south
  s.walls.push({ r: 3, c: 7, orientation: 'V', owner: 'north' });
  const moves = getValidPawnMoves(s, 'north');
  assert.ok(moves.length > 0, 'Locked corridor pawn must still receive an emergency escape move');
});

test('English player side labels use Blue, Red, Green, Orange and Odia full stops have a leading space', async () => {
  const { PLAYER_PALETTES } = await import('./types');
  const { enTranslations } = await import('../i18n/en');
  const { odiaTranslations } = await import('../i18n/odia');

  assert.equal(PLAYER_PALETTES.south.defaultName, 'Blue');
  assert.equal(PLAYER_PALETTES.north.defaultName, 'Red');
  assert.equal(PLAYER_PALETTES.west.defaultName, 'Green');
  assert.equal(PLAYER_PALETTES.east.defaultName, 'Orange');

  assert.equal(enTranslations.sides.south.shortName, 'Blue');
  assert.equal(enTranslations.sides.north.shortName, 'Red');
  assert.equal(enTranslations.sides.west.shortName, 'Green');
  assert.equal(enTranslations.sides.east.shortName, 'Orange');

  const checkSpacing = (obj: unknown, path = ''): void => {
    if (typeof obj === 'string') {
      assert.equal(
        /\S।/.test(obj),
        false,
        `Odia string at ${path} has '।' without a preceding space: ${obj}`
      );
      return;
    }
    if (obj && typeof obj === 'object') {
      for (const [k, v] of Object.entries(obj)) {
        checkSpacing(v, path ? `${path}.${k}` : k);
      }
    }
  };
  checkSpacing(odiaTranslations);
});

test('getTileGoalVisual renders 2-color diagonal gradients only on corners where two active goal edges meet', async () => {
  const { getTileGoalVisual } = await import('./engine');

  const fourPlayers = new Set<'south' | 'west' | 'north' | 'east'>([
    'south',
    'west',
    'north',
    'east',
  ]);
  const topLeft4P = getTileGoalVisual(0, 0, 9, 'opposite', fourPlayers);
  const topRight4P = getTileGoalVisual(0, 8, 9, 'opposite', fourPlayers);
  const bottomLeft4P = getTileGoalVisual(8, 0, 9, 'opposite', fourPlayers);
  const bottomRight4P = getTileGoalVisual(8, 8, 9, 'opposite', fourPlayers);

  assert.ok(topLeft4P.background.includes('linear-gradient'));
  assert.ok(topRight4P.background.includes('linear-gradient'));
  assert.ok(bottomLeft4P.background.includes('linear-gradient'));
  assert.ok(bottomRight4P.background.includes('linear-gradient'));

  // 2P only has South -> top edge & North -> bottom edge, so corners are single-color
  const twoPlayers = new Set<'south' | 'west' | 'north' | 'east'>(['south', 'north']);
  const topLeft2P = getTileGoalVisual(0, 0, 9, 'opposite', twoPlayers);
  assert.equal(topLeft2P.background.includes('linear-gradient'), false);
  assert.equal(topLeft2P.isGoalEdge, true);

  // 3P (south, west, north) has top-right & bottom-right 2-color corners, left corners single-color
  const threePlayers = new Set<'south' | 'west' | 'north' | 'east'>(['south', 'west', 'north']);
  assert.ok(getTileGoalVisual(0, 8, 9, 'opposite', threePlayers).background.includes('linear-gradient'));
  assert.equal(getTileGoalVisual(0, 0, 9, 'opposite', threePlayers).background.includes('linear-gradient'), false);
});

test('10x10 board has strictly equal C4 distances and 2x2 central Crown sanctum', async () => {
  const { CUSTOM_LEVEL_ID, sym4 } = await import('./levels');
  const { getCenterCoords, isCenterCrownCoord, validateCustomBoardWalls } = await import('./engine');

  assert.equal(getCenterCoords(10).length, 4);
  assert.equal(isCenterCrownCoord({ r: 4, c: 4 }, 10), true);
  assert.equal(isCenterCrownCoord({ r: 5, c: 5 }, 10), true);
  assert.equal(isCenterCrownCoord({ r: 3, c: 4 }, 10), false);

  const walls = sym4(10, 2, 2, 'H');
  assert.equal(validateCustomBoardWalls(10, 'crown_then_opposite', walls).valid, true);

  const state = createMatchState(CUSTOM_LEVEL_ID, 4, undefined, 'default', {
    id: 'test-10',
    name: '10x10 Maha Arena',
    boardSize: 10,
    goalMode: 'crown_then_opposite',
    presetWalls: walls,
  });
  const dists = state.players.map((p) =>
    getPlayerObjectiveDistance(p, state.goalMode, state.boardSize, state.walls, state.crownHolderId)
  );
  assert.deepEqual(dists, [dists[0], dists[0], dists[0], dists[0]]);
});

test('custom board JSON export stamps https://imsbg.github.io/ and import validates structure', async () => {
  const {
    DESI_QUORIDOR_WEBSITE_URL,
    exportCustomBoardToJson,
    parseAndValidateCustomBoardJson,
  } = await import('./customBoards');

  const json = exportCustomBoardToJson({
    name: 'Odisha Fort',
    boardSize: 10,
    goalMode: 'crown_then_opposite',
    presetWalls: [{ r: 2, c: 2, orientation: 'H', owner: 'stone' }],
  });
  const raw = JSON.parse(json);
  assert.equal(raw.website, DESI_QUORIDOR_WEBSITE_URL);
  assert.equal(raw.board.boardSize, 10);

  const parsed = parseAndValidateCustomBoardJson(json);
  assert.equal(parsed.valid, true);
  if (parsed.valid) {
    assert.equal(parsed.board.name, 'Odisha Fort');
    assert.equal(parsed.board.boardSize, 10);
    assert.equal(parsed.board.sourceWebsite, DESI_QUORIDOR_WEBSITE_URL);
  }

  // Invalid path-sealing JSON should be rejected cleanly
  const badJson = JSON.stringify({
    board: {
      name: 'Sealed',
      boardSize: 7,
      goalMode: 'opposite',
      presetWalls: [
        { r: 0, c: 0, orientation: 'H', owner: 'stone' },
        { r: 0, c: 2, orientation: 'H', owner: 'stone' },
        { r: 0, c: 4, orientation: 'H', owner: 'stone' },
        { r: 0, c: 5, orientation: 'V', owner: 'stone' },
      ],
    },
  });
  assert.equal(parseAndValidateCustomBoardJson(badJson).valid, false);
});

test('Smart and Master bots break repetition loops in dense mazes instead of oscillating >4 times', () => {
  for (const difficulty of ['smart', 'master'] as const) {
    let state = createMatchState('crown-escape', 4, undefined, 10);
    // Add dense corridor walls around center to stress-test detour & anti-repeat logic
    state.walls.push(
      { r: 3, c: 2, orientation: 'V', owner: 'north' },
      { r: 5, c: 3, orientation: 'H', owner: 'east' },
      { r: 2, c: 5, orientation: 'H', owner: 'south' },
      { r: 5, c: 5, orientation: 'V', owner: 'west' }
    );

    const visitCounts = new Map<string, number>();
    for (let turn = 0; turn < 40 && state.winnerId === null; turn++) {
      const action = chooseBotAction(state, difficulty, () => 0.25);
      assert.ok(action !== null);
      const next = applyGameAction(state, action);
      assert.ok(next !== null);
      if (action.type === 'move') {
        const key = `${action.playerId}:${action.to.r},${action.to.c}`;
        const nextCount = (visitCounts.get(key) ?? 0) + 1;
        visitCounts.set(key, nextCount);
        assert.ok(
          nextCount <= 4,
          `${difficulty} bot repeated square ${key} ${nextCount} times (> 4)`
        );
      }
      state = next;
    }
  }
});

test('startingSide lets any active side or random side take the 1st move', () => {
  const sNorth = createMatchState('classic-bazaar', 2, undefined, 'default', null, 'north');
  assert.equal(sNorth.players[sNorth.currentTurnIndex].id, 'north');

  const sWest = createMatchState('classic-bazaar', 4, undefined, 'default', null, 'west');
  assert.equal(sWest.players[sWest.currentTurnIndex].id, 'west');

  const sRandomPick = createMatchState(
    'classic-bazaar',
    4,
    undefined,
    'default',
    null,
    'random',
    () => 0.9
  );
  assert.equal(sRandomPick.players[sRandomPick.currentTurnIndex].id, 'east');
});

test('Odia digits formatter converts numbers to Odia script while preserving English', async () => {
  const { formatNum, toOdiaDigits } = await import('../i18n/digits');
  assert.equal(toOdiaDigits('10x10 · 4P'), '୧୦x୧୦ · ୪P');
  assert.equal(formatNum(25, 'odia'), '୨୫');
  assert.equal(formatNum(25, 'en'), '25');
});

test('Live Round 2 voting, 2-min inactivity constant, and creator departure handoff work properly', async () => {
  const {
    ROOM_INACTIVITY_CLOSE_MS,
    applyCreatorDepartureHandoff,
    computeMostVotedBoardId,
  } = await import('./webrtc');

  assert.equal(ROOM_INACTIVITY_CLOSE_MS, 120_000);

  assert.equal(
    computeMostVotedBoardId(
      { p1: 'royal-chowk', p2: 'crown-escape', p3: 'royal-chowk' },
      'classic-bazaar'
    ),
    'royal-chowk'
  );
  assert.equal(computeMostVotedBoardId({}, 'classic-bazaar'), 'classic-bazaar');

  const match = createMatchState('classic-bazaar', 3, {
    south: { name: 'Creator', control: 'human' },
    west: { name: 'GuestPlayer', control: 'remote' },
    north: { name: 'BotNorth', control: 'bot' },
  });

  const handoff = applyCreatorDepartureHandoff(
    {
      code: 'SB9988',
      levelId: 'classic-bazaar',
      playerCount: 3,
      stickLimit: 'default',
      isPublicLive: true,
      started: true,
      spectators: [],
      seats: [
        { side: 'south', name: 'Creator', kind: 'host', peerId: 'peer-host' },
        { side: 'west', name: 'GuestPlayer', kind: 'guest', peerId: 'peer-guest' },
        { side: 'north', name: 'BotNorth', kind: 'bot' },
      ],
    },
    match,
    'peer-host'
  );

  assert.equal(handoff.shouldCloseRoom, false);
  assert.equal(handoff.newHostPeerId, 'peer-guest');
  assert.equal(handoff.nextLobby.creatorLeft, true);
  assert.equal(handoff.nextLobby.seats[0].kind, 'bot');
  assert.equal(handoff.nextLobby.seats[1].kind, 'host');
  assert.equal(handoff.nextMatch?.players[0].control, 'bot');
  assert.equal(handoff.nextMatch?.players[1].control, 'human');
});

test('GitHub Pages /Desi-Quoridor/ subpath, 404 ?p= restoration, ?lang= query, and canonical URLs resolve cleanly', async () => {
  const {
    CANONICAL_BASE_URL,
    buildCanonicalUrl,
    buildLocalizedPath,
    resolveLanguageFromPath,
  } = await import('../i18n/router');
  const { buildRoomInviteUrl } = await import('./shareRoom');

  assert.equal(CANONICAL_BASE_URL, 'https://imsbg.github.io/Desi-Quoridor');
  assert.equal(buildCanonicalUrl('en'), 'https://imsbg.github.io/Desi-Quoridor/');
  assert.equal(buildCanonicalUrl('odia'), 'https://imsbg.github.io/Desi-Quoridor/odia');

  assert.deepEqual(resolveLanguageFromPath('/Desi-Quoridor/or'), {
    lang: 'odia',
    redirectPath: '/Desi-Quoridor/odia',
  });
  assert.deepEqual(resolveLanguageFromPath('/Desi-Quoridor/english'), {
    lang: 'en',
    redirectPath: '/Desi-Quoridor/en',
  });
  assert.deepEqual(resolveLanguageFromPath('/Desi-Quoridor/', '?p=/odia&room=SB1234'), {
    lang: 'odia',
    redirectPath: '/Desi-Quoridor/odia',
    cleanSearch: '?room=SB1234',
  });
  assert.deepEqual(resolveLanguageFromPath('/Desi-Quoridor/', '?lang=or'), {
    lang: 'odia',
    redirectPath: '/Desi-Quoridor/odia',
    cleanSearch: '?lang=or',
  });

  assert.equal(buildLocalizedPath('/Desi-Quoridor/en', 'odia'), '/Desi-Quoridor/odia');
  assert.equal(buildLocalizedPath('/en', 'odia'), '/odia');
  assert.equal(
    buildRoomInviteUrl('SB1A2B', 'https://imsbg.github.io', '/Desi-Quoridor/'),
    'https://imsbg.github.io/Desi-Quoridor/en?room=SB1A2B'
  );
});

test('Netlify defaults directly to main game screen while GitHub Pages defaults to homescreen', async () => {
  const { isGitHubPagesEnvironment, shouldStartOnLandingHome } = await import('../i18n/router');

  // Netlify https://desiquoridor.netlify.app/ opens main game screen by default
  assert.equal(
    isGitHubPagesEnvironment({ hostname: 'desiquoridor.netlify.app', pathname: '/', baseUrl: '/' }),
    false
  );
  assert.equal(
    shouldStartOnLandingHome({ hostname: 'desiquoridor.netlify.app', pathname: '/en', baseUrl: '/' }),
    false
  );
  assert.equal(
    shouldStartOnLandingHome({ hostname: 'desiquoridor.netlify.app', pathname: '/odia', baseUrl: '/' }),
    false
  );

  // GitHub Pages https://imsbg.github.io/Desi-Quoridor/ opens homescreen with rules & Play button
  assert.equal(
    isGitHubPagesEnvironment({
      hostname: 'imsbg.github.io',
      pathname: '/Desi-Quoridor/',
      baseUrl: '/Desi-Quoridor/',
    }),
    true
  );
  assert.equal(
    shouldStartOnLandingHome({
      hostname: 'imsbg.github.io',
      pathname: '/Desi-Quoridor/',
      baseUrl: '/Desi-Quoridor/',
    }),
    true
  );
  assert.equal(
    shouldStartOnLandingHome({
      hostname: 'imsbg.github.io',
      pathname: '/Desi-Quoridor/odia',
      baseUrl: '/Desi-Quoridor/',
    }),
    true
  );
  // ?play=1 or ?room= bypasses homescreen even on GitHub Pages
  assert.equal(
    shouldStartOnLandingHome({
      hostname: 'imsbg.github.io',
      pathname: '/Desi-Quoridor/',
      search: '?play=1',
      baseUrl: '/Desi-Quoridor/',
    }),
    false
  );
  assert.equal(
    shouldStartOnLandingHome({
      hostname: 'imsbg.github.io',
      pathname: '/Desi-Quoridor/',
      search: '?room=SB1234',
      baseUrl: '/Desi-Quoridor/',
    }),
    false
  );
});


