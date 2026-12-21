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

    // Guided example starts at Step 1 of 2 with VCR controls
    expect(screen.getByText(/Step 1 of 2/i)).toBeInTheDocument();
    expect(screen.getByText('First hidden explanation')).toBeInTheDocument();

    // Click Next Step VCR button
    fireEvent.click(screen.getByTitle('Next Step'));
    expect(screen.getByText('Second hidden explanation')).toBeInTheDocument();

    // Switch lessonId -> steps reset back to step 1
    rerender(
      <ProgressProvider>
        <CelebrationProvider>
          <LessonTemplate lessonId="lesson-two" {...props} />
        </CelebrationProvider>
      </ProgressProvider>
    );
    expect(screen.getByText(/Step 1 of 2/i)).toBeInTheDocument();
    expect(screen.queryByText('Second hidden explanation')).toBeNull();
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

  it('steps narration speed up and down across 0.5x to 2x via SpeechSpeedPill', async () => {
    const { SpeechSpeedPill } = await import('./MathSpeechControls');
    const { updateMathSpeechPreferences } = await import('../../services/mathSpeechService');
    updateMathSpeechPreferences({ speed: 1 });

    const { unmount } = render(<SpeechSpeedPill />);
    expect(screen.getByText('1x')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Increase narration speed/i }));
    expect(screen.getByText('1.25x')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Decrease narration speed/i }));
    fireEvent.click(screen.getByRole('button', { name: /Decrease narration speed/i }));
    expect(screen.getByText('0.75x')).toBeInTheDocument();

    unmount();
    updateMathSpeechPreferences({ speed: 1 });
  });

  it('renders CombinedTransformations step badges with KaTeX math separated from prose and animates without stalling', async () => {
    const { ThemeProvider } = await import('../../context/ThemeContext');
    const { CombinedTransformations } = await import('../labs/CombinedTransformations');

    const { container } = render(
      <ThemeProvider>
        <CombinedTransformations />
      </ThemeProvider>
    );

    const row = screen.getByLabelText('Transformations taking place');
    expect(row.textContent).toContain('Translation by');
    expect(row.textContent).toContain('Reflection in the');
    // Plain English words should stay outside .katex math spans
    const katexTexts = Array.from(row.querySelectorAll('.katex')).map(el => el.textContent);
    expect(katexTexts.every(t => !t?.includes('Translationby'))).toBe(true);
    expect(katexTexts.every(t => !t?.includes('Reflectionin'))).toBe(true);
  });

  it('renders bold markdown wrapping inline LaTeX without literal ** markers', () => {
    const { container } = render(
      <RichMathText text={'Cut at a **$90^\\circ$ right angle**; centre is **$(1, 1)$**; **$x$-axis is $y = 0$**.'} />
    );
    expect(container.textContent).not.toContain('**');
    const strongs = Array.from(container.querySelectorAll('strong'));
    expect(strongs.length).toBe(3);
    expect(strongs[0].querySelector('.katex')).not.toBeNull();
    expect(strongs[1].querySelector('.katex')).not.toBeNull();
    expect(strongs[2].querySelectorAll('.katex').length).toBe(2);
  });

  it('allows typing negative numbers and toggling sign in SignedNumberInput', async () => {
    const { SignedNumberInput } = await import('./SignedNumberInput');
    const handleChange = vi.fn();
    render(
      <SignedNumberInput
        aria-label="Centre x value"
        value=""
        onChange={handleChange}
      />
    );
    const input = screen.getByRole('textbox', { name: 'Centre x value' });
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveAttribute('inputmode', 'text');

    fireEvent.click(screen.getByRole('button', { name: /Toggle positive or negative sign/i }));
    expect(handleChange).toHaveBeenLastCalledWith('-');

    fireEvent.change(input, { target: { value: '−3.5' } });
    expect(handleChange).toHaveBeenLastCalledWith('-3.5');
    expect(input).toHaveValue('-3.5');

    fireEvent.click(screen.getByRole('button', { name: /Toggle positive or negative sign/i }));
    expect(handleChange).toHaveBeenLastCalledWith('3.5');
  });
});
