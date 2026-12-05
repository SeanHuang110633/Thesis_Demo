import type { Scenario, Version } from '../types/scenario';
import v1 from '../mock/story-v1.json';
import v2 from '../mock/story-v2.json';
import v3 from '../mock/story-v3.json';
export const scenarios = [v1, v2, v3] as Scenario[];
export const scenario = (version: Version) => scenarios[version - 1];
