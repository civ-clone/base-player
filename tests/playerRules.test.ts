import { describe, it } from 'mocha';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Action from '@civ-clone/core-player/Rules/Action';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import EndTurn from '@civ-clone/base-player-action-end-turn/EndTurn';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import { Game } from '@civ-clone/core-game';
import Lost from '@civ-clone/core-city/Rules/Lost';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import Player from '@civ-clone/core-player/Player';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import TurnEnd from '@civ-clone/core-player/Rules/TurnEnd';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import playerAction from '../lib/rules/playerAction';
import playerRules from '../lib/playerRules';
import playerTurnEvents from '../lib/playerEvents';

const setUp = (options: Parameters<typeof playerRules>[2] = {}) => {
    const game = new Game(),
      told: [string, unknown[]][] = [],
      addPlayer = (ClientType: typeof Client | typeof AIClient): Player => {
        const player = new Player(game.rules);

        game.players.register(player);
        game.clients.register(new (ClientType as typeof Client)(player));

        return player;
      };

    game.rules.register(...playerRules('a-game', game, options));
    game.engine.on('player:defeated', (...args: unknown[]) =>
      told.push(['player:defeated', args])
    );

    return {
      addPlayer,
      computer: addPlayer(AIClient),
      game,
      human: addPlayer(Client),
      told,
    };
  },
  // Of its class, as the registries ask, and no more than what it's given.
  standIn = (Type: any, methods: object): any =>
    Object.create(
      Type.prototype,
      Object.getOwnPropertyDescriptors({ id: () => 'stand-in', ...methods })
    ),
  cityOf = (player: Player): any => ({ player: () => player });

