import api from '../../../shared/api/api';
export const askAdvisor = (input, signal) =>
  api.post('/policy-match/advisor', input, {signal, timeout:18000, networkOnly:true});
export const matchingService={create:(subjectType)=>api.post('/policy-match/matches',{subjectType}),list:(subjectType)=>api.get('/policy-match/matches',{params:{subjectType}}),get:(id)=>api.get('/policy-match/matches/'+id)};
