import { STAGES } from './constants.js';

// Display-only outlines on the two 716 × 444 demo maps. Never use them to assign a school.
export const demoAreas = {
  'demo-chaoyang': {
    center: [120.467, 32.533],
    points: [[125,166],[235,109],[261,161],[354,109],[398,186],[479,138],[524,180],[567,233],[531,259],[517,243],[454,276],[432,241],[334,295],[268,334],[246,299],[211,309],[165,232],[148,206]],
  },
  'demo-qinghe': {
    center: [120.447, 32.547],
    points: [[285,105],[502,88],[535,141],[463,189],[500,249],[479,271],[509,360],[425,364],[403,310],[357,334],[313,274],[278,290],[266,208]],
  },
};

export const matchedRegion = (schools) => {
  const id = schools[0]?.districtIds?.[0];
  return id && schools.every(({ districtIds }) => districtIds?.length === 1 && districtIds[0] === id) ? id : '';
};

const rank = (school) => STAGES.findIndex(({ id }) => id === school.stage);
export const orderSchools = (schools) => [...schools].sort((a, b) => rank(a) - rank(b));
