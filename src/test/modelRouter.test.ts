import { expect } from 'chai';
import { recommendModel, MODELS } from '../modelRouter';
import { TaskComplexity } from '../classifier';
import { QuotaData } from '../apiClient';

describe('Model Router Tests', () => {
    const fullQuota: QuotaData = { remainingFraction: 1.0, resetTime: '' };
    const lowClaudeQuota: QuotaData = { remainingFraction: 0.15, resetTime: '' };
    const criticalQuota: QuotaData = { remainingFraction: 0.05, resetTime: '' };

    it('Should recommend Gemini Flash for Simple tasks', () => {
        const result = recommendModel(TaskComplexity.Simple, fullQuota);
        expect(result.modelName).to.equal(MODELS[0]); // Flash
    });

    it('Should recommend Gemini Pro for Routine tasks', () => {
        const result = recommendModel(TaskComplexity.Routine, fullQuota);
        expect(result.modelName).to.equal(MODELS[1]); // Pro
    });

    it('Should recommend Claude Sonnet for Complex tasks', () => {
        const result = recommendModel(TaskComplexity.Complex, fullQuota);
        expect(result.modelName).to.equal(MODELS[2]); // Sonnet
    });

    it('Should recommend Claude Opus for Critical tasks', () => {
        const result = recommendModel(TaskComplexity.Critical, fullQuota);
        expect(result.modelName).to.equal(MODELS[3]); // Opus
    });

    it('Should downgrade Complex task when Claude logic is low', () => {
        const result = recommendModel(TaskComplexity.Complex, lowClaudeQuota);
        expect(result.modelName).to.equal(MODELS[1]); // Pro
        expect(result.reason).to.include('Downgraded to Gemini Pro');
    });

    it('Should downgrade Critical task when Claude logic is low', () => {
        const result = recommendModel(TaskComplexity.Critical, lowClaudeQuota);
        expect(result.modelName).to.equal(MODELS[2]); // Sonnet
        expect(result.reason).to.include('Downgraded to Sonnet');
    });

    it('Should downgrade Routine task when overall quota is critically low', () => {
        const result = recommendModel(TaskComplexity.Routine, criticalQuota);
        expect(result.modelName).to.equal(MODELS[0]); // Flash
        expect(result.reason).to.include('Downgraded to Flash');
    });
});
