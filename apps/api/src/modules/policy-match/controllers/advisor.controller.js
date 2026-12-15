const service = require('../services/advisor.service');
const response = require('../../../common/response');

exports.ask = async (req, res) => {
  const answer = await service.ask(req.validated);
  res.set('Cache-Control', 'no-store').json(response.success(answer));
};
