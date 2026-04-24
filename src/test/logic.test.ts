import { expect } from 'chai';
import { decomposeTask } from '../decomposer';
import { estimateCredits } from '../estimator';
import { MODELS } from '../modelRouter';

describe('Decomposer & Estimator Tests', () => {
    it('Should decompose numbered list', () => {
        const text = '1. Set up db\n2. Create users\n3. Add auth';
        const steps = decomposeTask(text);
        expect(steps).to.have.lengthOf(3);
        expect(steps[0].description).to.equal('Set up db');
        expect(steps[2].description).to.equal('Add auth');
    });

    it('Should decompose sentences if no formatting is found', () => {
        const text = 'Initialize the project. Add styling framework. Deploy to staging.';
        const steps = decomposeTask(text);
        expect(steps).to.have.lengthOf(3);
        expect(steps[1].description).to.equal('Add styling framework.');
    });

    it('Should calculate higher credits for Opus model', () => {
        const text = 'a'.repeat(400); // 100 estimated tokens
        const flashEst = estimateCredits(text, MODELS[0]); // Multiplier 1
        const opusEst = estimateCredits(text, MODELS[3]);  // Multiplier 10
        
        // Base is 10. Flash = 10 + (100 * 1 * 0.01) = 11
        // Opus = 10 + (100 * 10 * 0.01) = 20
        expect(opusEst.estimatedCredits).to.be.greaterThan(flashEst.estimatedCredits);
    });
});
