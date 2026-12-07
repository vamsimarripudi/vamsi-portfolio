import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { SURVEY_QUESTIONS } from '../shared/ev-survey.mjs';
import { SURVEY_DISPLAY_QUESTIONS } from '../src/ev-survey-journey.mjs';
import { surveyTitle } from '../src/ev-survey-copy.mjs';

const browser = await chromium.launch({ headless: true });
try {
  for (const profile of [
    { name: 'desktop', options: { viewport: { width: 1366, height: 850 } } },
    { name: 'tablet', options: { viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true } },
    { name: 'mobile', options: devices['iPhone 13'] },
    { name: 'mobile-small', options: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  ]) {
    const context = await browser.newContext(profile.options);
    const page = await context.newPage();
    const errors = [];
    const phone = profile.name.startsWith('mobile');
    page.on('pageerror', err => errors.push(err.message));
    await page.goto('http://127.0.0.1:4173/ev-survey', { waitUntil: 'networkidle' });
    const securityCard = page.getByRole('dialog', { name: /Your data. Your choice./i });
    await securityCard.waitFor();
    await page.getByText('Encrypted in transit', { exact: true }).waitFor();
    await page.getByText('Private research responses', { exact: true }).waitFor();
    assert.equal(await securityCard.getByRole('link', { name: 'Read privacy notice' }).getAttribute('href'), '/privacy');
    assert.equal(await securityCard.getByRole('link', { name: /Verify the website/ }).getAttribute('href'), '/');
    const bounds = await securityCard.evaluate(element => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: innerWidth, height: innerHeight };
    });
    assert.ok(bounds.left >= -1 && bounds.right <= bounds.width + 1, profile.name + ' trust dialog must fit viewport width');
    assert.ok(bounds.top >= -1 && bounds.bottom <= bounds.height + 1, profile.name + ' trust dialog must fit viewport height');
    await page.screenshot({ path: '/tmp/track-ev-survey-'+profile.name+'-security.png', fullPage: true });
    await securityCard.getByRole('button', { name: 'Continue to survey' }).click();
    await securityCard.waitFor({ state: 'hidden' });
    // Showing the card once per tab avoids repeatedly interrupting the interview.
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.getByRole('dialog').count(), 0, 'Dismissed trust card should stay dismissed within this tab');
    await page.getByRole('button', { name: 'Security & privacy' }).click();
    await securityCard.waitFor();
    await page.keyboard.press('Escape');
    await securityCard.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('.evs-consent input[type="checkbox"]').isChecked(), false,
      'Viewing or dismissing security information does not grant survey consent');
    await page.locator('.evs-intro h1').waitFor();
    const firstViewport = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    assert.ok(firstViewport.scrollWidth <= firstViewport.width + 1, profile.name + ' intro must not overflow horizontally');
    await page.screenshot({ path: '/tmp/track-ev-survey-'+profile.name+'-intro.png', fullPage: true });

    await page.getByRole('button', { name: 'Start survey' }).click();
    await page.getByText('Consent required', { exact: true }).first().waitFor();
    await page.waitForFunction(() => {
      const toastElement = document.querySelector('[data-sileo-toast]');
      const survey = document.querySelector('.evs-page');
      if (!toastElement || !survey || toastElement.dataset.ready !== 'true') return false;
      const toastRect = toastElement.getBoundingClientRect();
      const pageRect = survey.getBoundingClientRect();
      return toastRect.left >= -1 && toastRect.right <= innerWidth + 1 && toastRect.top >= pageRect.top - 1;
    }, null, { timeout: 6000 });
    assert.equal(await page.locator('.evs-error:visible').count(), 0, 'Only Sileo is visible, not the old error panel');
    assert.equal(await page.locator('[data-sonner-toast]').count(), 0, 'Sonner is no longer mounted');
    await page.locator('.evs-sr-only').getByText('Please confirm').waitFor({ state: 'attached' });
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Start survey' }).click();
    await page.getByRole('heading', { name: surveyTitle(SURVEY_DISPLAY_QUESTIONS[0]) }).waitFor();
    if (profile.name === 'desktop') {
      await page.getByRole('button', { name: 'Discard draft' }).click();
      await page.getByText('Discard this draft?', { exact: true }).waitFor();
      await page.locator('[data-sileo-button]').waitFor({ state: 'attached' });
      assert.equal(await page.locator('.evs-error:visible').count(), 0, 'No duplicate inline error on discard');
      await page.locator('[data-sileo-button]').click();
      await page.getByText('Draft discarded', { exact: true }).waitFor();
      await page.getByRole('checkbox').check();
      await page.getByRole('button', { name: 'Start survey' }).click();
      await page.getByRole('heading', { name: surveyTitle(SURVEY_DISPLAY_QUESTIONS[0]) }).waitFor();
    }
    await page.getByRole('button', { name: 'Next question' }).click();
    await page.getByText('Answer required', { exact: true }).first().waitFor();
    await page.waitForFunction(() => {
      const toast = document.querySelector('[data-sileo-toast]');
      const description = document.querySelector('[data-sileo-description]');
      return toast?.dataset.ready === 'true' && description && getComputedStyle(description).opacity === '1';
    }, null, { timeout: 4500 });
    const toastContrast = await page.evaluate(() => {
      const toast = document.querySelector('[data-sileo-toast]');
      const description = document.querySelector('[data-sileo-description]');
      const viewport = document.querySelector('[data-sileo-viewport]');
      const progress = document.querySelector('.evs-progress');
      const workspace = document.querySelector('.evs-workspace');
      const d = description.getBoundingClientRect();
      const t = toast.getBoundingClientRect();
      const p = progress.getBoundingClientRect();
      const w = workspace.getBoundingClientRect();
      return {
        descriptionColor: getComputedStyle(description).color,
        descriptionFontSize: parseFloat(getComputedStyle(description).fontSize),
        toastRect: { left: t.left, right: t.right, top: t.top, bottom: t.bottom },
        progressTop: p.top,
        workspaceLeft: w.left,
        toastPosition: viewport.dataset.position,
        descriptionVisible: d.width > 0 && d.height > 0,
      };
    });
    assert.equal(toastContrast.descriptionColor, 'rgb(230, 245, 250)', profile.name + ' Sileo description must be readable on dark background');
    assert.ok(toastContrast.descriptionFontSize >= 13 && toastContrast.descriptionVisible, profile.name + ' Sileo description must be visible and legible');
    if (page.viewportSize().width > 980) {
      assert.equal(toastContrast.toastPosition, 'bottom-left', 'Desktop Sileo should not cover the form');
      assert.ok(toastContrast.toastRect.right < toastContrast.workspaceLeft - 5, profile.name + ' Sileo must remain outside the question panel');
    } else {
      assert.equal(toastContrast.toastPosition, 'top-center', 'Mobile/tablet Sileo should remain above the question');
      assert.ok(toastContrast.toastRect.bottom <= toastContrast.progressTop - 4, profile.name + ' Sileo must not cover the progress bar');
    }
    await page.locator('.evs-sr-only').getByText('This answer is required.').waitFor({ state: 'attached' });
    assert.equal(await page.locator('.evs-error:visible').count(), 0, profile.name + ' must not show a second error box');
    assert.equal(await page.locator('#evs-ev_model').getAttribute('aria-invalid'), 'true', 'Invalid field remains accessible');
    const layout = await page.evaluate(() => {
      const dock = document.querySelector('.evs-actions');
      const button = document.querySelector('.evs-actions .evs-primary');
      const choice = document.querySelector('.evs-choice');
      const field = document.querySelector('.evs-textfield');
      const control = choice || field;
      const intro = document.querySelector('.evs-intro');
      const workspace = document.querySelector('.evs-workspace');
      return {
        width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth,
        dock: getComputedStyle(dock).position, dockRect: dock.getBoundingClientRect().toJSON(),
        buttonHeight: button.getBoundingClientRect().height,
        controlHeight: control?.getBoundingClientRect().height ?? 0,
        controlFont: control ? parseFloat(getComputedStyle(control).fontSize) : 0,
        introWidth: intro.getBoundingClientRect().width,
        workspaceWidth: workspace.getBoundingClientRect().width,
        progressLabels: document.querySelectorAll('.evs-progress-top span').length,
        viewportHeight: window.innerHeight,
        workspaceRect: document.querySelector('.evs-workspace').getBoundingClientRect().toJSON(),
      };
    });
    assert.ok(layout.scrollWidth <= layout.width + 1, profile.name + ' question must not overflow horizontally');
    assert.ok(layout.buttonHeight >= 44, profile.name + ' primary button has touch target');
    assert.ok(layout.dockRect.top >= -1 && layout.dockRect.bottom <= layout.viewportHeight + 1,
      profile.name + ' navigation actions must remain visible in the viewport');
    if (!phone) {
      assert.ok(layout.dockRect.bottom <= layout.workspaceRect.bottom + 1,
        profile.name + ' navigation actions must stay inside the interview card');
    }
    if (phone) {
      assert.equal(layout.dock, 'fixed', profile.name + ' next action should remain visible');
      assert.equal(layout.progressLabels, 2, profile.name + ' should have just one compact progress header');
      assert.ok(layout.dockRect.left >= -1 && layout.dockRect.right <= layout.width + 1, profile.name + ' action dock fits viewport');
      assert.ok(layout.controlHeight >= 54 && layout.controlFont >= 16, profile.name + ' controls are readable and touch sized');
    } else {
      assert.equal(layout.progressLabels, 2, 'single progress header is used on desktop/tablet');
      if (layout.width > 980) assert.ok(layout.workspaceWidth >= layout.introWidth * 2.6, 'question panel is the dominant desktop region');
    }
    await page.screenshot({ path: '/tmp/track-ev-survey-'+profile.name+'-question.png', fullPage: true });

    const sequence = SURVEY_DISPLAY_QUESTIONS.filter(question => !(phone && question.id === 'participant_phone'));
    for (const [index, question] of sequence.entries()) {
      await page.getByRole('heading', { name: surveyTitle(question) }).waitFor();
      if (question.type === 'single' || question.type === 'multi') {
        if (phone) {
          const size = await page.locator('.evs-choice').first().evaluate(element => ({ height: element.getBoundingClientRect().height, fontSize: parseFloat(getComputedStyle(element).fontSize) }));
          assert.ok(size.height >= 60 && size.fontSize >= 16, profile.name + ' choice touch target and font size: ' + question.id);
        }
        await page.getByRole('button', { name: question.id === 'follow_up_permission' && phone ? question.options[1] : question.options[0], exact: true }).click();
      } else {
        const input = page.locator('#evs-' + question.id);
        await input.fill(question.id === 'city' ? 'Hyderabad' : question.id === 'ev_model' ? 'Tata Nexon EV' : question.id === 'participant_phone' ? '9876543210' : 'Sample interview answer for testing the form.');
        if (question.type === 'long') {
          const initialHeight = await input.evaluate(el => el.getBoundingClientRect().height);
          await input.fill('Detailed owner experience during a recent trip. '.repeat(22));
          const expandedHeight = await input.evaluate(el => el.getBoundingClientRect().height);
          assert.ok(expandedHeight > initialHeight + 8, profile.name + ' textarea should auto-grow with a longer answer');
          assert.ok(expandedHeight <= 241, profile.name + ' textarea should cap its height');
        }
      }
      const nextButtonPosition = await page.locator('.evs-actions .evs-primary').evaluate(el => {
        const bounds = el.getBoundingClientRect();
        return { top: bounds.top, bottom: bounds.bottom, viewportHeight: window.innerHeight };
      });
      assert.ok(nextButtonPosition.top >= -1 && nextButtonPosition.bottom <= nextButtonPosition.viewportHeight + 1,
        profile.name + ' Next/Review action must stay visible on question ' + question.id);
      if (question.id === 'ev_model' && profile.name === 'mobile-small') {
        await page.locator('#evs-ev_model').press('Enter');
      } else {
        await page.getByRole('button', { name: index === sequence.length - 1 ? 'Review answers' : 'Next question' }).click();
      }
    }
    await page.getByRole('heading', { name: 'Check your answers.' }).waitFor();
    if (phone) assert.equal(await page.locator('#evs-participant_phone').count(), 0, 'phone input must be skipped after opting out');
    // Vehicle questions come first; optional contact details are moved to the end.
    assert.equal(sequence[0].id, 'ev_model');
    assert.equal(sequence.at(-1).id, phone ? 'follow_up_permission' : 'participant_phone');
    await page.screenshot({ path: '/tmp/track-ev-survey-'+profile.name+'-review.png', fullPage: true });
    const submissions = [];
    let failOnce = profile.name === 'desktop';
    await page.route('**/api/ev-survey', route => {
      submissions.push(route.request().postDataJSON());
      if (failOnce) {
        failOnce = false;
        return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, message: 'Temporary network error' }) });
      }
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, referenceId: 'EV-2026-123456789A' }) });
    });
    await page.getByRole('button', { name: 'Send responses', exact: true }).click();
    if (profile.name === 'desktop') {
      await page.getByText('Could not send responses', { exact: true }).first().waitFor();
      assert.equal(await page.locator('.evs-error:visible').count(), 0, 'Failed submission shows only the Sileo toast');
      await page.getByRole('button', { name: 'Send responses', exact: true }).click();
    }
    await page.getByText('Response recorded', { exact: true }).first().waitFor();
    await page.getByText('EV-2026-123456789A').waitFor();
    assert.equal(submissions.length, profile.name === 'desktop' ? 2 : 1);
    assert.equal(submissions[0].consent, true);
    assert.equal(submissions[0].answers.ev_model, 'Tata Nexon EV');
    assert.equal(submissions[0].answers.follow_up_permission, phone ? 'No, do not contact me' : 'Yes, contact me once about this EV research');
    if (phone) assert.equal(submissions[0].answers.participant_phone, undefined);
    else assert.equal(submissions[0].answers.participant_phone, '9876543210');
    assert.equal(submissions[0].answers.primary_issue, SURVEY_QUESTIONS.find(q => q.id === 'primary_issue').options[0]);
    // Protected dashboard visual and record-detail acceptance with mocked owner session.
    await page.route('**/api/track/auth/session', route => route.fulfill({ status: 200, contentType: 'application/json',
      body: JSON.stringify({ ok: true, owner: 'connect@vamsimarripudi.me', expiresAt: '2026-10-25T22:00:00Z' }) }));
    await page.route('**/api/track/ev-surveys?*', route => route.fulfill({ status: 200, contentType: 'application/json',
      body: JSON.stringify({ ok: true, overview: { total: 1, unclear_estimates: 1, warranty_concerns: 0, charging_failures: 1, previously_paid: 0, willing_to_consider: 1 },
        distributions: { issues: [{ label: 'Reliable public charging', count: 1 }], prices: [{ label: '₹199', count: 1 }], interest: [{ label: 'Yes', count: 1 }] },
        weeks: [{ week: '2026-10-19', count: 1 }], matchCount: 1, page: 1,
        items: [{ reference_id: 'EV-2026-123456789A', created_at: '2026-10-25T06:00:00Z', answers: { ev_model: 'Tata Nexon EV', city: 'Hyderabad', primary_issue: 'Reliable public charging', pay_for_review: 'Yes', biggest_problem: 'A real charging failure on a trip' } }] }) }));
    await page.goto('http://127.0.0.1:4173/track/ev-surveys', { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: /EV owner interviews/ }).waitFor();
    await page.getByText('Reliable public charging').first().waitFor();
    await page.screenshot({ path: '/tmp/track-ev-survey-'+profile.name+'-dashboard.png', fullPage: true });
    await page.locator('.evst-record-head').click();
    await page.locator('.evst-answer-grid').waitFor();
    assert.equal(await page.locator('.evst-answer-grid').isVisible(), true);
    assert.deepEqual(errors, [], profile.name + ' browser errors');
    await context.close();
  }
  console.log('EV survey desktop and mobile: consent, all questions, review, submit and screenshots passed.');
} finally { await browser.close(); }
