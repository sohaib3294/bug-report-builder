'use strict';

/* Bug Report Builder — form state -> developer-ready Markdown.
   Pure functions (buildMarkdown, validate) are kept separate from the DOM
   so the report format can be unit-tested without a browser. */

var REQUIRED = ['title', 'severity', 'priority', 'steps', 'expected', 'actual'];
var DRAFT_KEY = 'bug-report-builder-draft';

var SAMPLE = {
  title: 'Login accepts an invalid email format',
  severity: 'Major',
  priority: 'High',
  module: 'Authentication',
  build: 'v1.4.2 (staging)',
  device: 'Pixel 8, Android 15',
  browser: 'Chrome 131',
  preconditions: 'User is logged out and on the login page.',
  steps: 'Open the login page\nEnter "not-an-email" in the email field\nEnter any password and tap Login',
  expected: 'A validation error: "Enter a valid email address". The form is not submitted.',
  actual: 'The form submits and shows a generic "Something went wrong" server error.',
  notes: 'Reproduces 5/5 times. Related test case: TC-LOGIN-07.'
};

function clean(value) {
  return (value || '').trim();
}

function numberedSteps(raw) {
  return clean(raw)
    .split('\n')
    .map(function (line) { return line.trim().replace(/^\d+[.)]\s*/, ''); })
    .filter(Boolean)
    .map(function (line, i) { return (i + 1) + '. ' + line; })
    .join('\n');
}

function validate(data) {
  var missing = REQUIRED.filter(function (field) { return !clean(data[field]); });
  return missing;
}

function buildMarkdown(data) {
  var lines = [];
  lines.push('# Bug: ' + (clean(data.title) || 'Untitled bug'));
  lines.push('');
  lines.push('| Field | Value |');
  lines.push('| --- | --- |');
  lines.push('| Severity | ' + (clean(data.severity) || '—') + ' |');
  lines.push('| Priority | ' + (clean(data.priority) || '—') + ' |');
  if (clean(data.module)) lines.push('| Module | ' + clean(data.module) + ' |');
  if (clean(data.build)) lines.push('| Build / Version | ' + clean(data.build) + ' |');
  if (clean(data.device)) lines.push('| Device | ' + clean(data.device) + ' |');
  if (clean(data.browser)) lines.push('| Browser | ' + clean(data.browser) + ' |');
  lines.push('');
  if (clean(data.preconditions)) {
    lines.push('## Preconditions');
    lines.push(clean(data.preconditions));
    lines.push('');
  }
  lines.push('## Steps to Reproduce');
  lines.push(numberedSteps(data.steps) || '—');
  lines.push('');
  lines.push('## Expected Result');
  lines.push(clean(data.expected) || '—');
  lines.push('');
  lines.push('## Actual Result');
  lines.push(clean(data.actual) || '—');
  if (clean(data.notes)) {
    lines.push('');
    lines.push('## Additional Notes');
    lines.push(clean(data.notes));
  }
  lines.push('');
  return lines.join('\n');
}

function slugify(text) {
  return clean(text).toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').slice(0, 60) || 'bug-report';
}

/* ---- DOM wiring (browser only) ---- */
if (typeof document !== 'undefined') {
  var form = document.getElementById('bug-form');
  var output = document.getElementById('preview-output');
  var errorBox = document.getElementById('form-error');
  var status = document.getElementById('status');
  var FIELDS = ['title', 'severity', 'priority', 'module', 'build', 'device',
    'browser', 'preconditions', 'steps', 'expected', 'actual', 'notes'];

  function readForm() {
    var data = {};
    FIELDS.forEach(function (name) { data[name] = form.elements[name].value; });
    return data;
  }

  function writeForm(data) {
    FIELDS.forEach(function (name) {
      if (data[name] !== undefined) form.elements[name].value = data[name];
    });
  }

  function render() {
    var data = readForm();
    output.textContent = buildMarkdown(data);
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch (e) { /* private mode */ }
  }

  function guardComplete(action) {
    var missing = validate(readForm());
    if (missing.length) {
      errorBox.hidden = false;
      errorBox.textContent = 'Please fill the required fields first: ' +
        missing.join(', ') + '.';
      form.elements[missing[0]].focus();
      return false;
    }
    errorBox.hidden = true;
    return action();
  }

  form.addEventListener('input', render);

  document.getElementById('btn-sample').addEventListener('click', function () {
    writeForm(SAMPLE);
    errorBox.hidden = true;
    render();
    status.textContent = 'Sample bug loaded — edit any field to make it yours.';
  });

  document.getElementById('btn-clear').addEventListener('click', function () {
    form.reset();
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* ignore */ }
    errorBox.hidden = true;
    render();
    status.textContent = 'Form cleared.';
  });

  document.getElementById('btn-copy').addEventListener('click', function () {
    guardComplete(function () {
      var md = buildMarkdown(readForm());
      function done() { status.textContent = 'Markdown copied to clipboard.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(md).then(done, function () {
          status.textContent = 'Copy failed — select the preview text manually.';
        });
      } else {
        status.textContent = 'Clipboard unavailable — select the preview text manually.';
      }
    });
  });

  document.getElementById('btn-download').addEventListener('click', function () {
    guardComplete(function () {
      var data = readForm();
      var blob = new Blob([buildMarkdown(data)], { type: 'text/markdown' });
      var link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = slugify(data.title) + '.md';
      link.click();
      URL.revokeObjectURL(link.href);
      status.textContent = 'Downloaded ' + link.download + '.';
    });
  });

  /* Restore the auto-saved draft, if any. */
  try {
    var saved = localStorage.getItem(DRAFT_KEY);
    if (saved) writeForm(JSON.parse(saved));
  } catch (e) { /* corrupted draft: start fresh */ }
  render();
}

/* Exported for Node-based tests; ignored in the browser. */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { buildMarkdown, validate, numberedSteps, slugify, SAMPLE };
}
