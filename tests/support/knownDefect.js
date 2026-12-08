// Helpers for tests that document known API defects.
//
// Unlike Playwright's test.fail(), only a failed *assertion* counts as "bug still
// present". Network errors, timeouts or fixture failures still fail the test, so
// they can never be mistaken for a known defect.

/** Test options: tags the test and shows the bug in the HTML report. */
export function defect(id, description) {
  return {
    tag: '@known-defect',
    annotation: { type: 'known-defect', description: `${id}: ${description}` },
  };
}

function isAssertionFailure(error) {
  return Boolean(error && typeof error === 'object' && 'matcherResult' in error);
}

/**
 * Runs `assertions` (which state the CORRECT behaviour).
 * - assertion fails  -> defect still exists, test passes (documented defect)
 * - assertion passes -> defect was fixed, test FAILS so the marker gets removed
 * - any other error  -> real failure, rethrown
 */
export async function expectKnownDefect(id, assertions) {
  try {
    await assertions();
  } catch (error) {
    if (isAssertionFailure(error)) {
      return;
    }
    throw error;
  }
  throw new Error(`${id} no longer reproduces: the API is fixed, remove the known-defect marker.`);
}