describe('playerRules', (): void => {
  it('should name each rule for the rule set, in the order they have always been in', (): void => {
    expect(playerRules('a-game', new Game()).map((rule) => rule.id())).to.eql([
      'a-game:city/lost/defeat-when-last-city',
      'a-game:player/action/end-turn',
      'a-game:player/added/emit',
      'a-game:player/defeated/remove-current-player',
      'a-game:player/defeated/unregister',
      'a-game:player/defeated/destroy-units',
      'a-game:player/defeated/emit',
      'a-game:player/turn-start/process-city-yields',
      'a-game:player/turn-start/reset-units',
      'a-game:player/visibility-changed/emit',
      'a-game:tile-improvement/built/update-player-tiles',
      'a-game:tile-improvement/pillaged/update-player-tiles',
      'a-game:tile-improvement/removed/update-player-tiles',
      'a-game:unit/destroyed/defeat-when-no-cities',
      'a-game:unit/visibility/reveal-tile',
    ]);
  });

  it('should put a computer player out of the game once, with its last city, and by whoever took it', (): void => {
    const { computer, game, human, told } = setUp();

    game.currentPlayers.register(computer);
    game.rules.process(Lost, cityOf(computer), computer, human);
    game.rules.process(Lost, cityOf(computer), computer, human);

    expect(game.players.includes(computer)).to.equal(false);
    expect(game.currentPlayers.includes(computer)).to.equal(false);
    expect(told.length).to.equal(1);
    expect(told[0][1][0] === computer).to.equal(true);
    expect(told[0][1][1] === human).to.equal(true);
  });

  it('should go by the rule set’s own answer to who’s out, of whatever is lost', (): void => {
    const asked: unknown[] = [];
    let out = false;

    const { computer, game, human } = setUp({
        isOut: (player, leaving) => {
          asked.push(leaving);

          return player === computer && out;
        },
      }),
      city = cityOf(computer),
      unit: any = { player: () => computer, destroyed: () => true };

    game.rules.process(Lost, city, computer, human);
    game.rules.process(Destroyed, unit, human);
    expect(game.players.includes(computer)).to.equal(true);

    out = true;
    game.rules.process(Destroyed, unit, human);
    expect(game.players.includes(computer)).to.equal(false);
    expect(asked[0] === city && asked[1] === unit).to.equal(true);
  });

  it('should leave the barbarians in it, whatever they lose', (): void => {
    const { computer, game, human } = setUp();

    (computer as any).civilization = () => new Barbarian();
    game.rules.process(Lost, cityOf(computer), computer, human);
    game.rules.process(
      Destroyed,
      { player: () => computer, destroyed: () => true } as any,
      human
    );
    expect(game.players.includes(computer)).to.equal(true);
  });

  it('should run the ends of turns last, and the cities ahead of the units', (): void => {
    const priorities = playerRules('a-game', new Game()).map((rule) =>
      rule.priority().value()
    );

    expect(priorities).to.eql([
      2000, 9001, 2000, 2000, 2000, 2000, 2000, 1000, 2000, 2000, 2000, 2000,
      2000, 2000, 2000,
    ]);
  });

  it('should put a player with no city out with the last unit that could found one, and take what they have left', (): void => {
    const { computer, game, human } = setUp(),
      unitOf = (founds: boolean): any => {
        const unit: any = standIn(Unit, {
          destroy: (): void => {
            game.units.unregister(unit);
          },
          destroyed: () => false,
          hasTrait: (Trait: unknown) => founds && Trait === FoundsCities,
          player: () => computer,
        });

        game.units.register(unit);

        return unit;
      },
      [settlers, others, warrior] = [unitOf(true), unitOf(true), unitOf(false)];

    game.rules.process(Destroyed, settlers, human);
    expect(game.players.includes(computer)).to.equal(true);

    others.destroy();
    game.rules.process(Destroyed, settlers, human);
    expect(game.players.includes(computer)).to.equal(false);
    expect(game.units.includes(warrior)).to.equal(false);
  });

  it('should give each unit its moves, and each city its food, production and trade in turn, as the player’s turn starts', (): void => {
    const { computer, game } = setUp(),
      done: string[] = [],
      unit = standIn(Unit, {
        active: () => true,
        busy: () => null,
        moves: () => ({ set: () => done.push('moves') }),
        movement: () => ({ value: () => 1 }),
        player: () => computer,
        setActive: (): void => {},
        setWaiting: (): void => {},
      }),
      city = standIn(City, {
        destroyed: () => false,
        player: () => computer,
        yields: () => [new Food(1), new Production(1), new Trade(1)],
      });

    game.units.register(unit);
    game.cities.register(city);
    game.rules.register(
      new ProcessYield(
        new Effect((cityYield: Yield) => {
          done.push(cityYield.constructor.name);
        })
      )
    );
    game.rules.process(TurnStart, computer);

    expect(done).to.eql(['Food', 'Production', 'Trade', 'moves']);
  });

  it('should offer the end of the turn only once nothing else has to be done', (): void => {
    const { game, human } = setUp(),
      ends = (): boolean =>
        human.actions().some((action) => action instanceof EndTurn);

    expect(ends()).to.equal(true);

    const chore = new Action(
      new Effect((player: Player) => new MandatoryPlayerAction(player, null))
    );

    game.rules.register(chore);
    expect(ends()).to.equal(false);
    game.rules.unregister(chore);
    expect(ends()).to.equal(true);
  });

  it('should keep one game’s end of turn apart from another’s', (): void => {
    const [one, other] = [setUp(), setUp()];

    one.game.rules
      .get(Action)
      .forEach((rule) => rule.id() !== null && rule.disable());
    expect(one.human.actions().length).to.equal(0);
    expect(other.human.actions().length).to.equal(1);
  });
});

describe('playerAction', (): void => {
  it('should give the one rule each time it is asked for a rule set’s', (): void => {
    const getRules = playerAction('a-game');

    expect(getRules()[0] === getRules()[0]).to.equal(true);
    expect(getRules()[0] === playerAction('a-game')()[0]).to.equal(false);
  });
});

describe('playerTurnEvents', (): void => {
  it('should run a player’s rules as their turn starts and ends, for the game they are of', (): void => {
    const { computer, game } = setUp(),
      done: string[] = [];

    game.rules.register(
      new TurnStart(new Effect(() => done.push('start'))),
      new TurnEnd(new Effect(() => done.push('end')))
    );
    playerTurnEvents(game).forEach(([event, handler]) =>
      game.engine.on(event, handler)
    );

    game.engine.emit('player:turn-start', computer);
    expect(done).to.include('start');
    game.engine.emit('player:turn-end', computer);
    expect(done[done.length - 1]).to.equal('end');
  });
});
