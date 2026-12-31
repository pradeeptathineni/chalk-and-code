// A chain of three: something that supplies energy, something that turns it into electricity, and something that uses it.
// No drawing in here. Everything is in joules each second, which is watts.

function chainModel() {
  // What each source gives each second at full strength, and the form it comes in
  const sources = {
    sun: { form: "light", watts: 1000 },
    river: { form: "moving water", watts: 600 },
    rider: { form: "turning pedals", watts: 150 },
  };

  // Each converter takes one form and turns a share of it into electricity. The rest becomes heat
  const converters = {
    panel: { takes: "light", share: 0.2 },
    turbine: { takes: "moving water", share: 0.8 },
    dynamo: { takes: "turning pedals", share: 0.6 },
  };

  // Each user turns a share of the electricity into what it is for. The rest becomes heat
  const users = {
    led: { makes: "light", share: 0.4 },
    bulb: { makes: "light", share: 0.05 },
    fan: { makes: "moving air", share: 0.6 },
    heater: { makes: "heat", share: 1 },
    speaker: { makes: "sound", share: 0.02 },
  };

  // Follow one second of energy down the chain. `strength` runs from 0 to 1.
  // A converter that can't take the source's form passes nothing on, and the supply goes by unused
  function flow(source, converter, user, strength = 1) {
    const supplied = sources[source].watts * strength;
    const fits = converters[converter].takes === sources[source].form;
    const electric = fits ? supplied * converters[converter].share : 0;
    const useful = electric * users[user].share;
    return {
      supplied,
      fits,
      electric,
      useful,
      heatAtConverter: fits ? supplied - electric : 0,
      heatAtUser: electric - useful,
      unused: fits ? 0 : supplied,
      share: supplied > 0 ? useful / supplied : 0,
    };
  }

  return { sources, converters, users, flow };
}

globalThis.ChainModel = chainModel();
