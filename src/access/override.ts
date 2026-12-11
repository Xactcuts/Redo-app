// Får nivå och demoposition väljas för hand? Bara i utvecklarbygget (__DEV__) och i testbygget
// (ALLOW_TIER_OVERRIDE i testBuild.ts). Ligger i en egen fil utan React, så att datafiler som
// demoPosition.ts kan använda den utan att dra in EntitlementContext.
import { ALLOW_TIER_OVERRIDE } from './testBuild';

export const canOverrideTier = () => __DEV__ || ALLOW_TIER_OVERRIDE;
