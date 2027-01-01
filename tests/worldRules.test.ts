import Built from '@civ-clone/core-world/Rules/Built';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Leader from '@civ-clone/core-civilization/Leader';
import PickStartTile from '@civ-clone/core-world-generator/Rules/PickStartTile';
import Player from '@civ-clone/core-player/Player';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import VisibilityChanged from '@civ-clone/core-player-world/Rules/Player/VisibilityChanged';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import { generateWorld } from '@civ-clone/core-world/tests/lib/buildWorld';
import worldRules from '../lib/worldRules';

class Settled extends Civilization {}
class Settler extends Leader {
  static civilization(): typeof Civilization {
    return Settled;
  }
}

describe('worldRules', (): void => {
  const begin = async (
    seated?: (world: World, players: Player[]) => void,
    startTiles = true
  ) => {
    const game = new Game(),
      world = await generateWorld(undefined, new Game().rules),
      player = new Player(game.rules),
      events: string[] = [],
      reported: unknown[] = [],
      { error } = console;

    game.players.register(player);
    game.clients.register(new Client(player, () => 0));
    game.civilizations.register(Settled);
    game.leaders.register(Settler);
    game.rules.register(
      new Spawn(
        new Effect((): void => {
          events.push('spawned');
        })
      ),
      ...worldRules('test', game, {
        seated: (world, players) => {
          events.push('seated');
          seated?.(world, players);
        },
      })
    );

    if (startTiles) {
      game.rules.register(
        new PickStartTile(new Effect((world: World) => world.get(0, 0)))
      );
    }

    console.error = (...args: unknown[]): void => {
      reported.push(args[0]);
    };

    try {
      await new Promise<void>((resolve): void => {
        ['world:built', 'game:start'].forEach((event) =>
          game.engine.on(event, (): void => {
            events.push(event);

            if (event === 'game:start') {
              resolve();
            }
          })
        );
        game.rules.process(Built, world);
      });
    } finally {
      console.error = error;
    }

    return { events, game, player, reported, world };
  };

  it('should seat everybody in a view of the world of their own, and start the game', async (): Promise<void> => {
    let given: unknown[] = [];

    let seen = 0;

    const { events, game, player, reported, world } = await begin(
      (...args): void => {
        given = args;
      }
    );

    game.rules.register(
      new VisibilityChanged(
        new Effect((): void => {
          seen++;
        })
      )
    );
    expect(events).eql(['world:built', 'spawned', 'seated', 'game:start']);
    expect(given[0] === world).true;
    expect((given[1] as Player[])[0] === player).true;
    expect(player.civilization()).instanceOf(Settled);
    expect(game.playerWorlds.getByPlayer(player).player() === player).true;
    expect(reported).eql([]);

    // Told to this game's own rules.
    game.playerWorlds.getByPlayer(player).register(world.get(1, 1));
    expect(seen).greaterThan(0);
  });

  it('should start the game whatever happens, and say what did', async (): Promise<void> => {
    const failed = await begin((): void => {
        throw new Error('no');
      }),
      unseated = await begin(undefined, false);

    expect(failed.events.slice(-2)).eql(['seated', 'game:start']);
    expect(unseated.events).eql(['world:built', 'game:start']);
    expect([failed.reported.length, unseated.reported.length]).eql([1, 1]);
  });
});
