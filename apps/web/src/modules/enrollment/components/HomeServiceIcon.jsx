import PropTypes from 'prop-types';

// Decorative artwork from the approved design; all labels remain live HTML.
export const HomeServiceIcon = ({ name }) => (
  <span className={`home-reference-art home-service-icon home-service-icon--${name}`} aria-hidden="true" />
);

HomeServiceIcon.propTypes = { name: PropTypes.string.isRequired };

export const StageArt = ({ stageId }) => (
  <span className={`stage-entry__art stage-entry__art--${stageId}`} aria-hidden="true" />
);

StageArt.propTypes = { stageId: PropTypes.string.isRequired };
