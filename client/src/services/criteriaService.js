import api from './api';

export const getCriteria = async () => (await api.get('/criteria')).data.data;
