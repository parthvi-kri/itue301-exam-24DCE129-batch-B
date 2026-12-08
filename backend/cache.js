import NodeCache from 'node-cache';

export const DOCTORS_KEY = 'doctors:all';
export default new NodeCache({ stdTTL: 60 }); // entries expire after 60 seconds
