// @ts-nocheck: type-checked in its own project (kinetograph check), not in this repo
import { Composition, registerRoot } from '@kinetographdev/core';
import { Race, Runner } from './scenes/Race';

const Final = () => (
  <Race distance="1 metre">
    <Runner name="Bamboo" pace="91 cm/day" />
    <Runner name="Hair" pace="15 cm/year" />
    <Runner name="Continent" pace="2.5 cm/year" />
    <Runner name="Stalactite" pace="0.1 mm/year" />
  </Race>
);

registerRoot(() => <Composition id="Final" component={Final} durationInFrames={366} fps={30} width={1920} height={1080} />);
