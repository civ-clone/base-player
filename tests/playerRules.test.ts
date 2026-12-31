import { describe, it } from 'mocha';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Action from '@civ-clone/core-player/Rules/Action';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Client from '@civ-clone/core-client/Client';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import EndTurn from '@civ-clone/base-player-action-end-turn/EndTurn';
import { Game } from '@civ-clone/core-game';
import Lost from '@civ-clone/core-city/Rules/Lost';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import Player from '@civ-clone/core-player/Player';
import { expect } from 'chai';
import playerAction from '../lib/rules/playerAction';
import playerRules from '../lib/playerRules';
import playerTurnEvents from '../lib/playerEvents';

const setUp = () => {
    const game = new Game(),
      told: [string, unknown[]][] = [],
      addPlayer = (ClientType: typeof Client | typeof AIClient): Player => {
        const player = new Player(game.rules);

        game.players.register(player);
        game.clients.register(new (ClientType as typeof Client)(player));

        return player;
      };

    game.rules.register(...playerRules('a-game', game));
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
  it('should hear of a turn’s end ahead of its start', (): void => {
    expect(playerTurnEvents(new Game()).map(([event]) => event)).to.eql([
      'player:turn-end',
      'player:turn-start',
    ]);
  });
});
