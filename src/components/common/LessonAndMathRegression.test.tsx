import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ProgressProvider } from '../../context/ProgressContext';
import { CelebrationProvider } from './CelebrationContext';
import { LessonTemplate } from './LessonTemplate';
import { RichMathText } from '../math/RichMathText';
import { ProgressDashboard } from '../progress/ProgressDashboard';
import { mathToSpeechText } from '../../utils/speech';

describe('Lesson, Math Formatting, Speech, and Progress Regression Tests', () => {
  it('converts column vectors, fractions, and primes into spoken English', () => {
    const spoken = mathToSpeechText(
      "Translate A' by \\begin{pmatrix} -3 \\\\ 4 \\end{pmatrix} and check \\frac{6}{3}."
    );
    expect(spoken).toContain('A prime');
    expect(spoken).toContain('column vector negative 3, 4');
    expect(spoken).toContain('6 over 3');
  });

  it('renders column vectors and fractions in RichMathText without raw LaTeX leaks', () => {
    const { container } = render(
      <RichMathText text={'Move by vector (3, -4) and check $\\frac{6}{3} = 2$.'} />
    );
    const renderedHtml = Array.from(container.querySelectorAll('.katex-html'))
      .map(el => el.textContent)
      .join(' ');
    expect(container.querySelectorAll('.katex').length).toBeGreaterThanOrEqual(2);
    expect(renderedHtml).not.toContain('pmatrix');
    expect(renderedHtml).not.toContain('frac');
  });

  it('keeps worked example steps hidden initially and resets them when lessonId changes', () => {
    const props = {
      title: 'Test Lesson',
      subtitle: 'Subtitle',
      whatYouWillLearn: ['Goal 1'],
      conceptExplanation: 'Simple concept',
      guidedExample: {
        problemStatement: 'Solve example',
        steps: [
          { title: 'Step A', explanation: 'First hidden explanation' },
          { title: 'Step B', explanation: 'Second hidden explanation' },
        ],
      },
      onNavigate: vi.fn(),
    };

    const { rerender } = render(
      <ProgressProvider>
        <CelebrationProvider>
          <LessonTemplate lessonId="lesson-one" {...props} />
        </CelebrationProvider>
      </ProgressProvider>
    );

    // Step 1 starts hidden behind Reveal Step 1 button
    expect(screen.getByRole('button', { name: /Reveal Step 1/i })).toBeInTheDocument();
    expect(screen.queryByText('First hidden explanation')).toBeNull();

    // Reveal step 1
    fireEvent.click(screen.getByRole('button', { name: /Reveal Step 1/i }));
    expect(screen.getByText('First hidden explanation')).toBeInTheDocument();

    // Switch lessonId -> steps reset back to hidden
    rerender(
      <ProgressProvider>
        <CelebrationProvider>
          <LessonTemplate lessonId="lesson-two" {...props} />
        </CelebrationProvider>
      </ProgressProvider>
    );
    expect(screen.getByRole('button', { name: /Reveal Step 1/i })).toBeInTheDocument();
    expect(screen.queryByText('First hidden explanation')).toBeNull();
  });

  it('omits the App request checklist from My Progress while keeping Lesson checklist', () => {
    render(
      <ProgressProvider>
        <ProgressDashboard onNavigate={vi.fn()} />
      </ProgressProvider>
    );
    expect(screen.queryByText(/App request checklist/i)).toBeNull();
    expect(screen.getByText(/Lesson Checklist/i)).toBeInTheDocument();
  });
});
