import type { StepState } from './types'

export class StepGenerator {
    private steps: StepState[] = []

    addStep(step: StepState): void {
        step.stepNumber = this.steps.length
        this.steps.push(step)
    }

    getSteps(): StepState[] {
        return this.steps
    }

    getStepCount(): number {
        return this.steps.length
    }

    getLastStep(): StepState | undefined {
        return this.steps[this.steps.length - 1]
    }

    clear(): void {
        this.steps = []
    }
}
