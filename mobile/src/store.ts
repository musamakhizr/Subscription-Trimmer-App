import { loadSubscriptions } from './data/subscriptionRepository';
import { createStore } from './kit/data/createStore';

export const { DataProvider, useData } = createStore(loadSubscriptions);
