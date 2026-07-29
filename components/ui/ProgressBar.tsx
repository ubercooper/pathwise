'use client';

/**
 * ProgressBar component.
 * Requirements: 6.3, 6.4
 *
 * Displays "Question N of 10" label and a fill bar in success (#34D399) colour.
 * At question 5, plays a one-cycle amber (#F97316) pulse then returns to success.
 */

import { motion, useAnimation } from 'framer-motion';
import { useEffect } from 'react';

interface ProgressBarProps {
  current: number; // 1–10
  total: number;
}

const SUCCESS = '#34D399';
const AMBER = '#F97316';

export default function ProgressBar({ current, total }: ProgressBarProps) {
  const fillPercent = (current / total) * 100;
  const controls = useAnimation();

  useEffect(() => {
    if (current === 5) {
      // Animate width to new position AND pulse amber colour in parallel
      controls.start({
        width: `${fillPercent}%`,
        backgroundColor: [SUCCESS, AMBER, SUCCESS],
        transition: {
          width: { duration: 0.4, ease: 'easeOut' },
          backgroundColor: { duration: 0.7, ease: 'easeInOut', times: [0, 0.5, 1] },
        },
      });
    } else {
      controls.start({
        width: `${fillPercent}%`,
        backgroundColor: SUCCESS,
        transition: { duration: 0.4, ease: 'easeOut' },
      });
    }
  }, [current, fillPercent, controls]);

  return (
    <div
      className="w-full space-y-2"
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={1}
      aria-valuemax={total}
    >
      {/* Label — "Question N of 10" */}
      <p
        data-testid="progress-label"
        className="text-text-secondary text-sm font-medium"
      >
        Question {current} of {total}
      </p>

      {/* Track */}
      <div className="w-full h-2.5 bg-indigo-surface rounded-full overflow-hidden">
        <motion.div
          data-testid="progress-fill"
          className="h-full rounded-full"
          initial={{ width: 0, backgroundColor: SUCCESS }}
          animate={controls}
        />
      </div>
    </div>
  );
}
