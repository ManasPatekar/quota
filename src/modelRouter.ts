import { TaskComplexity } from './classifier';
import { QuotaData } from './apiClient';

export interface ModelRecommendation {
    modelName: string;
    reason: string;
}

export const MODELS = [
    'Gemini 3 Flash (Low)',
    'Gemini 3 Pro (Low)',
    'Claude Sonnet 4.5 (High)',
    'Claude Opus 4.5 (Thinking)'
];

export function recommendModel(complexity: TaskComplexity, quota: QuotaData | null): ModelRecommendation {
    const remainingFraction = quota && quota.remainingFraction !== undefined ? quota.remainingFraction : 1;
    const isClaudeLow = remainingFraction < 0.2;

    switch (complexity) {
        case TaskComplexity.Simple:
            return { modelName: MODELS[0], reason: 'Task is simple; save credits.' };
        case TaskComplexity.Routine:
            if (remainingFraction < 0.1) {
                return { modelName: MODELS[0], reason: 'Credits critically low. Downgraded to Flash.' };
            }
            return { modelName: MODELS[1], reason: 'Task is routine; fits standard usage.' };
        case TaskComplexity.Complex:
            if (isClaudeLow) {
                return { modelName: MODELS[1], reason: 'Task is complex, but Claude credits are low. Downgraded to Gemini Pro.' };
            }
            return { modelName: MODELS[2], reason: 'Task is complex; requires capable model.' };
        case TaskComplexity.Critical:
            if (isClaudeLow) {
                return { modelName: MODELS[2], reason: 'Task is critical, but Claude credits are low. Downgraded to Sonnet.' };
            }
            return { modelName: MODELS[3], reason: 'Task is critical; requires best reasoning.' };
        default:
            return { modelName: MODELS[1], reason: 'Defaulting to standard model.' };
    }
}
