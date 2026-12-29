import api from './api';

export const getDestinations = async () => (await api.get('/destinations')).data.data;
export const getDestinationById = async id => (await api.get(`/destinations/${id}`)).data.data;
