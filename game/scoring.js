// Points. Tricks join a chain (a combo); standing or walking banks it; a crash throws it away.
(function () {
  STK.createScore = function () { return { banked: 0, chain: [] }; };

  // A chain is worth all its tricks added up, times how many tricks are in it (up to chainCap).
  STK.chainValue = function (chain, tuning) {
    var sum = 0;
    chain.forEach(function (trick) { sum += tuning.points[trick] || 0; });
    return sum * Math.min(chain.length, tuning.chainCap);
  };

  STK.applyEvents = function (score, events, tuning) {
    events.forEach(function (e) {
      if (e.type === 'trick') score.chain.push(e.trick);
      else if (e.type === 'grounded') { score.banked += STK.chainValue(score.chain, tuning); score.chain = []; }
      else if (e.type === 'crash') score.chain = [];
    });
  };
})();
