import { expect } from 'chai';
import { classifyTask, TaskComplexity } from '../classifier';

describe('Classifier Tests', () => {
    it('Should classify as Critical based on keywords', () => {
        expect(classifyTask('Need to optimize the performance optimization of the core engine.')).to.equal(TaskComplexity.Critical);
        expect(classifyTask('security audit required for auth module')).to.equal(TaskComplexity.Critical);
        expect(classifyTask('system design for microservices architecture')).to.equal(TaskComplexity.Critical);
    });

    it('Should classify as Complex based on keywords', () => {
        expect(classifyTask('debug a tricky issue in state management')).to.equal(TaskComplexity.Complex);
        expect(classifyTask('architectural decision for refactoring the UI')).to.equal(TaskComplexity.Complex);
    });

    it('Should classify as Routine based on keywords', () => {
        expect(classifyTask('implement new feature with api endpoint')).to.equal(TaskComplexity.Routine);
        expect(classifyTask('add unit test for component')).to.equal(TaskComplexity.Routine);
    });

    it('Should classify as Simple based on keywords', () => {
        expect(classifyTask('fix typo and boilerplate code')).to.equal(TaskComplexity.Simple);
        expect(classifyTask('simple format regex updates')).to.equal(TaskComplexity.Simple);
    });

    it('Should classify by length if no explicit keywords are found', () => {
        const shortText = 'hello world';
        expect(classifyTask(shortText)).to.equal(TaskComplexity.Simple);
        
        const longText = 'a'.repeat(600);
        expect(classifyTask(longText)).to.equal(TaskComplexity.Routine);
    });
});
